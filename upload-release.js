const child_process = require('child_process')
const fs = require('fs')
const { Octokit } = require("octokit")
const path = require('path')

/**
 * Environment variables
 * GITHUB_TOKEN (Required): GitHub authentication token
 * REPOSITORY: Target repository to upload release asset. defaults to lablup/backend.ai-webui
 * UPLOAD_TIMEOUT_MINUTES: Per-asset upload time limit, octokit's retries and rate-limit waits included.
 *                         Defaults to 10 (also when unset, non-numeric or not positive).
 * RELEASE_TAG: Release tag. When unset, falls back to GITHUB_REF_NAME if the run is
 *              on a tag ref (GITHUB_REF_TYPE === 'tag'), and otherwise — e.g. a
 *              workflow_dispatch on a branch — to the latest tag via `git describe`.
 */

const [OWNER, REPOSITORY] = (process.env.REPOSITORY || 'lablup/backend.ai-webui').split('/')
const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN })

const execCommand = async (command, ...args) => {
    return await new Promise((res, rej) => {
        const proc = child_process.spawn(command, args)
        let stdout = ''
        let stderr = ''
        proc.stdout.on('data', (d) => {
            stdout += d.toString()
        })
        proc.stderr.on('data', (d) => {
            stderr += d.toString()
        })
        proc.on('close', (code) => {
            if (code === 0) res([stdout, stderr])
            else rej([stdout, stderr])
        })
    })
}
const getLatestTag = async () => {
    const [stdout, _] = await execCommand('/usr/bin/env', 'git', 'describe', '--tags', '--abbrev=0')
    return stdout.trim()
}

// `release: published` events always run on the tag ref, so GITHUB_REF_NAME is
// the release tag. Prefer it over `git describe`, which cannot run when the
// job executes inside a container whose UID does not own the checkout
// ("detected dubious ownership", FR-3322).
const resolveTag = async () => {
    if (process.env.RELEASE_TAG) return process.env.RELEASE_TAG
    if (process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME) return process.env.GITHUB_REF_NAME
    return await getLatestTag()
}

const getReleaseIdFromTag = async (tag) => {
    const { data: { id } } = await octokit.rest.repos.getReleaseByTag({ owner: OWNER, repo: REPOSITORY, tag })
    return id
}

const getUploadURL = async (releaseId) => {
    const { data: { upload_url } } = await octokit.rest.repos.getRelease({ owner: OWNER, repo: REPOSITORY, release_id: releaseId })
    return upload_url
}

const main = async () => {
    if (process.argv.length !== 3) {
        console.error('usage: node upload-release.js <folder containing DMG/ZIP/DEB/PDF files>')
        process.exit(1)
    }
    const folder = process.argv[2]
    let assets = []
    try {
        assets = (await fs.promises.readdir(folder)).filter((s) => !s.startsWith('.') && (s.endsWith('.dmg') || s.endsWith('.zip') || s.endsWith('.deb') || s.endsWith('.pdf')))
    } catch (e) {
        console.error(e.message)
        process.exit(1)
    }

    console.log(`found ${assets.length} asset(s): ${assets}`)

    const tag = await resolveTag()
    const releaseId = await getReleaseIdFromTag(tag)
    // Fetch the upload URL once — it's constant per release. Calling
    // getUploadURL() per asset wastes API quota and risks rate limiting.
    const uploadUrl = await getUploadURL(releaseId)

    console.log(`uploading to https://github.com/${OWNER}/${REPOSITORY}/releases/${tag}`)
    const failed = await uploadAssets({ octokit, owner: OWNER, repo: REPOSITORY, releaseId, uploadUrl, folder, assets })
    if (failed.length > 0) {
        console.error(`${failed.length} of ${assets.length} asset(s) failed to upload:`)
        for (const { filename, error } of failed) console.error(`  ${filename}: ${error}`)
        process.exit(1)
    }
}

const CONCURRENCY = 4
const timeoutMinutes = Number(process.env.UPLOAD_TIMEOUT_MINUTES)
const UPLOAD_TIMEOUT_MS = Math.round((timeoutMinutes > 0 && Number.isFinite(timeoutMinutes) ? timeoutMinutes : 10) * 60 * 1000)

const describeError = (e) => {
    const status = e && e.status ? `HTTP ${e.status} ` : ''
    const data = e && e.response && e.response.data
    const detail = data && (data.errors ? JSON.stringify(data.errors) : data.message)
    return `${status}${detail || (e && e.message) || String(e)}`
}

const isAlreadyExists = (e) =>
    !!e && e.status === 422 &&
    !!(e.response && e.response.data && Array.isArray(e.response.data.errors)) &&
    e.response.data.errors.some((err) => err && err.code === 'already_exists')

/**
 * Upload every asset, then return the ones that failed as `{ filename, error }`.
 * Transient errors are retried by octokit's own retry and throttling plugins.
 * An `already_exists` asset (a re-run) counts as done only when the release
 * lists it by that name in state `uploaded`; one in state `starter` is deleted
 * and uploaded once more. Each POST is aborted after `timeoutMs`.
 */
const uploadAssets = async ({ octokit, owner, repo, releaseId, uploadUrl, folder, assets, log = console, timeoutMs = UPLOAD_TIMEOUT_MS }) => {
    const failed = []
    const uploadFile = async (filename) => {
        const buf = await fs.promises.readFile(path.join(folder, filename))
        const post = async () => {
            // One signal per POST: octokit's retries reuse it, so after a timeout they fail at once.
            const signal = AbortSignal.timeout(timeoutMs)
            try {
                return await octokit.request({
                    method: 'POST',
                    url: uploadUrl,
                    headers: { 'content-type': 'application/octet-stream' },
                    data: buf,
                    name: filename,
                    request: { signal },
                })
            } catch (e) {
                if (!signal.aborted) throw e
                // Keep the cause when the deadline passed during something else, e.g. a rate-limit wait.
                const cause = e && e.cause && e.cause.name === 'TimeoutError' ? '' : ` (${describeError(e)})`
                throw new Error(`timed out after ${timeoutMs / 1000} s${cause}`)
            }
        }
        try {
            await post()
            log.log(`completed uploading file: ${filename}`)
        } catch (e) {
            if (!isAlreadyExists(e)) {
                failed.push({ filename, error: describeError(e) })
                return
            }
            let existing
            try {
                existing = await octokit.paginate(octokit.rest.repos.listReleaseAssets, { owner, repo, release_id: releaseId, per_page: 100 })
            } catch (listError) {
                failed.push({ filename, error: `already exists on the release, and listing the release assets failed: ${describeError(listError)}` })
                return
            }
            const asset = existing.find((a) => a.name === filename)
            if (!asset) {
                failed.push({ filename, error: 'already exists, but the release lists no asset by that name (GitHub may have renamed it); check the release' })
                return
            }
            // A `starter` asset is the empty leftover of a failed upload: delete it and POST once more.
            if (asset.state === 'starter') {
                log.log(`deleting ${filename} (asset id ${asset.id}, state "starter") left by a failed upload, then retrying once`)
                try {
                    await octokit.rest.repos.deleteReleaseAsset({ owner, repo, asset_id: asset.id })
                } catch (deleteError) {
                    failed.push({ filename, error: `deleting the "starter" asset ${asset.id} failed: ${describeError(deleteError)}` })
                    return
                }
                try {
                    await post()
                    log.log(`completed uploading file: ${filename}`)
                } catch (retryError) {
                    failed.push({ filename, error: `retry after deleting the "starter" asset failed: ${describeError(retryError)}` })
                }
                return
            }
            if (asset.state !== 'uploaded') {
                failed.push({ filename, error: `already exists on the release in state "${asset.state}"; delete it and re-run` })
                return
            }
            log.log(`skipped ${filename}: already on the release`)
        }
    }

    // Process uploads in batches to avoid overwhelming the API
    for (let i = 0; i < assets.length; i += CONCURRENCY) {
        const batch = assets.slice(i, i + CONCURRENCY)
        await Promise.all(batch.map((f) => uploadFile(f).catch((e) => { failed.push({ filename: f, error: describeError(e) }) })))
    }
    return failed
}

module.exports = { uploadAssets }

if (require.main === module) {
    main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
}

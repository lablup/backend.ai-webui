const child_process = require('child_process')
const fs = require('fs')
const { Octokit } = require("octokit")
const path = require('path')

/**
 * Environment variables
 * GITHUB_TOKEN (Required): GitHub authentication token
 * REPOSITORY: Target repository to upload release asset. defaults to lablup/backend.ai-webui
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

const MAX_ATTEMPTS = 3
const CONCURRENCY = 4

const describeError = (e) => {
    const status = e && e.status ? `HTTP ${e.status} ` : ''
    const data = e && e.response && e.response.data
    const detail = data && (data.errors ? JSON.stringify(data.errors) : data.message)
    return `${status}${detail || (e && e.message) || String(e)}`
}

// No response (network error), rate limiting or a 5xx may pass on retry; any other 4xx will not.
const isTransient = (e) => !e || !e.status || e.status === 429 || e.status >= 500

const isAlreadyExists = (e) =>
    !!e && e.status === 422 &&
    !!(e.response && e.response.data && Array.isArray(e.response.data.errors)) &&
    e.response.data.errors.some((err) => err && err.code === 'already_exists')

/**
 * Upload every asset, then return the ones that failed as `{ filename, error }`.
 * An asset already on the release in state `uploaded` (a re-run) counts as done.
 */
const uploadAssets = async ({ octokit, owner, repo, releaseId, uploadUrl, folder, assets, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = console }) => {
    const failed = []
    const uploadFile = async (filename) => {
        const buf = await fs.promises.readFile(path.join(folder, filename))
        for (let attempt = 1; ; attempt++) {
            try {
                await octokit.request({
                    method: 'POST',
                    url: uploadUrl,
                    headers: { 'content-type': 'application/octet-stream' },
                    data: buf,
                    name: filename,
                })
                log.log(`completed uploading file: ${filename}`)
                return
            } catch (e) {
                if (isAlreadyExists(e)) {
                    const existing = await octokit.paginate(octokit.rest.repos.listReleaseAssets, { owner, repo, release_id: releaseId, per_page: 100 })
                    const asset = existing.find((a) => a.name === filename)
                    if (asset && asset.state === 'uploaded') {
                        log.log(`skipped ${filename}: already on the release`)
                        return
                    }
                    failed.push({ filename, error: `already exists on the release in state "${asset ? asset.state : 'unknown'}"; delete it and re-run` })
                    return
                }
                if (attempt < MAX_ATTEMPTS && isTransient(e)) {
                    log.error(`attempt ${attempt} of ${MAX_ATTEMPTS} failed for ${filename} (${describeError(e)}); retrying`)
                    await sleep(5000 * attempt)
                    continue
                }
                failed.push({ filename, error: describeError(e) })
                return
            }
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

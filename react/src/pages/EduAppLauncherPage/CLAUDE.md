# EduAppLauncherPage

- Routes: `/edu-applauncher` and `/applauncher`, outside the main layout; anyone with a valid `sToken` in the URL or an existing login session.
- Links a user straight into an app: `components/EduAppLauncher` finds or creates a session, waits until it runs and opens the app.
- Link parameters: `app` (default `jupyter`), `session_id`, `session_template` or `sessionTemplate` (default: the app name), `cpu`, `mem`, `shmem`, `cuda-shares`, `cuda-device`.
- The session template is looked up by exact name among the user's own, then the current project's; a refused project lookup counts as none.
- An unfinished session of another image stops the launch; one of the same image that has the app is reused.
- In an act-as tab an app whose address is not public is not opened; the launch fails with the reason (`useBackendAIAppLauncher`).
- The link's resource values overwrite the template's slots and the whole list is sent, because the server replaces the list.
- Top level `resources` and `shmem` replace those of every kernel group, so for a template of several groups the link's values go in `kernelGroups`, on `main` only.

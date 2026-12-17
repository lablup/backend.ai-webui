# ChangePasswordPage

- Route: `/change-password`, outside the main layout (no login required).
- Where a user lands from a password-change e-mail link; shows a notice that the page is unavailable on this server (the v2 server has no password reset API) next to `CSSTokenVariables` only. Nothing from the `MainLayout` subtree is available here (header, sider, project scope, logged-in client).

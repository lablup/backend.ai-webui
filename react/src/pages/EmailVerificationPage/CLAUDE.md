# EmailVerificationPage

- Route: `/verify-email`, outside the main layout (no login required).
- Where a user lands from a sign-up verification e-mail link; shows a notice that the page is unavailable on this server (the v2 server has no e-mail verification API) next to `CSSTokenVariables` only. Nothing from the `MainLayout` subtree is available here (header, sider, project scope, logged-in client).

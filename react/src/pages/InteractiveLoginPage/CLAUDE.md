# InteractiveLoginPage

- Route: `/interactive-login`, outside the main layout; any signed-in user (`LoginView` asks for sign-in first).
- Sign-in page for an external application that delegates authentication to the Backend.AI webserver (`BAIInteractiveLoginButton` on the other side): the user confirms or picks another account, then the page redirects to the `callback` URL.
- The redirect carries nothing back, so the calling app must be same-site with the webserver (see `BAIInteractiveLoginButton.doc.ts`). The page enforces it: a `callback` that is not http(s), carries userinfo, or lies outside the webserver's scheme and registrable domain (read from the browser's cookie rules, `resolveRegistrableDomain`) leaves Login disabled. A host with no registrable domain (an IP address, a single label, a public suffix) accepts only itself.

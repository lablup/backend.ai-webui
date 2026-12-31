# Backend.AI Web UI

[![GitHub version](https://img.shields.io/github/v/release/lablup/backend.ai-webui?color=39a96b&label=release&sort=semver&style=for-the-badge)](https://github.com/lablup/backend.ai-webui/releases/latest)
[![GitHub version](https://img.shields.io/github/v/release/lablup/backend.ai-webui?color=ff9300&include_prereleases&label=testing&sort=semver&style=for-the-badge)](https://github.com/lablup/backend.ai-webui/releases/latest)

Make AI Accessible: Backend.AI Web UI (web/app) for End-user / DevOps / SysAdmin.

For more information, see [manual](https://webui.docs.backend.ai/en/latest/).

## Changelog

View [changelog](https://github.com/lablup/backend.ai-webui/blob/main/CHANGELOG.md)

## Role

Backend.AI Web UI focuses to

- Both desktop app (Windows, macOS and Linux) and web service
- Provide both basic administration and user mode
  - Use CLI for detailed administration features such as domain administration
- Versatile devices ready such as mobile, tablet and desktop
- Built-in websocket proxy feature for desktop app

## User Features

- Session management
  - Set default resources for runs
  - Monitor current resources sessions using
  - Choose and run environment-supported apps
  - Web-based Terminal for each session
  - Fully-featured Visual Studio Code editor and environments
- Inference service management
  - Set / reserve endpoint URL for inference
  - Autoscaling setup
- Pipeline
  - Experiments (with SACRED / Microsoft NNI / Apache MLFlow)
  - AutoML (with Microsoft NNI / Apache MLFlow)
  - Manages container streams with pipeline vfolders
  - Storage proxy for fast data I/O between backend.ai cluster and user
  - Checks queue and scheduled jobs
- Storage management
  - Create / delete folders
  - Upload / download files (with upload progress)
  - Integrated SSH/SFTP server (app mode only)
  - Share folders with friends / groups
- Node management
  - See calculation nodes in Backend.AI cluster
  - Live statistics of bare-metal / VM nodes
- Statistics
  - User resource statistics
  - Session statistics
  - Workload statistics
  - Per-node statistics
  - Insight (working)
- Configurations
  - User-specific web / app configurations
  - System maintenances
  - Beta features
  - WebUI logs / errors
- License
  - Check current license information (for enterprise only)
- Plugins
  - Per-site specific plugin architecture
  - Device plugins / storage plugins
- Help & manuals
  - Online manual

## Management Features

- Kernel managements
  - List supported kernels
  - Add kernel
  - Refresh kernel list
  - Categorize repository
  - Add/update resource templates
  - Add/remove docker registries
- User management
  - User creation / deletion / key management / resource templates
- Keypair management
  - Allocate resource limitation for keys
  - Add / remove resource policies for keys
- Manager settings
  - Add /setting repository
  - Plugin support
- Proxy mode to support various app environments (with node.js (web), electron (app) )
  - Needs backend.ai-wsproxy package
- Service information
  - Component compatibility
  - Security check
  - License information
- Work with Web server (github/lablup/backend.ai-webserver)
  - Delegate login to web server
  - Support userid / password login

## Supported Browsers

| Browser | Minimum version |
|---|---|
| Chrome | 123 |
| Edge | 123 |
| Safari (macOS, iOS / iPadOS) | 17.5 |
| Firefox | 125 |

A browser below this range, or one without the Popover API or CSS `light-dark()`, sees a notice on the loading screen listing these versions, and the Web UI does not load. A **Use anyway** button under the notice lets the user continue after a confirmation, with normal behavior not guaranteed ([ADR 0038](docs/adr/0038-use-anyway-past-the-unsupported-browser-block.md)). The desktop app ships its own engine and is not affected. The range and how it is checked are recorded in [ADR 0037](docs/adr/0037-supported-browser-range-and-load-block.md); the table lives in [`manifest/app.js`](manifest/app.js).

## Setup Guide

### Baked versions

`backend.ai-webui` production version is also served as `backend.ai-app` and refered by `backend.ai-webserver` as submodule. If you use `backend.ai-webserver`, you are using latest stable release of `backend.ai-webui`.

### Configuration

Backend.AI Web UI uses `config.toml` located in app root directory. You can prepare many `config.toml.[POSTFIX]` in `configs` directory to switch various configurations.

> NOTE: Update only `config.toml.sample` when you update configurations.
> Any files in `configs` directory are auto-created via [`Makefile`](Makefile).

These are options in `config.toml`.
You can refer the role of each key in [`config.toml.sample`](config.toml.sample)

## Debug mode

When enabling debug mode, It will show certain features used for debugging in both web and app respectively.

### Debugging in web browser

- Show raw error messages
- Enable creating session with manual image name

### Debugging in app(electron)

If you want to run the app(electron) in debugging mode, you have to first [initialize](#initializing) and [build the Electron app](#building-electron-app).

If you have initialized and built the app(electron), please run the app(electron) in debugging mode with this command:

```console
$ make test_electron
```

You can debug the app.

## Branches

- main : Development branch
- release : Latest release branch
- feature/[feature-branch] : Feature branch. Uses `git flow` development scheme.
- tags/v[versions] : version tags. Each tag represents release versions.

## Development Guide

Backend.AI Web UI is built with

- `react` 19 as library for web UI
- `vite` 6 as bundler and dev server
- `relay` / GraphQL as data-fetching layer
- Astryx as component library, imported through `@lablup/ui-common`, with StyleX `xstyle` for styling
- `jotai` for global UI state management
- `typescript` for type safety
- `eslint` 9 (flat config) + `prettier` for code quality
- `pnpm` as package manager
- `electron` as app shell

### Code of conduct

View [Code of conduct](https://github.com/lablup/backend.ai-webui/blob/main/CODE_OF_CONDUCT.md) for community guidelines.

### Project Structure

```
react/                  # Main React application (Webpack/Craco)
  src/                  # Application source code (components, pages, hooks)
  craco.config.cjs      # Webpack customization via Craco
packages/               # Monorepo workspace packages
  backend.ai-ui/        # Shared React component library (Vite build)
  backend.ai-webui-docs/# User manual documentation
  eslint-config-bai/    # Shared ESLint configuration
src/                    # Utilities and websocket proxy
  lib/                  # Backend.AI client library
  wsproxy/              # WebSocket proxy for desktop app
data/                   # GraphQL schema files
e2e/                    # Playwright E2E tests
resources/              # Static assets, i18n files, themes
scripts/                # Build and dev utility scripts
```

### Initializing

Use pnpm 11.20 or newer as the `pnpm` on your PATH, however it was installed;
`pnpm self-update` brings an older one up. It switches to the version pinned in `package.json`
(`packageManager`) on its own. A pnpm older than 11.20 adds an `@pnpm/exe`
entry to the first document of `pnpm-lock.yaml`, which
`scripts/check-pm-lockfile.mjs` rejects at commit and in CI.

```console
$ pnpm i
```

If this is not your first-time compilation, please clean the temporary directories with this command:

```console
$ make clean
```

You must perform first-time compilation for testing. Some additional mandatory packages should be copied to proper location.

```console
$ make compile_wsproxy
```

#### User manual screenshots (Git LFS)

The user manual images (anywhere under `packages/backend.ai-webui-docs/src/`) are in
[Git LFS](https://git-lfs.com). Normal development needs nothing extra: a clone keeps them as
small pointer files, even with git-lfs installed (`.lfsconfig`). To build the manual or work on
its screenshots, install git-lfs, set it up once, and fetch the images:

```console
$ git lfs install --skip-repo
$ pnpm --filter backend.ai-webui-docs run images:pull
```

Use `--skip-repo`: Husky owns this repository's hooks, so a plain `git lfs install` stops at
`Hook already exists: pre-push` (it still sets up the filters). The upload is done by Husky's
`.husky/pre-push`, which runs `git lfs pre-push`. Then add or replace images and commit and
push as usual; the images are committed as pointers and `git push` uploads them. A push
that carries an image committed as raw bytes (added without git-lfs) is refused, with the
commands that rewrite the commit; every other push goes through, with or without git-lfs.

### Developing / testing with dev server

On a terminal:

```console
$ pnpm run dev   # Starts TypeScript watch + Relay watch + React dev server
```

On another terminal:

```console
$ pnpm run wsproxy   # Start websocket proxy (required for API calls)
```

#### Dev server URL

`pnpm run dev` runs the React dev server under [Portless](https://github.com/vercel-labs/portless), which assigns a stable `*.localhost` subdomain and serves HTTPS/2 by default. Portless ships as a `devDependency` — `pnpm install` is enough; no global install needed. `pnpm run wsproxy` stays on a fixed port (5050).

Safari users (and some corporate networks) need a one-time `/etc/hosts` sync:

```console
$ sudo pnpm exec portless hosts sync
```

If your branch name contains an `FR-XXXX` issue number, the URL is `https://fr-XXXX.localhost:1355` (`gh-N` gives `https://gh-N.localhost:1355` for a GitHub-native issue); otherwise Portless picks a branch-derived subdomain. To pin a specific React port, run `PORT=9081 pnpm run dev`. See `DEV_ENVIRONMENT.md` for theme color and troubleshooting.

### Commands Reference

| Command                     | Description                                                    |
| --------------------------- | -------------------------------------------------------------- |
| `pnpm run dev`              | TypeScript watch + Relay watch + React dev server (concurrent) |
| `pnpm run wsproxy`          | WebSocket proxy (required for dev)                             |
| `pnpm run build`            | Full production build                                          |
| `pnpm run build:react-only` | Build only React app                                           |
| `pnpm run relay`            | One-time Relay/GraphQL compile (project root)                  |
| `pnpm run relay:watch`      | Relay watch mode (uses nodemon)                                |
| `pnpm run lint`             | ESLint check                                                   |
| `pnpm run lint-fix`         | Auto-fix ESLint issues                                         |
| `pnpm run format`           | Prettier format check                                          |
| `pnpm run format-fix`       | Auto-fix formatting                                            |
| `bash scripts/verify.sh`    | Run Relay + Lint + Format + TypeScript checks (parallel lanes; `VERIFY_TESTS=1` adds Vitest) |
| `pnpm run electron:d`       | Run Electron in dev mode                                       |
| `pnpm run electron:d:hmr`   | Run Electron in dev mode with HMR (live debug)                 |
| `pnpm run test`             | Jest unit tests (root: scripts/, src/)                         |
| `cd react && pnpm run test` | Jest unit tests for React app                                  |

### Unit Testing

The project uses `Playwright` as E2E testing framework and `Jest` as JavaScript testing framework.

#### Playwright test

To perform E2E tests, you must run complete Backend.AI cluster before starting test.

##### Environment Configuration

E2E tests can be configured using environment variables. Copy the sample environment file and customize it:

```console
$ cp e2e/envs/.env.playwright.sample e2e/envs/.env.playwright
```

Available environment variables:

- `E2E_WEBUI_ENDPOINT` - WebUI endpoint URL (default: `http://127.0.0.1:9081`)
- `E2E_WEBSERVER_ENDPOINT` - Backend.AI server endpoint URL (default: `http://127.0.0.1:8090`)
- User credentials: `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD`, etc.

If environment variables are not set, default values will be used.

##### Running Tests

On a terminal:

```console
$ pnpm run dev   # To run dev server
```

On another terminal:

```console
$ pnpm run test      # Run tests (tests are located in `tests` directory)
```

#### Jest test

To perform JavaScript test,
On a terminal;

```console
$ pnpm run test  # For ./src
$ cd ./react && pnpm run test  # For ./react
```

### Electron (app mode) development / testing

#### Live testing

On a terminal:

```console
$ pnpm run dev     # To run dev server
```

OR

```console
$ pnpm run server:p    # To run compiled source
```

On another terminal:

```console
$ pnpm run electron:d  # Run Electron as dev mode.
```

### Development tools

#### Recommended: VSCode Relay GraphQL Extension

For developing with Relay in your React application, it is highly recommended to install the [VSCode Relay GraphQL extension](https://marketplace.visualstudio.com/items?itemName=meta.relay). This extension provides various features to enhance your development experience with Relay.

**Installation Steps:**

1. Open VSCode and navigate to the Extensions view.
2. Search for `Relay` and find the `Relay - GraphQL` extension by Meta.
3. Click the `Install` button to add the extension to your VSCode.

**Configuration:**
After installing the extension, add the following configuration to your `./vscode/settings.json` file:

```json
{
  "relay.rootDirectory": "react"
}
```

### Dependency vulnerability gate

`node scripts/audit-gate.mjs` fails on any high/critical `pnpm audit` advisory in shipped dependencies (production dependencies, plus everything reachable from the root entries listed under `shippedRootEntries`: the Electron package itself and the pkg-built local proxy's requires) that is not listed in `scripts/audit-allowlist.json`. CI runs it on PRs that change dependencies, weekly, and before every release build (`.github/workflows/dependency-audit.yml`).

When it fails, upgrade the dependency. If that is not possible yet, add a reviewed allowlist entry: the GHSA id, the package, a reason, and either an `expires` date with the tracking issue (the gate fails once it passes) or `importers` that limit it to tooling which is never bundled.

## Serving Guide

### Preparing bundled source

```console
$ make compile
```

Then bundled resource will be prepared in `build/web`. Basically, both app and web serving is based on static serving sources in the directory. However, to work as single page application, URL request fallback is needed.

If you want to create the bundle zip file,

```console
$ make bundle
```

will generate compiled static web bundle at `./app` directory. Then you can serve the web bundle via webservers.
It also generates `backend.ai-webui-bundle-<version>-nosourcemap.zip`, the same bundle without source maps, for deployments that must not expose them.

### Serving with nginx

If you need to serve with nginx, please install and setup `backend.ai-wsproxy` package for websocket proxy. Bundled websocket proxy is simplified version for single-user app.

This is nginx server configuration example. [APP PATH] should be changed to your source path.

```nginx
server {
    listen      443 ssl http2;
    listen [::]:443 ssl http2;
    server_name [SERVER URL];
    charset     utf-8;

    client_max_body_size 15M;   # maximum upload size.

    root [APP PATH];
    index index.html;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/css text/plain application/javascript application/json image/svg+xml;

    location / {
        try_files $uri /index.html;
        add_header Cache-Control "no-cache";
    }

    # Only /assets/ is content-hashed; everything else must revalidate.
    location ^~ /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    keepalive_timeout 120;

    ssl_certificate [CERTIFICATE FILE PATH];
    ssl_certificate_key [CERTIFICATE KEY FILE PATH];
}
```

### Serving the user manual offline

Sites that cannot reach https://webui.docs.backend.ai can serve the manual themselves. Every release carries `backend.ai-webui-docs-<version>.zip`, a static build of that release's manual in all languages that makes no request outside its own directory. Extract it anywhere under a web root, for example next to the WebUI:

```console
$ scripts/fetch-docs-bundle.sh 26.9.2 [APP PATH]/manual
```

(or download the zip from the release page and unzip it there). Opening `/manual/` lands on `/manual/<label>/<lang>/`, where `<label>` is `MAJOR.MINOR` for a stable release and `next` for a prerelease, the same path the hosted site uses. With the SPA fallback above, add a location so directory requests reach the manual instead of the WebUI:

```nginx
    location = /manual {
        return 301 /manual/;
    }
    location /manual/ {
        try_files $uri $uri/ =404;
    }
```

A WebUI that lets you set the manual's root URL should point it at that directory (`https://[SERVER URL]/manual`). Serve the bundle from the same origin as the WebUI: from a different origin it must send `Access-Control-Allow-Origin` for the WebUI's origin, or the WebUI Assistant's manual search (which fetches `search-index.json` and the `.md` pages) fails while help links still work.

### Building docker image using docker-compose

Make sure that you compile the Web UI.

e.g. You will download the `backend.ai-webserver` package.

```console
$ make compile
```

#### Backend.AI WebServer

Good for develop phase. Not recommended for production environment.

Note: This command will use Web UI source in `build/web` directory. No certificate will be used therefore web server will serve as HTTP.

Copy `webserver.example.conf` in `docker_build` directory into current directory as `webserver.conf` and modify configuration files for your needs.

```console
$ docker-compose build webui-dev  # build only
$ docker-compose up webui-dev     # for testing
$ docker-compose up -d webui-dev  # as a daemon
```

Visit `http://127.0.0.1:8080` to test web server.

#### Backend.AI WebServer with SSL

Recommended for production.

Note: You have to enter the certificates (`chain.pem` and `priv.pem`) into `certificates` directory. Otherwise, you will have an error during container initialization.

Copy `webserver.example.ssl.conf` in `docker_build` directory into current directory as `webserver.conf` and modify configuration files for your needs.

```console
$ docker-compose build webui  # build only
$ docker-compose up webui     # for testing
$ docker-compose up -d webui  # as a daemon
```

Visit `https://127.0.0.1:443` to test web server serving. Change `127.0.0.1` to your production domain.

#### Removing

```console
$ docker-compose down
```

#### Manual image build

```console
$ make compile
$ docker build -t backendai-webui .
```

Testing / Running example

Check your image name is `backendai-webui_webui` or `backendai-webui_webui-ssl`. Otherwise, change the image name in the script below.

```console
$ docker run --name backendai-webui -v $(pwd)/config.toml:/usr/share/nginx/html/config.toml -p 80:80 backendai-webui_webui /bin/bash -c "envsubst '$$NGINX_HOST' < /etc/nginx/conf.d/default.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"
$ docker run --name backendai-webui-ssl -v $(pwd)/config.toml:/usr/share/nginx/html/config.toml -v $(pwd)/certificates:/etc/certificates -p 443:443 backendai-webui_webui-ssl /bin/bash -c "envsubst '$$NGINX_HOST' < /etc/nginx/conf.d/default-ssl.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"
```

### Building / serving with webserver

If you need to serve as webserver (ID/password support) without compiling anything, you can use pre-built code through webserver submodule.

To download and deploy web UI from pre-built source, do the following in `backend.ai` repository:

```console
$ git submodule update --init --checkout --recursive
```

### Running websocket proxy with node.js

This is only needed with pure ES6 dev. environment / browser. Websocket proxy is embedded in Electron and automatically starts.

```console
$ pnpm run wsproxy
```

If webui app is behind an external http proxy, and you have to pass through
it to connect to a webserver or manager server, you can set
`EXT_HTTP_PROXY` environment variable with the address of the http proxy.
Local websocket proxy then communicates with the final destination via the http
proxy. The address should include the protocol, host, and/or port (if exists).
For example,

```console
$ export EXT_HTTP_PROXY=http://10.20.30.40:3128 (Linux)
$ set EXT_HTTP_PROXY=http://10.20.30.40:3128 (Windows)
```

Even if you are using Electron embedded websocket proxy, you have to set the
environment variable manually to pass through a http proxy.

#### Restricting cross-origin access to the local websocket proxy

The local websocket proxy only accepts cross-origin browser requests from
**trusted origins**. The Electron renderer (loaded over `file://`, i.e. an
`Origin` of `null` or no `Origin` header) and any **loopback** origin
(`localhost` / `127.0.0.1` / `[::1]`, on any port) are always trusted. This
includes `*.localhost` subdomains such as the Portless dev URL
`https://fr-XXXX.localhost:1355` (the `.localhost` TLD always resolves to
loopback per RFC 6761), so the Electron Desktop app and the local
`pnpm run dev` setup need no extra configuration.

If you serve the WebUI from a **non-loopback origin** (e.g. a self-hosted
`https://webui.example.com`) and point `wsproxy.proxyURL` at this local proxy,
add that origin to the allowlist via the `WSPROXY_CORS_ORIGINS` environment
variable. It accepts either a comma-separated list or a JSON array:

```console
$ export WSPROXY_CORS_ORIGINS="https://webui.example.com,https://admin.example.com"
$ export WSPROXY_CORS_ORIGINS='["https://webui.example.com"]'
```

Like the other proxy variables, this is an environment variable of the proxy
**process** (it is _not_ part of the browser-side `config.toml`). When started
with `pnpm run wsproxy`, the proxy also loads a `.env` file from the repository
root (via `dotenv`), so you can put `WSPROXY_CORS_ORIGINS=...` there instead of
exporting it. Requests from disallowed origins receive no CORS headers and a
`PUT /conf` from a disallowed origin is rejected with `403`.

#### Restricting the proxying port pool

By default each app the local proxy opens is bound to an **ephemeral port
assigned by the OS**. Set `WSPROXY_PORT_POOL` to confine those ports to a known
range instead — useful when a firewall or a container port mapping only lets a
fixed set of ports through. It accepts a comma-separated list of single ports
and inclusive `from-to` ranges:

```console
$ export WSPROXY_PORT_POOL="10000-10100"
$ export WSPROXY_PORT_POOL="10000-10010,20022,23389"
```

Ports are handed out in the listed order, skipping the ones already taken by a
running app. Invalid entries are logged and ignored, but the pool stays in
force: when the whole pool is in use — or when the value was set yet no entry
survived parsing — a new app request fails with `500` instead of silently
falling back to an OS-assigned port outside the pool. A preferred port picked
in the app launcher is honoured only when it is a member of the pool;
otherwise that request fails with `500` too. Leaving the variable unset keeps
the default behaviour. Like `WSPROXY_CORS_ORIGINS`, this is an environment variable of the
proxy **process** and can be put in the repository-root `.env` instead of being
exported.

## Build web server with specific configuration

You can prepare site-specific configuration as `toml` format. Also, you can build site-specific web bundle refering in `configs` directory.

Note: Default setup will build `es6-bundled` version. If you want to use `es6-unbundled`, make sure that your webserver supports HTTP/2 and setup as HTTPS with proper certification.

```console
$ make web site=[SITE CONFIG FILE POSTFIX]
```

If no prefix is given, default configuration file will be used.

Example:

```console
$ make web site=beta
```

You can manually modify config.toml for your need.

## App Building Guide

### Building Electron App

Electron building is automated using `Makefile`.

```console
$ make clean      # clean prebuilt codes
$ make mac        # build macOS app (both Intel/Apple)
$ make mac_x64    # build macOS app (Intel x64)
$ make mac_arm64  # build macOS app (Apple Silicon)
$ make win        # build win64 app
$ make linux      # build linux app
$ make all        # build win64/macos/linux app
```

#### Windows x86-64 version

```console
$ make win
```

Note: Building Windows x86-64 on other than Windows requires Wine > 3.0
Note: On macOS Catalina, use scripts/build-windows-app.sh to build Windows 32bitpackage. From macOS 10.15+, wine 32x is not supported.
Note: Now the `make win` command support only Windows x64 app, therefore you do not need to use `build-windows-app.sh` anymore.

#### macOS version

##### All versions (Intel/Apple)

```console
$ make mac
```

NOTE: Sometimes Apple silicon version compiled on Intel machine does not work.

##### Intel x64

```console
$ make mac_x64
```

##### Apple Silicon (Apple M1 and above)

```console
$ make mac_arm64
```

##### Building app with Code Signing (all platforms)

1. Export keychain from Keychain Access. Exported p12 should contain:

- Certificate for Developer ID Application
- Corresponding Private Key
- Apple Developer ID CA Certificate. Version of signing certificate (G1 or G2) matters, so be careful to check appropriate version!
  To export multiple items at once, just select all items (Cmd-Click), right click one of the selected item and then click "Export n item(s)...".

2. Set following environment variables when running `make mac_*`.

- `BAI_APP_SIGN=1`
- `BAI_APP_SIGN_APPLE_ID="<Apple ID which has access to created signing certificate>"`
- `BAI_APP_SIGN_APPLE_ID_PASSWORD="<App-specific password of target Apple ID>"`
- `BAI_APP_SIGN_IDENTITY="<Signing Identity>"`
- `BAI_APP_SIGN_KEYCHAIN_B64="<Base64 encoded version of exported p12 file>"`
- `BAI_APP_SIGN_KEYCHAIN_PASSWORD="<Import password of exported p12 file>"`
  Signing Identity is equivalent to the name of signing certificate added on Keychain Access.

#### Linux version (x86-64 / arm64)

```console
$ make linux
```

Each Linux build produces a ZIP archive and, when `dpkg-deb` is available on
the build host (`apt install dpkg` on Debian/Ubuntu, `brew install dpkg` on
macOS), a Debian package (`backend.ai-desktop-<version>-linux-<arch>.deb`) as
well. Without it the `.deb` step is skipped with a warning; set `DEB_REQUIRED=1`
(as the release workflow does) to make the missing tool a build error instead.
The package metadata (name, desktop entry, icons) lives in `deb-installer.json`.

### Packaging as zip files

Note: Packaging usually performs right after app building. Therefore you do not need this option in normal condition.

Note: Packaging macOS disk image requires electron-installer-dmg to make macOS disk image. It requires Python 2+ to build binary for package.

### Manual run to test Electron

Note: There are two Electron configuration files, `main.js` and `main.electron-packager.js`. Local Electron run uses `main.js`, not `main.electron-packager.js` that is used for real Electron app.

```console
$ make dep            # Compile with app dependencies
$ pnpm run electron:d  # OR, ./node_modules/electron/cli.js .
```

The electron app reads the configuration from `./build/electron-app/app/config.toml`, which is copied from the root `config.toml` file during `make clean && make dep`.

If you configure `[server].webServerURL`, the electron app will load the web contents (including `config.toml`) from the designated server.
The server may be either a `pnpm run dev` instance or a `./py -m ai.backend.web.server` daemon from the mono-repo.
This is known as the "web shell" mode and allows live edits of the web UI while running it inside the electron app.

### Localization

Locale resources are JSON files located in `resources/i18n`.

Currently WebUI supports these 21 languages:

- English (`en`)
- Korean (`ko`)
- French (`fr`)
- Russian (`ru`)
- Mongolian (`mn`)
- Indonesian (`id`)
- German (`de`)
- Greek (`el`)
- Spanish (`es`)
- Finnish (`fi`)
- Italian (`it`)
- Japanese (`ja`)
- Malay (`ms`)
- Polish (`pl`)
- Portuguese (`pt`)
- Portuguese, Brazilian (`pt-BR`)
- Thai (`th`)
- Turkish (`tr`)
- Vietnamese (`vi`)
- Chinese, Simplified (`zh-CN`)
- Chinese, Traditional (`zh-TW`)

#### Extracting i18n resources

Run

```console
$ make i18n
```

to update / extract i18n resources.

### Adding i18n strings

Use `useTranslation()` hook from `react-i18next` in React components:

```typescript
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t } = useTranslation();
  return <div>{t('general.helloworld')}</div>;
};
```

In i18n resource (en.json):

```json
{
  "general": {
    "helloworld": "Hello World"
  }
}
```

#### Adding new language

1. Copy `en.json` to target language file (e.g. `ko.json`) in `resources/i18n/`
2. Translate all keys in the new language file
3. Add language configuration in the settings component

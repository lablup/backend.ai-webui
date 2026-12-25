/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
const {
  app,
  Menu,
  shell,
  BrowserWindow,
  protocol,
  session,
  clipboard,
  dialog,
  ipcMain,
} = require('electron');
process.env.electronPath = app.getAppPath();
function isDev() {
  return process.argv[2] == '--dev';
}
let debugMode = true;
if (isDev()) {
  // Dev mode from Makefile
  process.env.serveMode = 'dev'; // Prod OR debug
} else {
  process.env.serveMode = 'prod'; // Prod OR debug
  debugMode = false;
}
const url = require('url');
const path = require('path');
const { parse: toml } = require('smol-toml');
const nfs = require('fs');
const fs = require('fs').promises;
const mime = require('mime-types');
const npjoin = require('path').join;
const BASE_DIR = __dirname;
let ProxyManager;
let versions;
let es6Path;
let electronPath;
let mainIndex;
if (process.env.serveMode == 'dev') {
  ProxyManager = require(path.join(__dirname, 'app/wsproxy/wsproxy.js'));
  versions = require(path.join(__dirname, 'app/version'));
  es6Path = npjoin(__dirname, 'app'); // ES6 module loader with custom protocol
  electronPath = npjoin(__dirname);
  mainIndex = 'app/index.html';
} else {
  ProxyManager = require('./app/wsproxy/wsproxy.js');
  versions = require('./app/version');
  es6Path = npjoin(__dirname, 'app'); // ES6 module loader with custom protocol
  electronPath = npjoin(__dirname);
  mainIndex = 'app/index.html';
}

const windowWidth = 1280;
const windowHeight = 970;

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'es6',
    privileges: {
      standard: true,
      secure: true,
      bypassCSP: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

// Keep a global reference of the window object, if you don't, the window will
// be closed automatically when the JavaScript object is garbage collected.
let mainWindow;
let mainContent;
let devtools;
const manager = new ProxyManager();
let mainURL;
// Operator opt-in (`wsproxy.disableCertCheck`, bundled or user config): accept
// invalid certificates without asking.
let allowInvalidCertificates = false;
let nodeTlsCheckDisabledByConfig = false;
// Only these are offered to the user; revoked, expired or weak certificates are refused.
const TRUSTABLE_CERT_ERRORS = new Set([
  'net::ERR_CERT_AUTHORITY_INVALID',
  'net::ERR_CERT_COMMON_NAME_INVALID',
]);
const pendingCertPrompts = new Map();
const refusedCerts = new Set();
let trustedCerts;

const trustedCertsPath = () =>
  path.join(app.getPath('userData'), 'trusted-certificates.json');

// host -> { fingerprint, certificate (PEM) }; the PEM lets the wsproxy pin the
// same certificate for its Node TLS connections.
function getTrustedCerts() {
  if (!trustedCerts) {
    trustedCerts = {};
    try {
      const parsed = JSON.parse(nfs.readFileSync(trustedCertsPath(), 'utf-8'));
      for (const [host, pin] of Object.entries(parsed ?? {})) {
        if (
          typeof pin?.fingerprint === 'string' &&
          typeof pin?.certificate === 'string'
        ) {
          trustedCerts[host] = pin;
        }
      }
    } catch {
      // Missing or unreadable: nothing is trusted.
    }
    if (typeof manager.setTrustedCertificates === 'function') {
      manager.setTrustedCertificates(trustedCerts);
    } else {
      console.warn(
        'The bundled wsproxy cannot pin trusted certificates; rebuild it (make compile_wsproxy).',
      );
    }
  }
  return trustedCerts;
}

// The bundled config.toml sits inside app.asar; this one can be edited on site.
function readUserConfig() {
  try {
    const file = path.join(app.getPath('userData'), 'config.toml');
    return toml(nfs.readFileSync(file, 'utf-8'));
  } catch {
    return {};
  }
}

function resetCertCheckOptIn() {
  allowInvalidCertificates = false;
  if (nodeTlsCheckDisabledByConfig) {
    delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
    nodeTlsCheckDisabledByConfig = false;
  }
}

function applyCertCheckOptIn(config) {
  if (config?.wsproxy?.disableCertCheck == true) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    nodeTlsCheckDisabledByConfig = true;
    allowInvalidCertificates = true;
  }
}

function showMessage(options, parent = mainWindow) {
  // A dialog attached to a hidden window (e.g. a show:false app popup) never
  // becomes visible on macOS, so fall back to the main window or to none.
  // macOS only: elsewhere a dialog attached to a hidden window still presents.
  if (
    process.platform === 'darwin' &&
    parent &&
    !parent.isDestroyed() &&
    !parent.isVisible()
  ) {
    parent = mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible()
      ? mainWindow
      : null;
  }
  return parent && !parent.isDestroyed()
    ? dialog.showMessageBox(parent, options)
    : dialog.showMessageBox(options);
}

// Trust on first use: the user confirms a host's fingerprint once; a changed
// fingerprint asks again with a warning. One dialog per host and certificate;
// a refusal holds until restart or reset, so polling requests do not re-ask.
function promptCertificateTrust(host, certificate, previous, parent) {
  const key = `${host} ${certificate.fingerprint}`;
  if (refusedCerts.has(key)) return Promise.resolve(false);
  if (!pendingCertPrompts.has(key)) {
    const prompt = showMessage(
      {
        type: 'warning',
        buttons: ['Cancel', previous ? 'Trust New Certificate' : 'Trust'],
        defaultId: 0,
        cancelId: 0,
        message: previous
          ? `The certificate of ${host} has changed.`
          : `${host} uses a certificate that is not trusted.`,
        detail: [
          previous
            ? 'The server may have renewed its certificate, or someone may be intercepting the connection. Trust it only if your administrator confirms the new fingerprint.'
            : 'Trust it only if your administrator confirms this fingerprint.',
          '',
          `Issued to: ${certificate.subjectName}`,
          `Issued by: ${certificate.issuerName}`,
          `Valid until: ${new Date(certificate.validExpiry * 1000).toISOString()}${
            certificate.validExpiry * 1000 < Date.now() ? ' (expired)' : ''
          }`,
          `Fingerprint: ${certificate.fingerprint}`,
          ...(certificate.validExpiry * 1000 < Date.now()
            ? [
                '',
                'This certificate has expired: terminal and app connections will still fail until it is renewed, unless your administrator sets wsproxy.disableCertCheck.',
              ]
            : []),
        ].join('\n'),
      },
      parent,
    )
      .then(({ response }) => {
        if (response !== 1) {
          refusedCerts.add(key);
          return false;
        }
        getTrustedCerts()[host] = {
          fingerprint: certificate.fingerprint,
          certificate: certificate.data,
        };
        try {
          nfs.writeFileSync(
            trustedCertsPath(),
            JSON.stringify(trustedCerts, null, 2),
          );
        } catch (err) {
          console.error('Could not save the trusted certificate:', err);
        }
        return true;
      })
      .finally(() => pendingCertPrompts.delete(key));
    pendingCertPrompts.set(key, prompt);
  }
  return pendingCertPrompts.get(key);
}

async function resetTrustedCertificates() {
  const hosts = [
    ...new Set([
      ...Object.keys(getTrustedCerts()),
      ...[...refusedCerts].map((key) => key.split(' ')[0]),
    ]),
  ];
  if (hosts.length === 0) {
    await showMessage({
      type: 'info',
      message: 'No certificates are trusted or refused.',
    });
    return;
  }
  const { response } = await showMessage({
    type: 'question',
    buttons: ['Cancel', 'Reset and Restart'],
    defaultId: 0,
    cancelId: 0,
    message: 'Forget the certificates you trusted or refused?',
    detail: `Backend.AI Desktop restarts and asks again on the next connection to:\n${hosts.join('\n')}`,
  });
  if (response !== 1) return;
  nfs.rmSync(trustedCertsPath(), { force: true });
  // Chromium remembers accepted certificates for the session; only a restart forgets them.
  app.relaunch();
  app.exit(0);
}

app.once('ready', function () {
  let template;
  if (process.platform === 'darwin') {
    template = [
      {
        label: 'Backend.AI',
        submenu: [
          {
            label:
              'App version ' +
              versions.package +
              ' (rev.' +
              versions.revision +
              ')',
            click: async function () {
              // Electron 44: clipboard.writeText returns a Promise.
              await clipboard.writeText(
                versions.package + ' (rev.' + versions.revision + ')',
              );
              const response = dialog.showMessageBox({
                type: 'info',
                message: 'Version information is copied to clipboard.',
              });
            },
          },
          {
            type: 'separator',
          },
          {
            label: 'Refresh App',
            accelerator: 'Command+R',
            click: function () {
              // mainContent.reloadIgnoringCache();
              const proxyUrl = `http://localhost:${manager.port}/`;
              mainWindow.loadURL(
                url.format({
                  // Load HTML into new Window
                  pathname: path.join(mainIndex),
                  protocol: 'file',
                  slashes: true,
                }),
              );
              mainContent.executeJavaScript(
                `window.__local_proxy = {}; window.__local_proxy.url = '${proxyUrl}';`,
              );
              console.log('Re-connected to proxy: ' + proxyUrl);
            },
          },
          {
            label: 'Reset Trusted Certificates…',
            click: resetTrustedCertificates,
          },
          {
            type: 'separator',
          },
          {
            label: 'Services',
            submenu: [],
          },
          {
            type: 'separator',
          },
          {
            label: 'Hide Backend.AI Desktop',
            accelerator: 'Command+H',
            selector: 'hide:',
          },
          {
            label: 'Hide Others',
            accelerator: 'Command+Shift+H',
            selector: 'hideOtherApplications:',
          },
          {
            label: 'Show All',
            selector: 'unhideAllApplications:',
          },
          {
            type: 'separator',
          },
          {
            label: 'Quit',
            accelerator: 'Command+Q',
            click: function () {
              app.quit();
            },
          },
        ],
      },
      {
        label: 'Edit',
        submenu: [
          {
            label: 'Undo',
            accelerator: 'Command+Z',
            selector: 'undo:',
          },
          {
            label: 'Redo',
            accelerator: 'Shift+Command+Z',
            selector: 'redo:',
          },
          {
            type: 'separator',
          },
          {
            label: 'Cut',
            accelerator: 'Command+X',
            selector: 'cut:',
          },
          {
            label: 'Copy',
            accelerator: 'Command+C',
            selector: 'copy:',
          },
          {
            label: 'Paste',
            accelerator: 'Command+V',
            selector: 'paste:',
          },
          {
            label: 'Select All',
            accelerator: 'Command+A',
            selector: 'selectAll:',
          },
        ],
      },
      {
        label: 'View',
        submenu: [
          {
            label: 'Zoom In',
            accelerator: 'Command+=',
            role: 'zoomin',
          },
          {
            label: 'Zoom Out',
            accelerator: 'Command+-',
            role: 'zoomout',
          },
          {
            label: 'Actual Size',
            accelerator: 'Command+0',
            role: 'resetzoom',
          },
          {
            label: 'Toggle Full Screen',
            accelerator: 'Ctrl+Command+F',
            click: function () {
              const focusedWindow = BrowserWindow.getFocusedWindow();
              if (focusedWindow) {
                focusedWindow.setFullScreen(!focusedWindow.isFullScreen());
              }
            },
          },
        ],
      },
      {
        label: 'Window',
        submenu: [
          {
            label: 'Minimize',
            accelerator: 'Command+M',
            selector: 'performMiniaturize:',
          },
          {
            label: 'Close',
            accelerator: 'Command+W',
            selector: 'performClose:',
          },
          {
            type: 'separator',
          },
          {
            label: 'Bring All to Front',
            selector: 'arrangeInFront:',
          },
        ],
      },
      {
        label: 'Help',
        submenu: [
          {
            label: 'Online Manual',
            click: function () {
              shell.openExternal('https://webui.docs.backend.ai/');
            },
          },
          {
            label: 'Backend.AI Project Site',
            click: function () {
              shell.openExternal('https://www.backend.ai/');
            },
          },
        ],
      },
    ];
  } else {
    template = [
      {
        label: '&File',
        submenu: [
          {
            label: 'Refresh App',
            accelerator: 'CmdOrCtrl+R',
            click: function () {
              const proxyUrl = `http://localhost:${manager.port}/`;
              mainWindow.loadURL(
                url.format({
                  // Load HTML into new Window
                  pathname: path.join(mainIndex),
                  protocol: 'file',
                  slashes: true,
                }),
              );
              mainContent.executeJavaScript(
                `window.__local_proxy = {}; window.__local_proxy.url = '${proxyUrl}';`,
              );
              console.log('Re-connected to proxy: ' + proxyUrl);
            },
          },
          {
            label: 'Reset Trusted Certificates…',
            click: resetTrustedCertificates,
          },
          {
            type: 'separator',
          },
          {
            label: '&Close',
            accelerator: 'Ctrl+W',
            click: function () {
              const focusedWindow = BrowserWindow.getFocusedWindow();
              if (focusedWindow) {
                focusedWindow.close();
              }
            },
          },
        ],
      },
      {
        label: '&View',
        submenu: [
          {
            label: 'Zoom In',
            accelerator: 'CmdOrCtrl+=',
            role: 'zoomin',
          },
          {
            label: 'Zoom Out',
            accelerator: 'CmdOrCtrl+-',
            role: 'zoomout',
          },
          {
            label: 'Actual Size',
            accelerator: 'CmdOrCtrl+0',
            role: 'resetzoom',
          },
          {
            label: 'Toggle &Full Screen',
            accelerator: 'F11',
            role: 'togglefullscreen',
          },
        ],
      },
      {
        label: 'Help',
        submenu: [
          {
            label: 'Online Manual',
            click: function () {
              shell.openExternal('https://webui.docs.backend.ai/');
            },
          },
          {
            label: 'Backend.AI Project Site',
            click: function () {
              shell.openExternal('https://www.backend.ai/');
            },
          },
        ],
      },
    ];
  }

  const appmenu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(appmenu);
});

function createWindow() {
  // Create the browser window.
  devtools = null;
  setSameSitePolicy();
  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    title: 'Backend.AI',
    frame: true,
    // macOS only: always-visible traffic lights at their native title-bar
    // position (FR-3828); the renderer grows the topmost band by the
    // title-bar height to clear them (`electron-macos` rules in the web
    // styles). Elsewhere 'hidden' would drop the native window controls.
    ...(process.platform === 'darwin' ? { titleBarStyle: 'hidden' } : {}),
    webPreferences: appWebPreferences(),
  });
  // and load the index.html of the app.
  if (process.env.LIVE_DEBUG === '1') {
    // The es6:// handler lets only the origin of mainURL read app/ files.
    mainURL = process.env.LIVE_DEBUG_ENDPOINT || 'http://127.0.0.1:9081';

    // Load HTML into new Window (dynamic serving for develop)
    console.log(`Running on live debug(${mainURL}) mode...`);
    mainWindow.loadURL(mainURL);
  } else {
    // Load HTML into new Window (file-based serving)
    const loadFallbackIndex = () => {
      mainURL = url.format({
        pathname: path.join(mainIndex),
        protocol: 'file',
        slashes: true,
      });
      mainWindow.loadURL(mainURL);
    };
    nfs.readFile(path.join(es6Path, 'config.toml'), 'utf-8', (err, data) => {
      console.log('Running on build-resource debug mode...');
      resetCertCheckOptIn();
      applyCertCheckOptIn(readUserConfig());
      if (err) {
        console.log('No configuration file found.');
        loadFallbackIndex();
        return;
      }
      try {
        const config = toml(data);
        applyCertCheckOptIn(config);
        if (
          'server' in config &&
          'webServerURL' in config.server &&
          config.server.webServerURL != '' &&
          config.server.webServerURL != '""'
        ) {
          mainURL = config.server.webServerURL;
          mainWindow.loadURL(mainURL).catch((loadErr) => {
            console.error(`Failed to load ${mainURL}:`, loadErr);
          });
        } else {
          loadFallbackIndex();
        }
      } catch (parseErr) {
        console.error('config.toml parse error:', parseErr);
        loadFallbackIndex();
      }
    });
  }
  mainContent = mainWindow.webContents;
  if (debugMode === true) {
    devtools = new BrowserWindow();
    mainWindow.webContents.setDevToolsWebContents(devtools.webContents);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
  // Emitted when the window is closed.
  mainWindow.on('close', (e) => {
    if (mainWindow) {
      e.preventDefault();
      mainWindow.webContents.send('app-close-window');
    }
  });

  mainWindow.webContents.on('did-finish-load', () => {
    if (manager.port) {
      const url = 'http://localhost:' + manager.port + '/';
      mainWindow.webContents.send('proxy-ready', url);
    } else {
      manager.once('ready', () => {
        const url = 'http://localhost:' + manager.port + '/';
        mainWindow.webContents.send('proxy-ready', url);
      });
      manager.start();
    }
  });

  ipcMain.on('app-closed', (_) => {
    if (process.platform !== 'darwin') {
      // Force close app when it is closed even on macOS.
      // app.quit()
    }
    mainWindow = null;
    mainContent = null;
    devtools = null;
    app.quit();
  });
  mainWindow.on('closed', function () {
    mainWindow = null;
    mainContent = null;
    devtools = null;
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    return openWindowFrom(mainWindow.webContents, details);
  });
  mainWindow.webContents.on('did-create-window', setupActAsWindow);
}

function appWebPreferences() {
  return {
    nativeWindowOpen: true,
    nodeIntegration: false,
    preload: path.join(electronPath, 'preload.js'),
    devTools: debugMode === true,
    worldSafeExecuteJavaScript: false,
    contextIsolation: true,
  };
}

// Must match ACT_AS_HANDOFF_PARAM in react/src/helper/actAs.ts.
const ACT_AS_HANDOFF_PARAM = 'actAsHandoff';

function isActAsURL(targetURL, opener) {
  try {
    const target = new URL(targetURL);
    const origin = new URL(opener.getURL());
    return (
      target.searchParams.has(ACT_AS_HANDOFF_PARAM) &&
      target.protocol === origin.protocol &&
      target.host === origin.host
    );
  } catch {
    return false;
  }
}

function openWindowFrom(opener, details) {
  // An act-as window is the app itself: the renderer needs the real handle
  // from `window.open`, so let Chromium create it with the main preload.
  if (isActAsURL(details.url, opener)) {
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        width: windowWidth,
        height: windowHeight,
        title: 'Backend.AI',
        frame: true,
        ...(process.platform === 'darwin' ? { titleBarStyle: 'hidden' } : {}),
        webPreferences: appWebPreferences(),
      },
    };
  }
  return newPopupWindow(details);
}

function setupActAsWindow(win) {
  const contents = win.webContents;
  contents.on('did-finish-load', () => {
    const sendProxyReady = () => {
      if (!contents.isDestroyed()) {
        contents.send('proxy-ready', 'http://localhost:' + manager.port + '/');
      }
    };
    if (manager.port) {
      sendProxyReady();
    } else {
      manager.once('ready', sendProxyReady);
    }
  });
  contents.setWindowOpenHandler((details) => openWindowFrom(contents, details));
  contents.on('did-create-window', setupActAsWindow);
}

function newPopupWindow(details) {
  // let disposition = details.disposition;
  let options = {
    frame: true,
    show: false,
    backgroundColor: '#EFEFEF',
    // parent: win,
    titleBarStyle: 'default',
    width: windowWidth,
    height: windowHeight,
    closable: true,
    webPreferences: {},
  };
  Object.assign(options.webPreferences, {
    javascript: true,
  });
  if (details.frameName === 'modal') {
    options.modal = true;
  }
  newGuest = new BrowserWindow(options);
  newGuest.once('ready-to-show', () => {
    newGuest.show();
  });
  newGuest.loadURL(details.url);
  if (debugMode === true) {
    devtools = new BrowserWindow();
    newGuest.webContents.setDevToolsWebContents(devtools.webContents);
    newGuest.webContents.openDevTools({ mode: 'detach' });
  }
  newGuest.webContents.setWindowOpenHandler((details) => {
    return newPopupWindow(details);
  });
  newGuest.on('close', (e) => {
    const c = BrowserWindow.getFocusedWindow();
    if (c !== null) {
      c.destroy();
    }
  });
  return { action: 'deny' };
}

function setSameSitePolicy() {
  const filter = { urls: ['http://*/*', 'https://*/*'] };
  session.defaultSession.webRequest.onHeadersReceived(
    filter,
    (details, callback) => {
      // HTTP header names are case-insensitive and Electron may normalize the
      // Set-Cookie key differently across platforms/versions, so find the
      // actual key rather than assuming 'Set-Cookie'.
      const cookieKey = Object.keys(details.responseHeaders).find(
        (key) => key.toLowerCase() === 'set-cookie',
      );
      if (cookieKey) {
        details.responseHeaders[cookieKey] = details.responseHeaders[
          cookieKey
        ].map((cookie) => {
          // Normalize any SameSite value (Lax, Strict, or missing) to None so
          // the cookie is sent on cross-site requests. Case-insensitive to
          // match RFC 6265.
          const withSameSite = /SameSite=/i.test(cookie)
            ? cookie.replace(/SameSite=\w+/i, 'SameSite=None')
            : cookie + '; SameSite=None';
          // SameSite=None requires the Secure attribute, otherwise
          // Chromium/Electron rejects the cookie.
          return /;\s*Secure/i.test(withSameSite)
            ? withSameSite
            : withSameSite + '; Secure';
        });
      }
      callback({ cancel: false, responseHeaders: details.responseHeaders });
    },
  );
}

function isInside(base, targetPath) {
  const resolvedBase = path.resolve(base);
  const resolvedTarget = path.resolve(targetPath);
  const rel = path.relative(resolvedBase, resolvedTarget);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function isAppOrigin(origin, referer) {
  if (!origin) return true;
  if (origin === 'null') {
    return (
      typeof referer === 'string' &&
      (referer.startsWith('file://') || referer.startsWith('es6://'))
    );
  }
  if (origin.startsWith('file://') || origin.startsWith('es6://')) {
    return true;
  }
  if (typeof mainURL === 'string' && mainURL) {
    try {
      return origin === new URL(mainURL).origin;
    } catch {
      return false;
    }
  }
  return false;
}

app.on('ready', () => {
  getTrustedCerts(); // hands the pins to the wsproxy before any session starts
  // Registering the 'file' protocol
  protocol.handle('file', async (request) => {
    // strip 'file://' and the query (the act-as hand-off rides on index.html)
    let url = request.url.substr(7).split(/[?#]/)[0];
    try {
      url = decodeURIComponent(url);
    } catch {
      return new Response(null, { status: 400 });
    }

    // file:/// URLs have a leading slash - remove it for path resolution
    if (url.startsWith('/')) {
      url = url.substring(1);
    }

    // Files in app/ directory: HTML, JS bundles, config.toml, manifest.json, etc.
    // Files at root level: resources/, manifest/
    if (
      !url.startsWith('app/') &&
      !url.startsWith('resources/') &&
      !url.startsWith('manifest/')
    ) {
      url = path.join('app', url);
    }

    const resolvedBase = path.resolve(BASE_DIR);
    const normalizedPath = path.resolve(resolvedBase, url);
    if (!isInside(resolvedBase, normalizedPath)) {
      return new Response(null, { status: 403 });
    }
    try {
      const data = await fs.readFile(normalizedPath);
      const mimeType =
        mime.lookup(normalizedPath) || 'application/octet-stream';
      return new Response(data, { headers: { 'content-type': mimeType } });
    } catch (err) {
      console.error('Error reading file:', err);
      return new Response(null, { status: 404 });
    }
  });
  // Registering the 'es6' protocol
  protocol.handle('es6', async (request) => {
    // Remove query/fragment and trailing slash that browsers may add
    let filePath = request.url
      .replace('es6://', '')
      .split(/[?#]/)[0]
      .replace(/\/$/, '');
    try {
      filePath = decodeURIComponent(filePath);
    } catch {
      return new Response(null, { status: 400 });
    }
    const fullPath = npjoin(es6Path, filePath);
    // Confine the resolved path to app/.
    if (!isInside(es6Path, fullPath)) {
      return new Response(null, { status: 403 });
    }
    try {
      const data = await fs.readFile(fullPath);
      const mimeType = mime.lookup(filePath) || 'application/octet-stream';
      const origin = request.headers.get('origin');
      const referer = request.headers.get('referer') || request.referrer || '';
      const headers = {
        'content-type': mimeType,
        vary: 'Origin',
      };
      if (isAppOrigin(origin, referer)) {
        headers['access-control-allow-origin'] = origin || '*';
      }

      return new Response(data, { headers });
    } catch (err) {
      console.error('Error reading file:', err);
      return new Response(null, { status: 404 });
    }
  });
  createWindow();
});

// Quit when all windows are closed.
app.on('window-all-closed', function () {
  if (mainWindow) {
    mainWindow.webContents.send('app-close-window');
  } else if (process.platform !== 'darwin') {
    // Default Electron behavior once no window is left.
    app.quit();
  }
});

app.on('activate', function () {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (mainWindow === null) {
    createWindow();
  }
});
app.on(
  'certificate-error',
  function (event, webContents, url, error, certificate, callback) {
    // Applies to every window, popups included: launched apps open in popups.
    event.preventDefault();
    if (allowInvalidCertificates) {
      callback(true);
      return;
    }
    // The error-kind check must come first: a stored fingerprint alone never
    // bypasses a refused error such as ERR_CERT_REVOKED or ERR_CERT_INVALID.
    if (!TRUSTABLE_CERT_ERRORS.has(error)) {
      callback(false);
      return;
    }
    const host = new URL(url).host;
    const previous = getTrustedCerts()[host]?.fingerprint;
    if (previous === certificate.fingerprint) {
      callback(true);
      return;
    }
    const parent = BrowserWindow.fromWebContents(webContents) ?? mainWindow;
    promptCertificateTrust(host, certificate, previous, parent).then(
      callback,
      () => callback(false),
    );
  },
);
// Let windows without node integration
app.on('web-contents-created', (event, contents) => {
  contents.on('will-attach-webview', (event, webPreferences, params) => {
    // Strip away preload scripts if unused or verify their location is legitimate
    delete webPreferences.preload;
    delete webPreferences.preloadURL;

    // Disable Node.js integration
    webPreferences.nodeIntegration = false;
  });
});

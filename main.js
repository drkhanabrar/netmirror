const { app, BrowserWindow, ipcMain, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const https = require('https');

const APP_VERSION = '3.8.5-beta.1';
const APP_BUILD = 385;
const REPO_URL = 'https://github.com/drkhanabrar/netmirror';
const RELEASES_API = 'https://api.github.com/repos/drkhanabrar/netmirror/releases/latest';
const CHECK_PHP_URL = 'https://mobiledetects.com/check.php';
const FALLBACK_ORIGIN = 'https://net90.cc';
const FALLBACK_URL = `${FALLBACK_ORIGIN}/mobile/home?app=1`;
const VERIFY_FALLBACK_MS = 8000;

// Use Electron's real Windows OS + reduced Chrome major version so Client Hints match User-Agent
const CHROME_MAJOR = (process.versions.chrome || '134.0.0.0').split('.')[0];
const PLAIN_CHROME_UA = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME_MAJOR}.0.0.0 Safari/537.36`;
const APP_UA = `${PLAIN_CHROME_UA} /OS.Gatu v3.1`;

// Keep global fallback clean (no /OS.Gatu suffix leaked to workers or Cloudflare)
app.userAgentFallback = PLAIN_CHROME_UA;

let activeOrigin = FALLBACK_ORIGIN;
let activeHost = new URL(FALLBACK_ORIGIN).hostname.toLowerCase();
let activeHomeUrl = FALLBACK_URL;

let DATA_DIR = '';
let DL_DIR = '';
let DL_META_PATH = '';
let PREFS_PATH = '';

let mainWin = null;
let verifyWin = null;
let verifyPassed = false;
let verifyCooldownUntil = 0;
let verifyFallbackTimer = null;
let headersConfigured = false;
let isFlushingCookies = false;
let cachedNdotCss = null;

function logError(context, err) {
  const detail = err && err.stack ? err.stack : String(err);
  console.error(`[NetMirror Error: ${context}]`, detail);
  if (!DATA_DIR) return;
  try {
    const line = `[${new Date().toISOString()}] [${context}] ${detail}\n`;
    fs.appendFileSync(path.join(DATA_DIR, 'crash.log'), line, 'utf8');
  } catch (e) {}
}

process.on('uncaughtException', (err) => logError('uncaughtException', err));
process.on('unhandledRejection', (err) => logError('unhandledRejection', err));

function clearVerifyFallbackTimer() {
  if (verifyFallbackTimer) {
    clearTimeout(verifyFallbackTimer);
    verifyFallbackTimer = null;
  }
}

function initPaths() {
  DATA_DIR = path.join(app.getPath('userData'), 'NetMirrorData');
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (e) {
    console.error('Failed to create DATA_DIR:', e && e.message);
  }

  let videosDir;
  try {
    videosDir = app.getPath('videos');
  } catch (e) {
    videosDir = path.join(app.getPath('userData'), 'Videos');
  }

  DL_DIR = path.join(videosDir, 'NetMirror Downloads');
  try {
    fs.mkdirSync(DL_DIR, { recursive: true });
  } catch (e) {
    // Fallback if Videos folder is missing, redirected, or blocked by Controlled Folder Access
    DL_DIR = path.join(DATA_DIR, 'Downloads');
    try {
      fs.mkdirSync(DL_DIR, { recursive: true });
    } catch (err) {
      logError('initPaths:DL_DIR', err);
    }
  }

  DL_META_PATH = path.join(DATA_DIR, 'downloads.json');
  PREFS_PATH = path.join(DATA_DIR, 'settings.json');
}

function readJson(p, fallback) {
  try {
    if (p && fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {}
  return fallback;
}

function writeJson(p, obj) {
  if (!p) return;
  try {
    fs.writeFileSync(p, JSON.stringify(obj, null, 2), 'utf8');
  } catch (e) {
    logError('writeJson', e);
  }
}

function resolveFirstExisting(candidates) {
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch (e) {}
  }
  return '';
}

function loadAssetText(name) {
  const filePath = resolveFirstExisting([
    path.join(__dirname, 'assets', name),
    path.join(__dirname, '..', name),
    path.join(__dirname, '..', '..', 'assets', name)
  ]);
  if (!filePath) {
    console.warn('[NetMirror] Missing asset:', name);
    return '';
  }
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    logError(`loadAssetText:${name}`, e);
    return '';
  }
}

function getNdotFontCss() {
  if (cachedNdotCss !== null) return cachedNdotCss;
  try {
    const fontPath = resolveFirstExisting([
      path.join(__dirname, 'assets', 'fonts', 'ndot.ttf'),
      path.join(__dirname, '..', '..', 'assets', 'fonts', 'ndot.ttf')
    ]);
    if (fontPath) {
      const b64 = fs.readFileSync(fontPath).toString('base64');
      cachedNdotCss = `@font-face { font-family: "NdotNM"; src: url("data:font/ttf;base64,${b64}") format("truetype"); font-display: swap; }`;
      return cachedNdotCss;
    }
  } catch (e) {
    logError('getNdotFontCss', e);
  }
  cachedNdotCss = '';
  return cachedNdotCss;
}

function loadBootstrapText() {
  try {
    return fs.readFileSync(path.join(__dirname, 'renderer_bootstrap.js'), 'utf8');
  } catch (e) {
    logError('loadBootstrapText', e);
    return '';
  }
}

function safeLogUrl(urlString) {
  try {
    const u = new URL(urlString);
    const keys = Array.from(u.searchParams.keys()).join(',');
    return `${u.origin}${u.pathname}${keys ? '?' + keys : ''}`;
  } catch (e) {
    return String(urlString || '').slice(0, 80);
  }
}

function resolveStartUrl() {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (url) => {
      if (settled) return;
      settled = true;
      resolve(url);
    };

    const req = https.get(CHECK_PHP_URL, { headers: { 'User-Agent': APP_UA } }, (res) => {
      if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        return finish(FALLBACK_URL);
      }
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          const tokenHash = String(json.token_hash || '').trim();
          if (!tokenHash) return finish(FALLBACK_URL);
          const decoded = Buffer.from(tokenHash, 'base64').toString('utf8').trim();
          if (!/^https?:\/\//i.test(decoded)) return finish(FALLBACK_URL);
          const parsed = new URL(decoded);
          activeOrigin = parsed.origin;
          activeHost = parsed.hostname.toLowerCase();
          activeHomeUrl = decoded;
          console.log(`[NetMirror Resolver] Resolved: ${decoded}`);
          return finish(decoded);
        } catch (e) {
          logError('resolveStartUrl:parse', e);
          return finish(FALLBACK_URL);
        }
      });
    });

    req.on('error', (err) => {
      logError('resolveStartUrl:req', err);
      finish(FALLBACK_URL);
    });
    req.setTimeout(6000, () => {
      req.destroy();
      finish(FALLBACK_URL);
    });
  });
}

function isMainSiteHost(urlString) {
  try {
    const host = new URL(urlString).hostname.toLowerCase();
    const bareHost = activeHost.replace(/^(www|m)\./, '');
    return (
      host === bareHost ||
      host === 'www.' + bareHost ||
      host === 'm.' + bareHost ||
      /^(www\.|m\.)?net\d+\.cc$/.test(host)
    );
  } catch (e) {
    return false;
  }
}

function isTargetHost(urlString) {
  try {
    const host = new URL(urlString).hostname.toLowerCase();
    return (
      host === activeHost || host.endsWith('.' + activeHost) ||
      /(^|\.)net\d+\.cc$/.test(host) ||
      host === 'imgcdn.kim' || host.endsWith('.imgcdn.kim') ||
      /(^|\.)freecdn/.test(host) ||
      /(^|\.)h5/.test(host)
    );
  } catch (e) {
    return false;
  }
}

function isVerifyHost(urlString) {
  try {
    const u = new URL(urlString);
    const host = u.hostname.toLowerCase();
    const bareHost = activeHost.replace(/^(www|m)\./, '');
    return (
      host === 'userver.' + bareHost ||
      /^userver\.net\d+\.cc$/.test(host) ||
      ((host.endsWith('.' + bareHost) || /\.net\d+\.cc$/.test(host)) && u.searchParams.get('a') === 'y')
    );
  } catch (e) {
    return false;
  }
}

function setupCookiePersistence() {
  const persistedTokens = new Set();

  session.defaultSession.cookies.on('changed', (_e, cookie, _cause, removed) => {
    if (removed) return;
    if (cookie.name !== 't_hash_t' && cookie.name !== 'cf_clearance') return;

    if (
      cookie.name === 't_hash_t' &&
      !cookie.expirationDate &&
      cookie.domain &&
      /(^|\.)net\d+\.cc$/i.test(cookie.domain)
    ) {
      const tokenKey = `${cookie.domain}|${cookie.path || '/'}|${cookie.value}`;
      if (!persistedTokens.has(tokenKey)) {
        persistedTokens.add(tokenKey);
        const cleanHost = cookie.domain.replace(/^\./, '');
        const details = {
          url: `https://${cleanHost}${cookie.path || '/'}`,
          name: cookie.name,
          value: cookie.value,
          path: cookie.path || '/',
          secure: Boolean(cookie.secure),
          httpOnly: Boolean(cookie.httpOnly),
          expirationDate: Math.floor(Date.now() / 1000) + 86400
        };
        if (!cookie.hostOnly) details.domain = cookie.domain;
        if (cookie.sameSite && cookie.sameSite !== 'unspecified') {
          details.sameSite = cookie.sameSite;
          if (cookie.sameSite === 'no_restriction') details.secure = true;
        }
        session.defaultSession.cookies.set(details)
          .then(() => {
            console.log(`[NetMirror Cookie] Persisted t_hash_t for 24h on ${cookie.domain}`);
            return session.defaultSession.cookies.flushStore();
          })
          .catch((err) => {
            persistedTokens.delete(tokenKey);
            logError('cookiePersist', err);
          });
        return;
      }
    }

    session.defaultSession.cookies.flushStore().catch(() => {});
  });
}

function openVerifyWindow(rawUrl) {
  if (!/^https?:\/\//i.test(String(rawUrl || ''))) return;
  if (verifyWin && !verifyWin.isDestroyed()) return;
  if (Date.now() < verifyCooldownUntil) return;
  if (!mainWin || mainWin.isDestroyed()) return;

  verifyPassed = false;
  clearVerifyFallbackTimer();
  console.log('[NetMirror Popup] Opening:', safeLogUrl(rawUrl));

  verifyWin = new BrowserWindow({
    width: 620,
    height: 720,
    parent: mainWin,
    title: 'NetMirror — Verification Check',
    backgroundColor: '#111114',
    autoHideMenuBar: true,
    show: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true
    }
  });

  // Clean desktop Chrome UA (no /OS.Gatu suffix) across userver + challenges.cloudflare.com
  verifyWin.webContents.setUserAgent(PLAIN_CHROME_UA);
  verifyWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  verifyWin.webContents.on('page-title-updated', (_e, title) => {
    console.log(`[NetMirror Popup Title] ${title}`);
  });

  verifyWin.webContents.on('did-navigate', (_e, url, httpCode) => {
    console.log(`[NetMirror Popup Nav] ${httpCode} -> ${safeLogUrl(url)}`);
  });

  verifyWin.webContents.on('did-fail-load', (_e, errorCode, errorDesc, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return;
    console.log(`[NetMirror Popup Fail] ${errorCode} ${errorDesc} -> ${safeLogUrl(validatedURL)}`);
  });

  // Avoid loading external ad redirects after verification completes
  verifyWin.webContents.on('will-redirect', (e, url) => {
    if (verifyPassed && !isVerifyHost(url) && !url.includes('challenges.cloudflare.com')) {
      console.log(`[NetMirror Popup] Blocked post-pass redirect -> ${safeLogUrl(url)}`);
      e.preventDefault();
    }
  });
  verifyWin.webContents.on('will-navigate', (e, url) => {
    if (verifyPassed && !isVerifyHost(url) && !url.includes('challenges.cloudflare.com')) {
      console.log(`[NetMirror Popup] Blocked post-pass navigation -> ${safeLogUrl(url)}`);
      e.preventDefault();
    }
  });

  verifyWin.on('closed', () => {
    clearVerifyFallbackTimer();
    const passed = verifyPassed;
    verifyWin = null;
    verifyCooldownUntil = passed ? Date.now() + 10000 : Date.now() + 60000;
    if (passed && mainWin && !mainWin.isDestroyed()) {
      const reloadUrl = activeHomeUrl || `${activeOrigin}/mobile/home?app=1`;
      console.log('[NetMirror Popup] Reloading main window with updated session...');
      mainWin.loadURL(reloadUrl).catch((err) => logError('reloadAfterVerify', err));
    } else if (!passed) {
      console.log('[NetMirror Popup] Closed before passing (60s cooldown).');
    }
  });

  // Auto-open default browser (e.g., Chrome) if Electron's popup stalls on Cloudflare
  verifyFallbackTimer = setTimeout(() => {
    verifyFallbackTimer = null;
    if (verifyWin && !verifyWin.isDestroyed() && !verifyPassed) {
      console.log('[NetMirror Popup] Still stuck on Cloudflare — opening in default browser.');
      shell.openExternal(rawUrl).catch((err) => logError('verifyFallback:openExternal', err));
    }
  }, VERIFY_FALLBACK_MS);

  verifyWin.show();
  verifyWin.focus();
  verifyWin.loadURL(rawUrl, {
    httpReferrer: activeHomeUrl || `${activeOrigin}/mobile/home?app=1`
  }).catch((err) => logError('verifyWin:loadURL', err));
}

function setupHeaders() {
  if (headersConfigured) return;
  headersConfigured = true;

  session.defaultSession.setUserAgent(PLAIN_CHROME_UA);
  setupCookiePersistence();

  // Pause background verification retries from mainWin while the visible popup is open
  session.defaultSession.webRequest.onBeforeRequest(
    { urls: ['http://*/*', 'https://*/*'] },
    (details, callback) => {
      try {
        const verifyActive = Boolean(verifyWin && !verifyWin.isDestroyed());
        const mainId = mainWin && !mainWin.isDestroyed() ? mainWin.webContents.id : null;
        if (verifyActive && mainId !== null && details.webContentsId === mainId && isVerifyHost(details.url)) {
          return callback({ cancel: true });
        }
      } catch (e) {}
      callback({});
    }
  );

  // Safe HTTP/HTTPS match patterns + hostname filtering in JS
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ['http://*/*', 'https://*/*'] },
    (details, callback) => {
      const headers = Object.assign({}, details.requestHeaders || {});
      try {
        // Leave popup, Cloudflare challenges, and verify hosts completely untouched
        const verifyId = verifyWin && !verifyWin.isDestroyed() ? verifyWin.webContents.id : null;
        if (verifyId !== null && details.webContentsId === verifyId) {
          return callback({ requestHeaders: headers });
        }
        if (
          details.url.includes('/cdn-cgi/') ||
          details.url.includes('challenges.cloudflare.com') ||
          isVerifyHost(details.url)
        ) {
          return callback({ requestHeaders: headers });
        }
        if (!isTargetHost(details.url)) {
          return callback({ requestHeaders: headers });
        }

        const isMainSite = isMainSiteHost(details.url);
        for (const key of Object.keys(headers)) {
          if (key.toLowerCase() === 'user-agent') {
            delete headers[key];
          }
        }
        // Send /OS.Gatu v3.1 strictly to main mirror hosts (net*.cc)
        headers['User-Agent'] = isMainSite ? APP_UA : PLAIN_CHROME_UA;

        const hasReferer = Object.keys(headers).some((k) => k.toLowerCase() === 'referer');
        if (!hasReferer && !isMainSite) {
          headers['Referer'] = activeHomeUrl || `${activeOrigin}/mobile/home?app=1`;
        }
      } catch (e) {
        logError('onBeforeSendHeaders', e);
      }
      callback({ requestHeaders: headers });
    }
  );

  // Log verify2.php and verification hosts; handle Cloudflare challenges
  session.defaultSession.webRequest.onHeadersReceived(
    { urls: ['http://*/*', 'https://*/*'] },
    (details, callback) => {
      if (details.url.includes('verify2.php')) {
        console.log(`[NetMirror Verify2] ${details.method} ${details.statusCode} | ${safeLogUrl(details.url)}`);
        return callback({});
      }
      if (!isVerifyHost(details.url)) {
        return callback({});
      }

      const responseHeaders = Object.assign({}, details.responseHeaders || {});
      const cfKey = Object.keys(responseHeaders).find((k) => k.toLowerCase() === 'cf-mitigated');
      const cfVal = cfKey
        ? (Array.isArray(responseHeaders[cfKey]) ? responseHeaders[cfKey].join(' ') : String(responseHeaders[cfKey]))
        : '';
      const isCfChallenge = cfVal.toLowerCase().includes('challenge');
      const isChallengeAsset = details.url.includes('/cdn-cgi/');
      const hasSetCookie = Object.keys(responseHeaders).some((k) => k.toLowerCase() === 'set-cookie');
      const locKey = Object.keys(responseHeaders).find((k) => k.toLowerCase() === 'location');
      const locStr = locKey
        ? safeLogUrl(String(Array.isArray(responseHeaders[locKey]) ? responseHeaders[locKey][0] : responseHeaders[locKey]))
        : 'none';

      const wcId = details.webContentsId;
      const mainId = mainWin && !mainWin.isDestroyed() ? mainWin.webContents.id : null;
      const verifyId = verifyWin && !verifyWin.isDestroyed() ? verifyWin.webContents.id : null;
      const hasVerifyOpen = verifyId !== null;
      const isFromVerify = hasVerifyOpen && wcId === verifyId;
      const isFromMain = mainId !== null && !isFromVerify && (wcId === mainId || wcId === undefined);
      const method = String(details.method || 'GET').toUpperCase();

      // Inside visible verification popup: keep headers untouched and detect completion
      if (isFromVerify) {
        if (!isChallengeAsset || method === 'POST' || details.resourceType === 'mainFrame' || details.resourceType === 'subFrame') {
          console.log(
            `[NetMirror Popup HTTP] ${method} ${details.resourceType} ${details.statusCode} | ${safeLogUrl(details.url)} | cf-challenge: ${isCfChallenge} | set-cookie: ${hasSetCookie} | loc: ${locStr}`
          );
        }
        if (
          !verifyPassed &&
          details.resourceType === 'mainFrame' &&
          !isCfChallenge &&
          !isChallengeAsset &&
          details.statusCode >= 200 &&
          details.statusCode < 400
        ) {
          verifyPassed = true;
          clearVerifyFallbackTimer();
          console.log(`[NetMirror Popup] Passed (${details.statusCode}) -> ${safeLogUrl(details.url)}`);
          session.defaultSession.cookies.flushStore().catch(() => {});
          setTimeout(async () => {
            if (verifyWin && !verifyWin.isDestroyed()) {
              try {
                const snippet = await verifyWin.webContents.executeJavaScript(
                  "String((document.body && document.body.innerText) || '').replace(/\\s+/g, ' ').slice(0, 140)"
                );
                console.log(`[NetMirror Popup Body] ${snippet}`);
              } catch (e) {}
              if (verifyWin && !verifyWin.isDestroyed()) verifyWin.close();
            }
          }, 1500);
        }
        return callback({});
      }

      // Main window hit Cloudflare challenge -> open visible popup
      const isStaticAsset = /\.(png|jpe?g|gif|webp|svg|ico|css|woff2?|ttf)(\?|$)/i.test(details.url);
      if (
        isCfChallenge &&
        !isChallengeAsset &&
        !isStaticAsset &&
        method === 'GET' &&
        (details.resourceType === 'subFrame' || details.resourceType === 'image' || details.resourceType === 'xhr') &&
        isFromMain &&
        !hasVerifyOpen
      ) {
        const target = details.url;
        setImmediate(() => openVerifyWindow(target));
      }

      try {
        const stripped = [];
        for (const key of Object.keys(responseHeaders)) {
          const lower = key.toLowerCase();
          if (
            lower === 'x-frame-options' ||
            lower === 'cross-origin-resource-policy' ||
            lower === 'cross-origin-embedder-policy'
          ) {
            stripped.push(key);
            delete responseHeaders[key];
          } else if (lower === 'content-security-policy') {
            const origValues = Array.isArray(responseHeaders[key])
              ? responseHeaders[key]
              : [responseHeaders[key]];
            const hadFrameAncestors = origValues.some((v) => /frame-ancestors/i.test(String(v)));
            if (hadFrameAncestors) {
              stripped.push(key);
              const cleaned = origValues
                .map((v) =>
                  String(v)
                    .split(';')
                    .map((part) => part.trim())
                    .filter((part) => part && !/^frame-ancestors(\s|$)/i.test(part))
                    .join('; ')
                )
                .filter(Boolean);
              if (cleaned.length > 0) responseHeaders[key] = cleaned;
              else delete responseHeaders[key];
            }
          }
        }
        console.log(
          `[NetMirror Verify] wc=${wcId} ${method} ${details.resourceType} ${details.statusCode} verifyOpen=${hasVerifyOpen} | ${safeLogUrl(details.url)} | cf-challenge: ${isCfChallenge} | set-cookie: ${hasSetCookie} | stripped: ${stripped.join(', ') || 'none'}`
        );
      } catch (e) {
        logError('onHeadersReceived', e);
      }
      callback({ responseHeaders });
    }
  );
}

async function createWindow() {
  setupHeaders();
  console.log(`[NetMirror Resolver] App UA: ${APP_UA}`);
  console.log(`[NetMirror Resolver] Verify UA: ${PLAIN_CHROME_UA}`);
  const startUrl = await resolveStartUrl();
  console.log(`[NetMirror Resolver] Loading: ${startUrl}`);

  const iconPath = resolveFirstExisting([
    path.join(__dirname, 'assets', 'icon.png'),
    path.join(__dirname, '..', '..', 'art', 'icon.png')
  ]);

  const winOptions = {
    width: 1360,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0a0a0d',
    show: false,
    title: `NetMirror v${APP_VERSION} (Desktop TV UI)`,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: true,
      spellcheck: false,
      webSecurity: true
    }
  };
  if (iconPath) winOptions.icon = iconPath;

  mainWin = new BrowserWindow(winOptions);
  mainWin.webContents.setUserAgent(PLAIN_CHROME_UA);

  /* NM_SMOOTH_LAUNCH_PATCH */
  let mainWinShown = false;
  let showFallbackTimer = null;
  const showMainWinOnce = () => {
    if (mainWinShown || !mainWin || mainWin.isDestroyed()) return;
    mainWinShown = true;
    if (showFallbackTimer) {
      clearTimeout(showFallbackTimer);
      showFallbackTimer = null;
    }
    try {
      mainWin.maximize();
      if (!mainWin.isVisible()) mainWin.show();
    } catch (e) {
      try { mainWin.show(); } catch (_) {}
    }
  };
  showFallbackTimer = setTimeout(showMainWinOnce, 4500);
  mainWin.once('closed', () => {
    if (showFallbackTimer) {
      clearTimeout(showFallbackTimer);
      showFallbackTimer = null;
    }
  });

  mainWin.webContents.on('before-input-event', (_event, input) => {
    if (input.type !== 'keyDown' || typeof input.key !== 'string') return;
    if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) {
      mainWin.webContents.toggleDevTools();
    }
  });

  mainWin.webContents.on('did-navigate', (_event, url, httpResponseCode, httpStatusText) => {
    console.log(`[NetMirror Nav] ${httpResponseCode} ${httpStatusText} -> ${url}`);
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase();
      if (/^(www\.|m\.)?net\d+\.cc$/.test(host) && httpResponseCode >= 200 && httpResponseCode < 400) {
        if (activeOrigin !== parsed.origin) {
          activeOrigin = parsed.origin;
          activeHost = host;
          activeHomeUrl = `${parsed.origin}/mobile/home?app=1`;
        }
      }
    } catch (e) {}
  });

  mainWin.webContents.on('did-finish-load', async () => {
    if (!mainWin || mainWin.isDestroyed()) return;
    const url = mainWin.webContents.getURL();
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const enhancer = loadAssetText('enhancer.js');
      const tvUi = loadAssetText('tv_ui_v385.js');
      const bootstrap = loadBootstrapText();
      try {
        const fontCss = getNdotFontCss();
        if (fontCss && !mainWin.isDestroyed()) {
          await mainWin.webContents.insertCSS(fontCss);
        }
        if (mainWin.isDestroyed()) return;
        await mainWin.webContents.executeJavaScript('window.__NM_IS_WINDOWS__=true;window.__NM_IS_TV__=true;', true);
        if (enhancer && !mainWin.isDestroyed()) {
          await mainWin.webContents.executeJavaScript(enhancer, true);
        }
        if (tvUi && !mainWin.isDestroyed()) {
          await mainWin.webContents.executeJavaScript(tvUi, true);
        }
        if (bootstrap && !mainWin.isDestroyed()) {
          await mainWin.webContents.executeJavaScript(bootstrap, true);
        }
      } catch (err) {
        logError('inject', err);
      } finally {
        if (mainWin && !mainWin.isDestroyed()) {
          mainWin.webContents.executeJavaScript(
            "window.__NM_TV_VEIL_DONE__=true;var v=document.getElementById('nm-nav-veil');if(v)v.remove();",
            true
          ).catch(() => {});
        }
      }
    }
    showMainWinOnce();
  });

  mainWin.webContents.on('did-fail-load', (_e, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return;
    logError('did-fail-load', new Error(`${errorCode} ${errorDescription} (${validatedURL})`));
    showMainWinOnce();
    if (mainWin && !mainWin.isDestroyed()) {
      const msg = JSON.stringify(`Failed to load ${validatedURL}: ${errorDescription} (${errorCode})`);
      mainWin.webContents.executeJavaScript(
        `if (document.body && !document.body.innerText.trim()) { document.body.style.cssText='background:#0a0a0d;color:#fff;font-family:sans-serif;padding:40px;'; document.body.textContent=${msg}; }`
      ).catch(() => {});
    }
  });

  mainWin.webContents.on('render-process-gone', (_e, details) => {
    logError('render-process-gone', new Error(JSON.stringify(details)));
  });

  /* NM_HIDE_MOBILE_BAR_EARLY */
  /* NM_NAV_VEIL_PATCH */
  mainWin.webContents.on('dom-ready', () => {
    try {
      const curUrl = mainWin.webContents.getURL() || '';
      if (!/^https:\/\/(www\.|m\.)?net\d+\.cc\//i.test(curUrl)) return;
      mainWin.webContents.insertCSS(
        '.bottom-navigation-container, #nm-floating-dock, .header, #header { display: none !important; visibility: hidden !important; pointer-events: none !important; }',
        { cssOrigin: 'user' }
      ).catch(() => {});
      mainWin.webContents.executeJavaScript(
        "(function(){if(window.__NM_TV_VEIL_DONE__||document.getElementById('nm-nav-veil'))return;var s=document.createElement('style');s.id='nm-nav-veil';s.textContent='html{background:#0a0a0d!important;}body{opacity:0!important;}';(document.head||document.documentElement).appendChild(s);setTimeout(function(){var el=document.getElementById('nm-nav-veil');if(el)el.remove();},2500);})();",
        true
      ).catch(() => {});
    } catch (e) {}
  });

  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    if (typeof url === 'string' && url.startsWith('https://github.com/')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Pause media and save CPU/GPU when minimized
  mainWin.on('minimize', () => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.executeJavaScript(
        "try{document.querySelectorAll('video,audio').forEach(m=>m.pause());}catch(e){}"
      ).catch(() => {});
    }
  });

  mainWin.on('closed', () => {
    clearVerifyFallbackTimer();
    verifyPassed = false;
    if (verifyWin && !verifyWin.isDestroyed()) {
      verifyWin.destroy();
    }
    verifyWin = null;
    mainWin = null;
  });

  mainWin.loadURL(startUrl).catch((err) => {
    logError('loadURL', err);
  });
}

// Synchronous IPC handlers (fixes Issue #8 Promise mismatch in enhancer.js)
ipcMain.on('nm-get-downloads-sync', (event) => {
  const data = readJson(DL_META_PATH, { items: [], totalBytes: 0, storagePath: DL_DIR });
  event.returnValue = JSON.stringify(data);
});

ipcMain.on('nm-save-prefs-sync', (event, jsonStr) => {
  try {
    writeJson(PREFS_PATH, JSON.parse(jsonStr));
    event.returnValue = true;
  } catch (e) {
    event.returnValue = false;
  }
});

ipcMain.on('nm-get-prefs-sync', (event) => {
  event.returnValue = JSON.stringify(readJson(PREFS_PATH, {}));
});

ipcMain.on('nm-toast', (_e, msg) => {
  console.log('[NetMirror Toast]', msg);
});

ipcMain.on('nm-open-external', (_e, url) => {
  if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
    shell.openExternal(url);
  }
});

ipcMain.handle('nm-get-version', () => ({
  version: APP_VERSION,
  build: APP_BUILD,
  arch: process.arch,
  platform: process.platform,
  osRelease: os.release()
}));

ipcMain.handle('nm-get-downloads', () => {
  return JSON.stringify(readJson(DL_META_PATH, { items: [], totalBytes: 0, storagePath: DL_DIR }));
});

ipcMain.handle('nm-open-downloads-folder', () => {
  if (DL_DIR) shell.openPath(DL_DIR).catch(() => {});
  return true;
});

ipcMain.handle('nm-check-update', () => {
  return new Promise((resolve) => {
    const req = https.get(RELEASES_API, { headers: { 'User-Agent': 'NetMirror-Desktop/3.8.5-beta.1' } }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        if (res.statusCode && res.statusCode >= 400) {
          return resolve({ error: `http_${res.statusCode}` });
        }
        try {
          const json = JSON.parse(body);
          resolve({ tag: json.tag_name || '', name: json.name || '', url: json.html_url || REPO_URL + '/releases' });
        } catch (e) {
          resolve({ error: 'parse_error' });
        }
      });
    });
    req.on('error', (err) => resolve({ error: err.message }));
    req.setTimeout(8000, () => { req.destroy(); resolve({ error: 'timeout' }); });
  });
});

ipcMain.handle('nm-start-download', async (_e, payloadJson) => {
  try {
    const p = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : (payloadJson || {});
    const id = String(p.id || 'dl_' + Date.now());
    const data = readJson(DL_META_PATH, { items: [], totalBytes: 0, storagePath: DL_DIR });
    if (!Array.isArray(data.items)) data.items = [];
    if (!data.items.find((x) => x.id === id)) {
      data.items.unshift({
        id,
        title: p.title || 'Untitled',
        poster: p.poster || '',
        vPoster: p.vPoster || p.poster || '',
        ott: p.ott || 'nf',
        type: p.type || 'movie',
        qualityLabel: p.qualityLabel || '1080p',
        status: 'queued',
        progress: 0,
        bytesDownloaded: 0,
        totalBytes: p.estimatedBytes || 0,
        speedBps: 0,
        createdAt: Date.now()
      });
      writeJson(DL_META_PATH, data);
    }
    return JSON.stringify({ ok: true, id });
  } catch (e) {
    return JSON.stringify({ ok: false, error: e.message });
  }
});

ipcMain.handle('nm-delete-download', (_e, id) => {
  const data = readJson(DL_META_PATH, { items: [], totalBytes: 0, storagePath: DL_DIR });
  data.items = (Array.isArray(data.items) ? data.items : []).filter((x) => x.id !== id);
  writeJson(DL_META_PATH, data);
  return true;
});

ipcMain.on('nm-submit-feedback', (_e, payload) => {
  const safe = payload && typeof payload === 'object' ? payload : {};
  const cat = safe.category || 'Bug Report';
  const title = safe.title || 'Feedback';
  const desc = safe.description || '';
  const label = cat === 'Bug Report' ? 'bug' : (cat === 'Feature Request' ? 'enhancement' : 'feedback');
  const fullTitle = `[${cat}] ${title}`;
  const fullBody = `**Type:** ${cat}\n**Platform:** Windows (${process.arch})\n**App Version:** v${APP_VERSION} (build ${APP_BUILD})\n**Diagnostic Log:** Inactive (Beta)\n\n### Description\n${desc}`;
  const url = `${REPO_URL}/issues/new?title=${encodeURIComponent(fullTitle)}&body=${encodeURIComponent(fullBody)}&labels=${encodeURIComponent(label)}`;
  shell.openExternal(url);
});

ipcMain.on('nm-exit-app', () => {
  app.quit();
});

// Single-instance lock (only launch primary instance)
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.commandLine.appendSwitch('enable-gpu-rasterization');
  app.commandLine.appendSwitch('enable-accelerated-video-decode');

  app.on('second-instance', () => {
    if (mainWin && !mainWin.isDestroyed()) {
      if (mainWin.isMinimized()) mainWin.restore();
      mainWin.focus();
    }
  });

  app.whenReady().then(() => {
    initPaths();
    createWindow().catch((err) => logError('createWindow', err));
  });

  app.on('before-quit', (event) => {
    if (!app.isReady() || isFlushingCookies) return;
    isFlushingCookies = true;
    event.preventDefault();
    const finish = () => app.quit();
    const timer = setTimeout(finish, 1000);
    session.defaultSession.cookies.flushStore()
      .catch(() => {})
      .finally(() => {
        clearTimeout(timer);
        finish();
      });
  });

  // Zero background daemon policy
  app.on('window-all-closed', () => {
    app.quit();
  });
}

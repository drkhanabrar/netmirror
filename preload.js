/* NM_PREPAINT_VEIL */
;(function () {
  if (window.__NM_PREPAINT_VEIL__) return;
  window.__NM_PREPAINT_VEIL__ = true;
  try {
    if (!/^https?:$/i.test(location.protocol)) return;
    if (/cloudflare|hcaptcha|recaptcha/i.test(location.hostname)) return;
    var wf = require('electron').webFrame;
    if (!wf || typeof wf.insertCSS !== 'function') return;
    wf.insertCSS(
      '.bottom-navigation-container, #nm-floating-dock, .header, #header { display: none !important; visibility: hidden !important; pointer-events: none !important; }',
      { cssOrigin: 'user' }
    );
    var veilKey = wf.insertCSS(
      'html, body { background: #0a0a0d !important; } body:not(.nm-tv-10ft) { opacity: 0 !important; visibility: hidden !important; }',
      { cssOrigin: 'user' }
    );
    var removed = false;
    var timer = null;
    var fallback = null;
    var clearVeil = function () {
      if (removed) return;
      removed = true;
      if (timer) clearInterval(timer);
      if (fallback) clearTimeout(fallback);
      try { if (veilKey) wf.removeInsertedCSS(veilKey); } catch (e) {}
    };
    var check = function () {
      if (document.body && document.body.classList.contains('nm-tv-10ft')) {
        clearVeil();
        return;
      }
      if (document.querySelector('#challenge-running, #cf-wrapper, iframe[src*="turnstile"], iframe[src*="challenges.cloudflare"]')) {
        clearVeil();
      }
    };
    timer = setInterval(check, 50);
    fallback = setTimeout(clearVeil, 8000);
    document.addEventListener('DOMContentLoaded', check, { once: true });
    window.addEventListener('load', function () { setTimeout(check, 150); }, { once: true });
  } catch (e) {}
})();
const { contextBridge, ipcRenderer } = require('electron');

// Synchronous IPC getters fix Issue #8 (enhancer.js expects JSON strings, not Promises!)
contextBridge.exposeInMainWorld('NetMirrorNative', {
  showToast: (msg) => ipcRenderer.send('nm-toast', String(msg || '')),
  openExternalUrl: (url) => ipcRenderer.send('nm-open-external', String(url || '')),
  getAppVersion: () => '3.8.5-beta.1',
  isSystemDarkMode: () => true,
  getVersionInfo: () => ipcRenderer.invoke('nm-get-version'),
  getDownloadsJson: () => {
    try { return ipcRenderer.sendSync('nm-get-downloads-sync') || '{"items":[],"totalBytes":0}'; }
    catch (e) { return '{"items":[],"totalBytes":0}'; }
  },
  startMediaDownload: (json) => ipcRenderer.invoke('nm-start-download', json),
  deleteDownload: (id) => ipcRenderer.invoke('nm-delete-download', id),
  pauseMediaDownload: () => true,
  resumeMediaDownload: () => true,
  saveUiPrefs: (json) => {
    try { return ipcRenderer.sendSync('nm-save-prefs-sync', String(json || '{}')); }
    catch (e) { return false; }
  },
  getUiPrefs: () => {
    try { return ipcRenderer.sendSync('nm-get-prefs-sync') || '{}'; }
    catch (e) { return '{}'; }
  },
  openDownloadsFolder: () => ipcRenderer.invoke('nm-open-downloads-folder'),
  checkForUpdates: () => ipcRenderer.invoke('nm-check-update'),
  submitFeedback: (payload) => ipcRenderer.send('nm-submit-feedback', payload),
  enterVideoPlayer: () => {},
  exitVideoPlayer: () => {},
  toggleVideoOrientation: () => {},
  exitApp: () => ipcRenderer.send('nm-exit-app')
});

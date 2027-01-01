
// ==========================================
// 13. TRUE 10-FOOT TV UI + NOTHING TV UI + REMOTE ENGINE (v3.8.5 Beta 1)
// Shared by Android TV (API 21+) and Windows Desktop (x64 & ARM64)
// Zero-blur compositor-safe surfaces for smooth 60fps TV boxes & desktops
// ==========================================
(function initNetMirrorTV10Foot() {
  if (window.__NM_TV_10FT_INIT__) return;
  window.__NM_TV_10FT_INIT__ = true;
  window.__NM_IS_TV__ = true;

  var TV_GRID_SVG = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
    '<path d="M0 0.5H64M0.5 0V64" stroke="rgba(255,255,255,0.045)" fill="none"/>' +
    '<path d="M0 3.5V0M0 0H3.5M64 3.5V0M64 0H60.5M0 60.5V64M0 64H3.5M64 60.5V64M64 64H60.5" stroke="rgba(255,255,255,0.12)" stroke-width="1" fill="none"/>' +
    '</svg>'
  );

  var SVG_HOME = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>';
  var SVG_SERIES = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 3l4 3 4-3"/></svg>';
  var SVG_MOVIES = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M8 4l2 6M14 4l2 6"/></svg>';
  var SVG_SETTINGS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var SVG_SEARCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  var SVG_PROFILE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-4 5-6 8-6s6.4 2 8 6"/></svg>';

  var tvStyle = document.createElement('style');
  tvStyle.id = 'nm-tv-10ft-style';
  tvStyle.textContent = [
    ':root {',
    '  --tv-overscan: clamp(28px, 3vw, 48px);',
    '  --tv-accent: #e50914;',
    '  --tv-nt-red: #e11d24;',
    '  --tv-focus-blue: #2e9bff;',
    '  --tv-dot-font: "NdotNM", "Ndot 55", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
    '}',
    'html, body {',
    '  overscroll-behavior: none !important;',
    '  overflow-x: hidden !important;',
    '}',
    'html[data-nm-ui="default"] #nm-ui-backdrop, html:not([data-nm-ui]) #nm-ui-backdrop {',
    '  background-color: #0a0a0d !important;',
    '  background-image: radial-gradient(circle at 85% 0%, #2a060b 0%, transparent 52%), radial-gradient(circle at 12% 92%, rgba(138, 12, 22, 0.22) 0%, transparent 50%) !important;',
    '}',
    'html[data-nm-ui="nothing"] #nm-ui-backdrop {',
    '  background-color: #06080b !important;',
    '  background-image:',
    '    radial-gradient(circle at 82% 8%, rgba(225, 29, 36, 0.14) 0%, transparent 45%),',
    '    url("' + TV_GRID_SVG + '") !important;',
    '  background-size: 100% 100%, 64px 64px !important;',
    '}',
    'body.nm-tv-10ft {',
    '  background: transparent !important;',
    '  padding-top: 72px !important;',
    '  padding-bottom: 36px !important;',
    '}',

    /* ---- TOP HORIZONTAL TV NAV BAR (ZERO BLUR FOR 60FPS) ---- */
    '#nm-tv-topbar {',
    '  position: fixed;',
    '  top: 0; left: 0; right: 0;',
    '  height: 72px;',
    '  padding: 0 var(--tv-overscan);',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  z-index: 9500;',
    '  background: linear-gradient(180deg, rgba(10, 10, 13, 0.94) 0%, rgba(10, 10, 13, 0.62) 70%, transparent 100%);',
    '  backdrop-filter: none !important;',
    '  -webkit-backdrop-filter: none !important;',
    '}',
    'html[data-nm-ui="nothing"] #nm-tv-topbar {',
    '  background: linear-gradient(180deg, rgba(6, 8, 11, 0.96) 0%, rgba(6, 8, 11, 0.64) 72%, transparent 100%);',
    '}',
    'body.nm-player-active #nm-tv-topbar,',
    'body.nm-modal-open #nm-tv-topbar,',
    'body.overflow3 #nm-tv-topbar {',
    '  opacity: 0; pointer-events: none; transform: translate3d(0, -100%, 0);',
    '  transition: opacity 180ms ease, transform 200ms ease;',
    '}',
    '#nm-tv-topbar .nm-tv-left { display: flex; align-items: center; gap: 10px; }',
    '#nm-tv-topbar .nm-tv-brand {',
    '  display: inline-flex; align-items: center; gap: 8px;',
    '  font-weight: 800; font-size: 20px; color: #ffffff; letter-spacing: 0.03em; margin-right: 18px;',
    '}',
    '#nm-tv-topbar .nm-tv-brand-n {',
    '  color: #e50914; font-size: 28px; font-weight: 900; line-height: 1;',
    '}',
    'html[data-nm-ui="nothing"] #nm-tv-topbar .nm-tv-brand {',
    '  font-family: var(--tv-dot-font); text-transform: uppercase; letter-spacing: 0.06em;',
    '}',
    'html[data-nm-ui="nothing"] #nm-tv-topbar .nm-tv-brand::after {',
    '  content: ""; width: 7px; height: 7px; border-radius: 50%; background: #e11d24; display: inline-block; margin-left: 3px;',
    '}',
    '#nm-tv-topbar .nm-tv-nav-btn {',
    '  height: 40px; padding: 0 18px; border-radius: 999px;',
    '  border: 1px solid transparent; background: transparent;',
    '  color: rgba(255, 255, 255, 0.78); font-size: 14.5px; font-weight: 600;',
    '  cursor: pointer; transition: transform 150ms ease, background-color 150ms ease, color 150ms ease;',
    '  display: inline-flex; align-items: center; gap: 8px;',
    '}',
    '#nm-tv-topbar .nm-tv-nav-btn.active {',
    '  background: #e50914; color: #ffffff; box-shadow: 0 0 18px rgba(229, 9, 20, 0.45);',
    '}',
    'html[data-nm-ui="nothing"] #nm-tv-topbar .nm-tv-nav-btn {',
    '  font-family: var(--tv-dot-font); text-transform: uppercase; letter-spacing: 0.06em; font-size: 13px;',
    '}',
    'html[data-nm-ui="nothing"] #nm-tv-topbar .nm-tv-nav-btn.active {',
    '  background: #ffffff; color: #06080b; box-shadow: 0 0 18px rgba(255, 255, 255, 0.25);',
    '}',
    '#nm-tv-topbar .nm-tv-right { display: flex; align-items: center; gap: 12px; }',
    '#nm-tv-topbar .nm-tv-icon-btn {',
    '  width: 40px; height: 40px; border-radius: 999px;',
    '  background: rgba(255, 255, 255, 0.09); border: 1px solid rgba(255, 255, 255, 0.16);',
    '  color: #ffffff; display: inline-flex; align-items: center; justify-content: center;',
    '  cursor: pointer;',
    '}',
    '#nm-tv-topbar .nm-tv-icon-btn.nm-tv-avatar {',
    '  background: #e50914; border-color: rgba(255, 255, 255, 0.24); border-radius: 10px;',
    '}',

    /* ---- HIDE MOBILE CHROME ON TV ---- */
    'body.nm-tv-10ft #nm-floating-dock,',
    'body.nm-tv-10ft .bottom-navigation-container,',
    'body.nm-tv-10ft .header,',
    'body.nm-tv-10ft #header {',
    '  display: none !important;',
    '  visibility: hidden !important;',
    '  pointer-events: none !important;',
    '}',

    /* ---- TRUE 10-FOOT WIDESCREEN HERO SPOTLIGHT ---- */
    'body.nm-tv-10ft .spotlight {',
    '  position: relative !important;',
    '  width: calc(100% - var(--tv-overscan) * 2) !important;',
    '  max-width: none !important;',
    '  height: clamp(320px, 46vh, 480px) !important;',
    '  margin: 4px var(--tv-overscan) 24px var(--tv-overscan) !important;',
    '  border-radius: 20px !important;',
    '  overflow: hidden !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.10) !important;',
    '}',
    'body.nm-tv-10ft .spotlight > img,',
    'body.nm-tv-10ft .spotlight .spotlight-img,',
    'body.nm-tv-10ft .spotlight .box-shadow-img {',
    '  width: 100% !important;',
    '  height: 100% !important;',
    '  object-fit: cover !important;',
    '  object-position: center 22% !important;',
    '  border-radius: 20px !important;',
    '  border: none !important;',
    '}',
    'body.nm-tv-10ft .spotlight::after {',
    '  content: "";',
    '  position: absolute;',
    '  inset: 0;',
    '  pointer-events: none;',
    '  background:',
    '    linear-gradient(90deg, rgba(10, 10, 13, 0.90) 0%, rgba(10, 10, 13, 0.48) 42%, transparent 72%),',
    '    linear-gradient(180deg, rgba(10, 10, 13, 0.25) 0%, transparent 40%, rgba(10, 10, 13, 0.94) 100%);',
    '  z-index: 1;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .spotlight::after {',
    '  background:',
    '    linear-gradient(90deg, rgba(6, 8, 11, 0.92) 0%, rgba(6, 8, 11, 0.50) 44%, transparent 74%),',
    '    linear-gradient(180deg, rgba(6, 8, 11, 0.28) 0%, transparent 38%, rgba(6, 8, 11, 0.96) 100%);',
    '}',
    'body.nm-tv-10ft .spotlight .spotlight-box,',
    'body.nm-tv-10ft .spotlight .spotlight-btn,',
    'body.nm-tv-10ft .spotlight .spotlight-info {',
    '  position: relative !important;',
    '  z-index: 2 !important;',
    '  max-width: 520px !important;',
    '  text-align: left !important;',
    '  justify-content: flex-start !important;',
    '  align-items: flex-start !important;',
    '}',
    'body.nm-tv-10ft .spotlight .btn-play {',
    '  min-width: 156px !important;',
    '  height: 46px !important;',
    '  border-radius: 999px !important;',
    '  background: #ffffff !important;',
    '  color: #06080b !important;',
    '  font-weight: 700 !important;',
    '  border: none !important;',
    '}',
    'body.nm-tv-10ft .spotlight .btn-play.btn-mylist {',
    '  background: rgba(255, 255, 255, 0.14) !important;',
    '  color: #ffffff !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.24) !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .spotlight .btn-play {',
    '  font-family: var(--tv-dot-font) !important;',
    '  text-transform: uppercase !important;',
    '  letter-spacing: 0.06em !important;',
    '}',

    /* ---- OTT SWITCHER RAIL (84x84 SQUIRCLES) ---- */
    'body.nm-tv-10ft .ott-list {',
    '  padding-left: var(--tv-overscan) !important;',
    '  padding-right: var(--tv-overscan) !important;',
    '  margin-bottom: 24px !important;',
    '}',
    'body.nm-tv-10ft .ott-list .ott-act {',
    '  width: 84px !important; height: 84px !important;',
    '  min-width: 84px !important; min-height: 84px !important;',
    '  border-radius: 18px !important;',
    '  box-shadow: 0 0 18px rgba(229, 9, 20, 0.28) !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.14) !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .ott-list .ott-act {',
    '  box-shadow: none !important;',
    '  background: rgba(255, 255, 255, 0.04) !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.16) !important;',
    '}',

    /* ---- 10-FOOT HORIZONTAL RAILS & TRUE 16:9 LANDSCAPE CARDS (~4.3 visible) ---- */
    'body.nm-tv-10ft .tray-container {',
    '  padding-left: var(--tv-overscan) !important;',
    '  padding-right: var(--tv-overscan) !important;',
    '  margin-bottom: 28px !important;',
    '}',
    'body.nm-tv-10ft .tray-wrapper,',
    'body.nm-tv-10ft .tray-carousel {',
    '  display: flex !important;',
    '  gap: 14px !important;',
    '  overflow-x: auto !important;',
    '  padding: 6px 2px !important;',
    '}',
    'body.nm-tv-10ft .tray-title, body.nm-tv-10ft h2.tray-title {',
    '  font-size: 19px !important; font-weight: 700 !important; color: #f3f4f6 !important;',
    '  margin: 0 0 12px 0 !important; background: transparent !important; border: none !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .tray-title,',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft h2.tray-title,',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft h3 {',
    '  font-family: var(--tv-dot-font) !important; text-transform: uppercase !important; letter-spacing: 0.06em !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft h2.tray-title::after {',
    '  content: " \\2022"; color: #e11d24 !important; font-weight: 700 !important;',
    '}',
    'body.nm-tv-10ft .tray-link, body.nm-tv-10ft .card, body.nm-tv-10ft .tray-item {',
    '  flex: 0 0 auto !important;',
    '  width: clamp(210px, 21vw, 300px) !important;',
    '  min-width: 210px !important;',
    '  aspect-ratio: 16 / 9 !important;',
    '  height: auto !important;',
    '  border-radius: 12px !important;',
    '  overflow: hidden !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.10) !important;',
    '  transition: transform 170ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 170ms ease, outline 120ms ease !important;',
    '}',
    'body.nm-tv-10ft .tray-link img, body.nm-tv-10ft .card img {',
    '  width: 100% !important; height: 100% !important; object-fit: cover !important; display: block !important;',
    '}',
    'html[data-nm-ui="default"] body.nm-tv-10ft .recent-badge, html[data-nm-ui="default"] body.nm-tv-10ft .badge {',
    '  background: #e50914 !important; color: #ffffff !important; border-radius: 999px !important; font-size: 11px !important; font-weight: 600 !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .recent-badge, html[data-nm-ui="nothing"] body.nm-tv-10ft .badge {',
    '  background: #ffffff !important; color: #06080b !important; border-radius: 999px !important;',
    '  font-family: var(--tv-dot-font) !important; text-transform: uppercase !important; font-size: 10.5px !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .recent-badge::before {',
    '  content: "\\2022 "; color: #e11d24 !important;',
    '}',

    /* ---- TRUE 10-FOOT WIDESCREEN DETAILS MODAL ---- */
    'body.nm-tv-10ft #exampleModalScrollable {',
    '  background: rgba(4, 6, 9, 0.88) !important;',
    '  backdrop-filter: none !important;',
    '  -webkit-backdrop-filter: none !important;',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .modal-dialog {',
    '  max-width: 96vw !important;',
    '  width: 96vw !important;',
    '  margin: 18px auto !important;',
    '  border-radius: 22px !important;',
    '  overflow: hidden !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.14) !important;',
    '  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78) !important;',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .modal-header {',
    '  height: min(48vh, 420px) !important;',
    '  max-height: 420px !important;',
    '  padding: 0 !important;',
    '  position: relative !important;',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .modal-header::after {',
    '  content: "";',
    '  position: absolute;',
    '  inset: 0;',
    '  pointer-events: none;',
    '  background:',
    '    linear-gradient(90deg, rgba(10, 10, 13, 0.86) 0%, transparent 55%),',
    '    linear-gradient(180deg, transparent 40%, rgba(10, 10, 13, 0.96) 100%);',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .modal-img { border-radius: 0 !important; object-fit: cover !important; }',
    'body.nm-tv-10ft #exampleModalScrollable .modal-body-d {',
    '  max-width: 640px !important;',
    '  padding: 20px 36px 40px 36px !important;',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .nm-modal-back {',
    '  top: 20px !important; left: 24px !important; width: auto !important; height: 40px !important; padding: 0 18px !important;',
    '  border-radius: 999px !important; background: rgba(255, 255, 255, 0.12) !important;',
    '  border: 1px solid rgba(255, 255, 255, 0.22) !important; color: #ffffff !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft #exampleModalScrollable .btn-play-trailer {',
    '  border: 2px dotted rgba(255, 255, 255, 0.92) !important;',
    '  background-color: rgba(0, 0, 0, 0.48) !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft #exampleModalScrollable .audio_lang_list a.active {',
    '  background: #ffffff !important;',
    '  color: #06080b !important;',
    '  border-color: #ffffff !important;',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .model-btn-play {',
    '  max-width: 360px !important; height: 50px !important; border-radius: 999px !important;',
    '  background: #ffffff !important; color: #06080b !important;',
    '}',
    'body.nm-tv-10ft #exampleModalScrollable .model-btn-download {',
    '  max-width: 360px !important; height: 50px !important; border-radius: 999px !important;',
    '}',

    /* ---- D-PAD FOCUS RINGS (DEFAULT + NOTHING TV) ---- */
    'body.nm-tv-10ft .tray-link:focus, body.nm-tv-10ft .tray-link.nm-tv-focus,',
    'body.nm-tv-10ft .card:focus, body.nm-tv-10ft .card.nm-tv-focus {',
    '  outline: 2px solid rgba(255, 255, 255, 0.94) !important;',
    '  outline-offset: 2px !important;',
    '  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.68) !important;',
    '  transform: scale(1.04) !important;',
    '  z-index: 50 !important;',
    '}',
    'body.nm-tv-10ft button:focus, body.nm-tv-10ft button.nm-tv-focus,',
    'body.nm-tv-10ft a.ott-act:focus, body.nm-tv-10ft a.ott-act.nm-tv-focus {',
    '  outline: 2px solid #2e9bff !important;',
    '  outline-offset: 2px !important;',
    '  box-shadow: 0 0 18px rgba(46, 155, 255, 0.45) !important;',
    '  transform: scale(1.04) !important;',
    '  z-index: 50 !important;',
    '}',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft *:focus,',
    'html[data-nm-ui="nothing"] body.nm-tv-10ft .nm-tv-focus {',
    '  outline: 1.5px solid #ffffff !important;',
    '  outline-offset: 2px !important;',
    '  box-shadow: 0 0 18px rgba(255, 255, 255, 0.24) !important;',
    '}',

    /* ---- TV PLAYER HUD ---- */
    'body.nm-tv-10ft #player { inset: 0 !important; width: 100vw !important; height: 100vh !important; border-radius: 0 !important; }',
    'body.nm-tv-10ft #player .jw-settings-menu { width: 42% !important; max-width: 440px !important; }'
  ].join('\n');
  (document.head || document.documentElement).appendChild(tvStyle);

  function activateTvClass() {
    if (document.body) document.body.classList.add('nm-tv-10ft');
  }
  activateTvClass();
  if (!document.body) document.addEventListener('DOMContentLoaded', activateTvClass);

  function buildTvTopBar() {
    if (!document.body || document.getElementById('nm-tv-topbar')) return;
    var bar = document.createElement('div');
    bar.id = 'nm-tv-topbar';
    bar.innerHTML = [
      '<div class="nm-tv-left">',
      '  <div class="nm-tv-brand"><span class="nm-tv-brand-n">N</span><span>NetMirror</span></div>',
      '  <button type="button" class="nm-tv-nav-btn active" data-tv-nav="home">' + SVG_HOME + '<span>Home</span></button>',
      '  <button type="button" class="nm-tv-nav-btn" data-tv-nav="series">' + SVG_SERIES + '<span>Series</span></button>',
      '  <button type="button" class="nm-tv-nav-btn" data-tv-nav="movies">' + SVG_MOVIES + '<span>Movies</span></button>',
      '  <button type="button" class="nm-tv-nav-btn" data-tv-nav="settings">' + SVG_SETTINGS + '<span>Setting</span></button>',
      '</div>',
      '<div class="nm-tv-right">',
      '  <button type="button" class="nm-tv-icon-btn" data-tv-nav="search" aria-label="Search">' + SVG_SEARCH + '</button>',
      '  <button type="button" class="nm-tv-icon-btn nm-tv-avatar" data-tv-nav="profile" aria-label="Profile">' + SVG_PROFILE + '</button>',
      '</div>'
    ].join('');
    document.body.appendChild(bar);

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tv-nav]');
      if (!btn) return;
      var target = btn.getAttribute('data-tv-nav');
      bar.querySelectorAll('.nm-tv-nav-btn').forEach(function (b) { b.classList.remove('active'); });
      if (btn.classList.contains('nm-tv-nav-btn')) btn.classList.add('active');
      if (target === 'profile') {
        if (typeof window.__NM_OPEN_PROFILE_POPUP__ === 'function') {
          try { window.__NM_OPEN_PROFILE_POPUP__(); } catch (e) { console.error('[NM TV] openProfilePopup failed:', e); }
        } else {
          var accEl = document.querySelector('.account');
          if (accEl) {
            accEl.click();
          } else {
            var tmpAcc = document.createElement('span');
            tmpAcc.className = 'account';
            tmpAcc.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1;';
            (document.body || document.documentElement).appendChild(tmpAcc);
            tmpAcc.click();
            setTimeout(function () { if (tmpAcc.parentNode) tmpAcc.parentNode.removeChild(tmpAcc); }, 500);
          }
        }
        return;
      }
      if (target === 'settings') {
        var opened = false;
        if (window.NetMirrorNative && typeof window.NetMirrorNative.openNativeSettings === 'function') {
          try { window.NetMirrorNative.openNativeSettings(); opened = true; } catch (e) { console.error('[NM TV] openNativeSettings failed:', e); }
        }
        if (!opened && typeof window.__NM_OPEN_SETTINGS__ === 'function') {
          try { window.__NM_OPEN_SETTINGS__(); opened = true; } catch (e) { console.error('[NM TV] __NM_OPEN_SETTINGS__ failed:', e); }
        }
        if (!opened) {
          var sNative = document.querySelector('.setting-btn');
          if (sNative) {
            sNative.click();
          } else {
            console.warn('[NM TV] No settings handler or .setting-btn found.');
          }
        }
      } else if (target === 'search') {
        var sBtn = document.querySelector('.searchIcon i.search-icon, .searchIcon, .btn-search, .search-btn, [data-bs-target="#search"], .nav-search');
        if (sBtn) {
          sBtn.click();
          var sInp = document.getElementById('search-input');
          if (sInp) setTimeout(function () { try { sInp.focus(); } catch (e) {} }, 120);
        } else {
          location.href = '/mobile/home?app=1';
        }
      } else if (target === 'series') {
        location.href = '/mobile/series?app=1';
      } else if (target === 'movies') {
        location.href = '/mobile/movies?app=1';
      } else {
        location.href = '/mobile/home?app=1';
      }
    });
  }
  if (document.body) buildTvTopBar();
  else document.addEventListener('DOMContentLoaded', buildTvTopBar);
  setTimeout(buildTvTopBar, 1200);

  // Spatial D-Pad / Remote Navigation Engine
  function isVisible(el) {
    if (!el || el.offsetParent === null) return false;
    var r = el.getBoundingClientRect();
    return r.width > 12 && r.height > 12;
  }

  function getFocusable() {
    var player = document.getElementById('player');
    if (player && !player.classList.contains('hide')) {
      return Array.from(player.querySelectorAll('button, .jw-icon, [role="button"], .btn-payer-back')).filter(isVisible);
    }
    var modal = document.getElementById('exampleModalScrollable');
    if (modal && modal.classList.contains('show')) {
      return Array.from(modal.querySelectorAll('button, a, [data-post], .model-btn-play, .model-btn-download, .nm-modal-back, .ep-img, [tabindex]')).filter(isVisible);
    }
    return Array.from(document.querySelectorAll('#nm-tv-topbar button, a, button, [data-ott], [data-post], .tray-link, .card, [tabindex="0"]')).filter(isVisible);
  }

  var curFocus = null;
  function setTvFocus(el) {
    if (curFocus && curFocus.classList) curFocus.classList.remove('nm-tv-focus');
    curFocus = el;
    if (el) {
      el.classList.add('nm-tv-focus');
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      try { el.focus({ preventScroll: true }); } catch (e) {}
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }); } catch (e) {}
    }
  }

  function findNext(dir) {
    var list = getFocusable();
    if (!list.length) return null;
    if (!curFocus || !document.contains(curFocus) || !isVisible(curFocus)) return list[0];
    var cr = curFocus.getBoundingClientRect();
    var cx = cr.left + cr.width / 2;
    var cy = cr.top + cr.height / 2;
    var best = null;
    var bestScore = Infinity;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el === curFocus) continue;
      var r = el.getBoundingClientRect();
      var ex = r.left + r.width / 2;
      var ey = r.top + r.height / 2;
      var dx = ex - cx;
      var dy = ey - cy;
      var valid = false, primary = 0, secondary = 0;
      if (dir === 'ArrowRight' && dx > 10) { valid = true; primary = dx; secondary = Math.abs(dy); }
      else if (dir === 'ArrowLeft' && dx < -10) { valid = true; primary = -dx; secondary = Math.abs(dy); }
      else if (dir === 'ArrowDown' && dy > 10) { valid = true; primary = dy; secondary = Math.abs(dx); }
      else if (dir === 'ArrowUp' && dy < -10) { valid = true; primary = -dy; secondary = Math.abs(dx); }
      if (!valid) continue;
      var score = primary + secondary * 2.1;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    return best || curFocus;
  }

  document.addEventListener('keydown', function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA';
    var k = e.key;
    var p = document.getElementById('player');
    var playerOpen = p && !p.classList.contains('hide');

    if (playerOpen && !typing) {
      var v = document.querySelector('#player video, video');
      if (k === 'MediaPlayPause' || (k === ' ' && !curFocus)) {
        if (v) { e.preventDefault(); if (v.paused) v.play(); else v.pause(); return; }
      }
      if (k === 'MediaFastForward') {
        if (v) { e.preventDefault(); v.currentTime = Math.min(v.duration || 1e9, v.currentTime + 10); return; }
      }
      if (k === 'MediaRewind') {
        if (v) { e.preventDefault(); v.currentTime = Math.max(0, v.currentTime - 10); return; }
      }
      if (k === 'Escape' || k === 'Backspace') {
        var openMenu = p.querySelector('.jw-settings-open .jw-settings-close');
        if (openMenu) { e.preventDefault(); openMenu.click(); return; }
        var pb = p.querySelector('.btn-payer-back');
        if (pb) { e.preventDefault(); pb.click(); return; }
      }
    }

    if (!typing && (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight')) {
      e.preventDefault();
      var next = findNext(k);
      if (next) setTvFocus(next);
      return;
    }
    if (!typing && (k === 'Enter' || k === 'Select') && curFocus) {
      e.preventDefault();
      try { curFocus.click(); } catch (err) {}
      return;
    }
    if (!typing && (k === 'Escape' || k === 'Backspace')) {
      var m = document.getElementById('exampleModalScrollable');
      if (m && m.classList.contains('show')) {
        var mb = m.querySelector('.nm-modal-back, .btn-close2');
        if (mb) { e.preventDefault(); mb.click(); return; }
      }
    }
  }, true);
})();
/* NM_SETTINGS_BACK_BTN_PATCH */
;(function () {
  if (window.__NM_SETTINGS_BACK_PATCHED__) return;
  window.__NM_SETTINGS_BACK_PATCHED__ = true;

  var BTN_ID = 'nm-tv-settings-back-btn';
  var lastCloseTs = 0;

  function isSettingsVisible(scr) {
    if (!scr) return false;
    var cs = window.getComputedStyle(scr);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none') return false;
    if (parseFloat(cs.opacity) < 0.1) return false;
    var r = scr.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return false;
    if (r.right <= 10 || r.left >= window.innerWidth - 10 || r.bottom <= 10 || r.top >= window.innerHeight - 10) return false;
    return true;
  }

  function closeSettings() {
    var now = Date.now();
    if (now - lastCloseTs < 250) return;
    lastCloseTs = now;
    var called = false;
    if (typeof window.__NM_CLOSE_SETTINGS__ === 'function') {
      try {
        window.__NM_CLOSE_SETTINGS__();
        called = true;
      } catch (e) {
        console.error('[NM TV] __NM_CLOSE_SETTINGS__ failed:', e);
      }
    }
    if (!called) {
      var nativeClose = document.querySelector('#nm-settings-screen .nm-back-btn, #nm-settings-screen [data-close-settings], #nm-settings-screen .nm-settings-back');
      if (nativeClose) nativeClose.click();
      else location.href = '/mobile/home?app=1';
    }
  }

  function applyBtnStyles(btn, visible) {
    btn.style.setProperty('display', visible ? 'inline-flex' : 'none', 'important');
    btn.style.setProperty('position', 'fixed', 'important');
    btn.style.setProperty('top', '16px', 'important');
    btn.style.setProperty('right', '76px', 'important');
    btn.style.setProperty('z-index', '2147483647', 'important');
    btn.style.setProperty('visibility', visible ? 'visible' : 'hidden', 'important');
    btn.style.setProperty('opacity', '1', 'important');
    btn.style.setProperty('pointer-events', visible ? 'auto' : 'none', 'important');
    btn.style.setProperty('align-items', 'center', 'important');
    btn.style.setProperty('gap', '6px', 'important');
    btn.style.setProperty('padding', '8px 14px', 'important');
    btn.style.setProperty('border-radius', '999px', 'important');
    btn.style.setProperty('border', '1px solid rgba(255,255,255,0.22)', 'important');
    btn.style.setProperty('background', 'rgba(28,28,34,0.92)', 'important');
    btn.style.setProperty('backdrop-filter', 'blur(8px)', 'important');
    btn.style.setProperty('color', '#ffffff', 'important');
    btn.style.setProperty('font-family', 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif', 'important');
    btn.style.setProperty('font-size', '13px', 'important');
    btn.style.setProperty('font-weight', '600', 'important');
    btn.style.setProperty('line-height', '1', 'important');
    btn.style.setProperty('cursor', 'pointer', 'important');
    btn.style.setProperty('box-shadow', '0 4px 14px rgba(0,0,0,0.45)', 'important');
    btn.style.setProperty('user-select', 'none', 'important');
  }

  function ensureButton(scr) {
    var host = (scr && scr.parentNode) ? scr.parentNode : document.body;
    if (!host) return null;
    var btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = BTN_ID;
      btn.title = 'Return to Home (Esc)';
      btn.setAttribute('aria-label', 'Back to Home');
      btn.textContent = '\u2190 Home';
      btn.addEventListener('mouseenter', function () {
        btn.style.setProperty('background', '#e50914', 'important');
        btn.style.setProperty('border-color', '#e50914', 'important');
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.setProperty('background', 'rgba(28,28,34,0.92)', 'important');
        btn.style.setProperty('border-color', 'rgba(255,255,255,0.22)', 'important');
      });
      host.appendChild(btn);
    } else if (btn.parentNode !== host) {
      host.appendChild(btn);
    }
    return btn;
  }

  function hitBackBtn(e) {
    var scr = document.getElementById('nm-settings-screen');
    if (!isSettingsVisible(scr)) return false;
    var btn = document.getElementById(BTN_ID);
    if (!btn || window.getComputedStyle(btn).display === 'none') return false;
    if (e.target && e.target.closest && e.target.closest('#' + BTN_ID)) return true;
    var r = btn.getBoundingClientRect();
    return r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }

  window.addEventListener('click', function (e) {
    if (!hitBackBtn(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    console.log('[NM TV] Back button clicked -> closing Settings');
    closeSettings();
  }, true);

  window.addEventListener('mousedown', function (e) {
    if (!hitBackBtn(e)) return;
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
  }, true);

  function syncButton() {
    var scr = document.getElementById('nm-settings-screen');
    var visible = isSettingsVisible(scr);
    var btn = ensureButton(scr);
    if (!btn) return;
    if (!btn.dataset.nmStyled) {
      applyBtnStyles(btn, visible);
      btn.dataset.nmStyled = '1';
    } else {
      btn.style.setProperty('display', visible ? 'inline-flex' : 'none', 'important');
      btn.style.setProperty('visibility', visible ? 'visible' : 'hidden', 'important');
      btn.style.setProperty('pointer-events', visible ? 'auto' : 'none', 'important');
      btn.style.setProperty('z-index', '2147483647', 'important');
    }
  }

  document.addEventListener('keydown', function (e) {
    var scr = document.getElementById('nm-settings-screen');
    if (!isSettingsVisible(scr)) return;
    if (e.key === 'Escape') {
      var ae = document.activeElement;
      if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) {
        ae.blur();
        return;
      }
      e.preventDefault();
      closeSettings();
    } else if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      closeSettings();
    }
  }, true);

  setInterval(syncButton, 250);
  if (document.body) syncButton();
  else document.addEventListener('DOMContentLoaded', syncButton);
})();


/* NM_TRACKPAD_SCROLL_PATCH */
;(function () {
  if (window.__NM_TRACKPAD_SCROLL_PATCHED__) return;
  window.__NM_TRACKPAD_SCROLL_PATCHED__ = true;

  var STYLE_ID = 'nm-trackpad-scroll-style';

  function injectScrollCss() {
    var s = document.getElementById(STYLE_ID);
    if (!s) {
      s = document.createElement('style');
      s.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(s);
    }
    var css = [
      'html {',
      '  scroll-behavior: auto !important;',
      '}',
      'html:not(.nm-tv-modal-open) {',
      '  overflow-x: clip !important;',
      '  overflow-y: auto !important;',
      '  height: auto !important;',
      '  min-height: 100vh !important;',
      '  touch-action: pan-x pan-y !important;',
      '}',
      'html:not(.nm-tv-modal-open) body.nm-tv-10ft:not(.modal-open) {',
      '  overflow-x: clip !important;',
      '  overflow-y: visible !important;',
      '  height: auto !important;',
      '  min-height: 100vh !important;',
      '  touch-action: pan-x pan-y !important;',
      '}',
      'html.nm-tv-modal-open {',
      '  overflow: hidden !important;',
      '}',
      'body.nm-tv-10ft .tray-wrapper, body.nm-tv-10ft .tray-carousel, body.nm-tv-10ft .ott-list {',
      '  overflow-x: auto !important;',
      '  overflow-y: hidden !important;',
      '  overscroll-behavior-x: contain !important;',
      '  overscroll-behavior-y: auto !important;',
      '  touch-action: pan-x pan-y !important;',
      '}'
    ].join('\n');
    if (s.textContent !== css) s.textContent = css;
  }

  function isVisible(el) {
    if (!el) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none') return false;
    if (parseFloat(cs.opacity) < 0.1) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return false;
    if (r.right <= 10 || r.left >= window.innerWidth - 10 || r.bottom <= 10 || r.top >= window.innerHeight - 10) return false;
    return true;
  }

  function getOverlayLockReason() {
    var player = document.getElementById('player');
    if (player && !player.classList.contains('hide') && isVisible(player)) return 'player';
    var modal = document.getElementById('exampleModalScrollable');
    if (modal && modal.classList.contains('show') && isVisible(modal)) return 'modal';
    var settings = document.getElementById('nm-settings-screen');
    if (isVisible(settings)) return 'settings';
    var search = document.getElementById('search');
    if (isVisible(search)) return 'search';
    var pop = document.getElementById('nm-profile-pop');
    if (pop && (pop.classList.contains('open') || pop.classList.contains('visible')) && isVisible(pop)) return 'profile';
    return '';
  }

  function syncOverlayLock() {
    var reason = getOverlayLockReason();
    var root = document.documentElement;
    if (!root) return;
    if (reason) {
      root.classList.add('nm-tv-modal-open');
      root.setAttribute('data-nm-lock-reason', reason);
    } else {
      root.classList.remove('nm-tv-modal-open');
      root.removeAttribute('data-nm-lock-reason');
    }
  }

  function findScrollableParent(el, axis) {
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.nodeType === 1) {
        var cs = window.getComputedStyle(el);
        var ov = axis === 'x' ? cs.overflowX : cs.overflowY;
        var canScroll = (ov === 'auto' || ov === 'scroll' || ov === 'overlay');
        var hasOverflow = axis === 'x' ? (el.scrollWidth > el.clientWidth + 2) : (el.scrollHeight > el.clientHeight + 2);
        if (canScroll && hasOverflow) return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey || !e.defaultPrevented) return;
    var target = e.target;
    if (target && target.closest) {
      var player = target.closest('#player');
      if (player && !player.classList.contains('hide')) return;
    }
    var dx = e.deltaX || 0;
    var dy = e.deltaY || 0;
    if (e.deltaMode === 1) { dx *= 16; dy *= 16; }
    else if (e.deltaMode === 2) { dx *= window.innerWidth; dy *= window.innerHeight; }

    if (Math.abs(dy) >= Math.abs(dx) && dy !== 0) {
      var vEl = findScrollableParent(target, 'y');
      if (vEl) {
        vEl.scrollTop += dy;
      } else if (!getOverlayLockReason()) {
        (document.scrollingElement || document.documentElement).scrollTop += dy;
      }
    } else if (dx !== 0) {
      var hEl = findScrollableParent(target, 'x');
      if (hEl) hEl.scrollLeft += dx;
    }
  }, { passive: true });

  injectScrollCss();
  setInterval(function () {
    injectScrollCss();
    syncOverlayLock();
  }, 300);
  if (document.body) syncOverlayLock();
  else document.addEventListener('DOMContentLoaded', syncOverlayLock);
})();

/* NM_EAGER_THUMBS_PATCH */
;(function () {
  if (window.__NM_EAGER_THUMBS_PATCHED__) return;
  window.__NM_EAGER_THUMBS_PATCHED__ = true;

  var LAZY_SRC_ATTRS = ['data-src', 'data-original', 'data-lazy', 'data-lazy-src', 'data-url', 'data-echo', 'data-img'];
  var LAZY_SRCSET_ATTRS = ['data-srcset', 'data-lazy-srcset'];
  var LAZY_BG_ATTRS = ['data-bg', 'data-background', 'data-background-image'];
  var BATCH_SIZE = 6;
  var BATCH_DELAY_MS = 180;
  var MAX_RETRIES = 2;

  var highQueue = [];
  var lowQueue = [];
  var drainTimer = null;

  function isPlaceholderSrc(src) {
    if (!src) return true;
    var s = String(src).trim();
    if (!s || s === '#' || /^about:blank$/i.test(s)) return true;
    if (/^data:image\//i.test(s)) return true;
    if (/(?:^|\/)(?:placeholder|spacer|blank|1x1|transparent|pixel|loading|lazy)(?:[-_.]\w+)?\.(?:gif|png|svg|webp|jpe?g)(?:$|\?)/i.test(s)) return true;
    return false;
  }

  function getLazyAttr(el, attrs) {
    for (var i = 0; i < attrs.length; i++) {
      var v = el.getAttribute(attrs[i]);
      if (v && v.trim()) return v.trim();
    }
    return '';
  }

  function attachRetry(img) {
    if (img.dataset.nmRetryBound) return;
    img.dataset.nmRetryBound = '1';
    img.addEventListener('error', function () {
      var cur = img.getAttribute('src') || '';
      if (!cur || isPlaceholderSrc(cur)) return;
      var tries = parseInt(img.dataset.nmRetryCount || '0', 10);
      if (tries >= MAX_RETRIES) return;
      img.dataset.nmRetryCount = String(tries + 1);
      var delay = tries === 0 ? 1200 : 2800;
      setTimeout(function () {
        if (!document.body || !document.body.contains(img)) return;
        if (img.complete && img.naturalWidth > 0) return;
        var target = getLazyAttr(img, LAZY_SRC_ATTRS) || img.getAttribute('src') || '';
        if (!target || isPlaceholderSrc(target)) return;
        img.loading = 'eager';
        img.setAttribute('loading', 'eager');
        img.setAttribute('src', '');
        setTimeout(function () {
          if (document.body && document.body.contains(img)) img.setAttribute('src', target);
        }, 40);
      }, delay);
    });
  }

  function loadImgNow(img) {
    if (!img || img.nodeType !== 1 || img.tagName !== 'IMG') return;
    attachRetry(img);

    if (img.getAttribute('loading') === 'lazy' || img.loading === 'lazy') {
      img.loading = 'eager';
      img.setAttribute('loading', 'eager');
    }
    try { img.decoding = 'async'; } catch (e) {}

    var lazySrcset = getLazyAttr(img, LAZY_SRCSET_ATTRS);
    if (lazySrcset && !img.getAttribute('srcset')) {
      img.setAttribute('srcset', lazySrcset);
    }

    var alreadyOk = img.complete && img.naturalWidth > 0;
    if (!alreadyOk) {
      var lazySrc = getLazyAttr(img, LAZY_SRC_ATTRS);
      var curSrc = img.getAttribute('src') || '';
      if (lazySrc && (isPlaceholderSrc(curSrc) || (img.complete && img.naturalWidth === 0))) {
        img.setAttribute('src', lazySrc);
      } else if (!lazySrc && curSrc && !isPlaceholderSrc(curSrc) && img.complete && img.naturalWidth === 0) {
        var tries = parseInt(img.dataset.nmRetryCount || '0', 10);
        if (tries < 1) {
          img.dataset.nmRetryCount = '1';
          img.setAttribute('src', '');
          setTimeout(function () {
            if (document.body && document.body.contains(img)) img.setAttribute('src', curSrc);
          }, 40);
        }
      }
    }
    img.dataset.nmEagerDone = '1';
  }

  function processBgEl(el) {
    if (!el || el.dataset.nmBgDone) return;
    var bgUrl = getLazyAttr(el, LAZY_BG_ATTRS);
    if (!bgUrl) return;
    var curBg = (el.style && el.style.backgroundImage) || '';
    var stripped = curBg.replace(/^url\(["']?|["']?\)$/gi, '');
    if (!curBg || curBg === 'none' || isPlaceholderSrc(stripped)) {
      el.style.backgroundImage = 'url("' + bgUrl.replace(/"/g, '\\"') + '")';
    }
    el.dataset.nmBgDone = '1';
  }

  function drainQueue() {
    drainTimer = null;
    var count = 0;
    while (count < BATCH_SIZE && (highQueue.length || lowQueue.length)) {
      var img = highQueue.length ? highQueue.shift() : lowQueue.shift();
      loadImgNow(img);
      count++;
    }
    if (highQueue.length || lowQueue.length) {
      drainTimer = setTimeout(drainQueue, BATCH_DELAY_MS);
    }
  }

  function enqueueImg(img) {
    if (!img || img.nodeType !== 1 || img.tagName !== 'IMG') return;
    if (img.dataset.nmEagerDone === '1' || img.dataset.nmEagerQueued === '1') return;
    var isLazyAttr = img.getAttribute('loading') === 'lazy';
    var hasLazyData = !!getLazyAttr(img, LAZY_SRC_ATTRS) || !!getLazyAttr(img, LAZY_SRCSET_ATTRS);
    var inCatalog = !!(img.closest && img.closest('.tray-container, .inner-mob-tray-container, .tray-wrapper, .tray-carousel, .card, .tray-link, .spotlight, .ott-list'));
    if (!isLazyAttr && !hasLazyData && !inCatalog) return;

    img.dataset.nmEagerQueued = '1';
    var r = img.getBoundingClientRect();
    var nearViewport = r.width > 0 && r.bottom >= -150 && r.top <= window.innerHeight + 250 && r.right >= -100 && r.left <= window.innerWidth + 150;
    if (nearViewport) highQueue.push(img);
    else lowQueue.push(img);
    if (!drainTimer) drainTimer = setTimeout(drainQueue, 40);
  }

  function scanAll() {
    if (!document.body) return;
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) enqueueImg(imgs[i]);
    var bgs = document.querySelectorAll('[data-bg], [data-background], [data-background-image]');
    for (var j = 0; j < bgs.length; j++) processBgEl(bgs[j]);
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver !== 'function') return;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'attributes' && m.target && m.target.tagName === 'IMG') {
          delete m.target.dataset.nmEagerDone;
          delete m.target.dataset.nmEagerQueued;
          enqueueImg(m.target);
          continue;
        }
        var added = m.addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (!n || n.nodeType !== 1) continue;
          if (n.tagName === 'IMG') {
            enqueueImg(n);
          } else {
            if (n.matches && n.matches('[data-bg], [data-background], [data-background-image]')) processBgEl(n);
            if (n.querySelectorAll) {
              var subImgs = n.querySelectorAll('img');
              for (var k = 0; k < subImgs.length; k++) enqueueImg(subImgs[k]);
              var subBgs = n.querySelectorAll('[data-bg], [data-background], [data-background-image]');
              for (var b = 0; b < subBgs.length; b++) processBgEl(subBgs[b]);
            }
          }
        }
      }
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-src', 'data-original', 'data-lazy', 'data-lazy-src']
    });
  }

  function boot() {
    scanAll();
    startObserver();
    setTimeout(scanAll, 600);
    setTimeout(scanAll, 1800);
    setTimeout(scanAll, 3500);
  }

  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });
})();

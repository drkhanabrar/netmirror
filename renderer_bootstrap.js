// Windows Desktop v3.8.5 (Beta 1): TV Widescreen shortcuts + App UI switcher polish
(function () {
  if (window.__NM_WIN_BOOT__) return;
  window.__NM_WIN_BOOT__ = true;

  function applyDesktopClasses() {
    if (document.body) {
      document.body.classList.add('nm-windows-desktop', 'nm-tv-10ft');
    }
  }

  if (document.body) {
    applyDesktopClasses();
  } else {
    document.addEventListener('DOMContentLoaded', applyDesktopClasses, { once: true });
  }

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (typeof e.key !== 'string') return;

    var p = document.getElementById('player');
    var playerOpen = p && !p.classList.contains('hide');
    var v = document.querySelector('#player video, video');
    if (playerOpen && v) {
      if (e.key === ' ') {
        e.preventDefault();
        if (v.paused) v.play().catch(function () {});
        else v.pause();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
        else document.documentElement.requestFullscreen().catch(function () {});
      }
    }
  });
})();

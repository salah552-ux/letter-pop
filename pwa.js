/* Installable web app: the service worker keeps this version of the game on the device for offline play. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err => console.warn('offline copy not set up', err));
    // ask the browser to keep the children's progress even when the device runs short of space
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  });
})();

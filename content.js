(function () {
  'use strict';

  let armedUntil = 0;
  const armed = () => Date.now() < armedUntil;
  const arm = () => { armedUntil = Date.now() + 1500; };
  const clearSel = () => { try { getSelection().removeAllRanges(); } catch (e) {} };

  function openNew(url) {
    armedUntil = 0;
    window.open(url, '_blank');
  }

  function getId(t) {
    if (!t || !t.closest) return null;
    if (t.closest('[role="navigation"], header, [role="banner"]')) return null;
    const item = t.closest('[data-id]');
    const id = item && item.getAttribute('data-id');
    return id && /^[\w-]{15,}$/.test(id) ? id : null;
  }

  function onDouble(e) {
    arm();
    clearSel();
    const id = getId(e.target);
    if (!id) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openNew('https://drive.google.com/open?id=' + id);
  }

  window.addEventListener('dblclick', onDouble, true);
  window.addEventListener('click', e => { if (e.detail === 2) onDouble(e); }, true);
  window.addEventListener('keydown', e => { if (e.key === 'Enter') arm(); }, true);

  document.addEventListener('selectstart', e => { if (armed()) e.preventDefault(); }, true);
  document.addEventListener('mousedown', e => { if (e.detail > 1 && armed()) e.preventDefault(); }, true);

  const origPush = history.pushState;
  history.pushState = function (s, t, url) {
    if (url && armed() && /\/(folders|file)\//.test(String(url))) {
      openNew(new URL(url, location.href).href);
      return;
    }
    return origPush.apply(this, arguments);
  };

  if (window.navigation) {
    navigation.addEventListener('navigate', e => {
      if (!armed() || !e.cancelable) return;
      if (e.navigationType === 'traverse' || e.hashChange) return;
      if (e.destination.url === location.href) return;
      e.preventDefault();
      openNew(e.destination.url);
    });
  }

  const origOpen = window.open;
  window.open = function (url, target, features) {
    if (armed() && (!target || target === '_self')) target = '_blank';
    return origOpen.call(this, url, target, features);
  };
})();

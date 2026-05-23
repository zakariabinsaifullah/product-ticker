(function () {
  function setFullWidth(wrapper) {
    requestAnimationFrame(function () {
      wrapper.style.marginLeft = '';
      wrapper.style.width = '';
      var rect = wrapper.getBoundingClientRect();
      var offsetLeft = rect.left + (window.pageXOffset || document.documentElement.scrollLeft);
      wrapper.style.marginLeft = '-' + offsetLeft + 'px';
      wrapper.style.width = window.innerWidth + 'px';
    });
  }

  function initTicker(wrapper) {
    if (wrapper.dataset.pdtReady === '1') return;

    var track = wrapper.querySelector('.pdt-ticker__track');
    if (!track) return;

    track.querySelectorAll('[data-pdt-clone="1"]').forEach(function (clone) {
      clone.remove();
    });

    var cards = track.querySelectorAll('.pdt-ticker__card');
    if (!cards.length) return;

    var originals = Array.prototype.slice.call(cards);
    var minCards = Math.max(8, originals.length * 2);

    while (track.querySelectorAll('.pdt-ticker__card').length < minCards) {
      originals.forEach(function (card) {
        var clone = card.cloneNode(true);
        clone.dataset.pdtClone = '1';
        track.appendChild(clone);
      });
    }

    Array.prototype.slice.call(track.querySelectorAll('.pdt-ticker__card')).forEach(function (card) {
      var clone = card.cloneNode(true);
      clone.dataset.pdtClone = '1';
      track.appendChild(clone);
    });

    setFullWidth(wrapper);
    wrapper.dataset.pdtReady = '1';
    wrapper.classList.add('pdt-ticker--ready');
  }

  function initAll(root) {
    (root || document).querySelectorAll('.pdt-ticker').forEach(initTicker);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initAll(document);
    });
  } else {
    initAll(document);
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      document.querySelectorAll('.pdt-ticker[data-pdt-ready="1"]').forEach(setFullWidth);
    }, 100);
  });

  document.addEventListener('shopify:section:load', function (event) {
    initAll(event.target);
  });

  document.addEventListener('shopify:section:select', function (event) {
    initAll(event.target);
  });

  document.addEventListener('shopify:block:select', function (event) {
    var wrapper = event.target.closest && event.target.closest('.pdt-ticker');
    if (wrapper) initTicker(wrapper);
  });
})();

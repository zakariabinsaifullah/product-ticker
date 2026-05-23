(function () {
  function initTicker(wrapper) {
    if (wrapper.dataset.pdtReady === '1') return;
    wrapper.dataset.pdtReady = '1';

    var visible = parseInt(wrapper.dataset.visible, 10) || 3;
    var gap     = parseInt(wrapper.dataset.gap, 10) || 20;
    var track   = wrapper.querySelector('.pdt-ticker__track');

    if (!track) return;

    track.querySelectorAll('[data-pdt-clone="1"]').forEach(function (clone) {
      clone.remove();
    });

    var existingCards = track.querySelectorAll('.pdt-ticker__card');
    if (!existingCards.length) return;

    var started = false;

    function getCardSize() {
      var w = wrapper.offsetWidth;
      if (w < 100) return 0;
      return Math.max(80, Math.floor((w - gap * (visible - 1)) / visible));
    }

    function applySizes(cardSize) {
      var cards = track.querySelectorAll('.pdt-ticker__card');
      for (var i = 0; i < cards.length; i++) {
        cards[i].style.width = cardSize + 'px';
        var imgWrap = cards[i].querySelector('.pdt-ticker__img-wrap');
        if (imgWrap) {
          imgWrap.style.width  = cardSize + 'px';
          imgWrap.style.height = cardSize + 'px';
        }
        var body = cards[i].querySelector('.pdt-ticker__body');
        if (body) {
          body.style.width = cardSize + 'px';
        }
      }
    }

    function cloneForSeamless(cardSize) {
      var count = existingCards.length;
      var minCards = 8;
      if (count < minCards) {
        var original = [];
        for (var i = 0; i < count; i++) {
          original.push(existingCards[i]);
        }
        while (track.children.length < minCards) {
          for (var j = 0; j < original.length; j++) {
            var clone = original[j].cloneNode(true);
            clone.dataset.pdtClone = '1';
            track.appendChild(clone);
          }
        }
      }
      var currentCards = track.querySelectorAll('.pdt-ticker__card');
      var half = currentCards.length;
      for (var k = 0; k < half; k++) {
        var loopClone = currentCards[k].cloneNode(true);
        loopClone.dataset.pdtClone = '1';
        track.appendChild(loopClone);
      }
      applySizes(cardSize);
    }

    function tryStart() {
      var cs = getCardSize();
      if (cs > 0 && !started) {
        applySizes(cs);
        cloneForSeamless(cs);
        wrapper.classList.add('pdt-ticker--ready');
        started = true;
      }
    }

    tryStart();

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        var cs = getCardSize();
        if (cs > 0 && started) {
          applySizes(cs);
        } else if (cs > 0 && !started) {
          tryStart();
        }
      });
      ro.observe(wrapper);
    }
  }

  function initAll() {
    document.querySelectorAll('.pdt-ticker').forEach(initTicker);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  document.addEventListener('shopify:section:load', function (e) {
    e.target.querySelectorAll('.pdt-ticker').forEach(function (el) {
      delete el.dataset.pdtReady;
      initTicker(el);
    });
  });

  document.addEventListener('shopify:block:select', function (e) {
    var wrapper = e.target.closest('.pdt-ticker');
    if (wrapper) {
      delete wrapper.dataset.pdtReady;
      initTicker(wrapper);
    }
  });
})();

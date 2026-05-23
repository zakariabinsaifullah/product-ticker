(function () {
  function initTicker(wrapper) {
    var handle    = wrapper.dataset.collection;
    var showPrice = wrapper.dataset.showPrice === 'true';
    var track     = wrapper.querySelector('.pdt-ticker__track');

    if (!track) return;

    function moneyFormat(cents) {
      return (cents / 100).toLocaleString(undefined, {
        style: 'currency',
        currency: window.Shopify && window.Shopify.currency ? window.Shopify.currency.active : 'USD'
      });
    }

    function buildCard(url, imgSrc, imgAlt, title, price, comparePrice) {
      var a = document.createElement('a');
      a.href = url;
      a.className = 'pdt-ticker__card';

      if (imgSrc) {
        var imgWrap = document.createElement('div');
        imgWrap.className = 'pdt-ticker__img-wrap';
        imgWrap.setAttribute('aria-hidden', 'true');
        var img = document.createElement('img');
        img.src = imgSrc;
        img.alt = imgAlt;
        img.loading = 'lazy';
        img.decoding = 'async';
        imgWrap.appendChild(img);
        a.appendChild(imgWrap);
      }

      var body = document.createElement('div');
      body.className = 'pdt-ticker__body';

      var nameEl = document.createElement('p');
      nameEl.className = 'pdt-ticker__name';
      nameEl.textContent = title;
      body.appendChild(nameEl);

      if (showPrice && price) {
        var priceEl = document.createElement('p');
        priceEl.className = 'pdt-ticker__price';
        if (comparePrice && comparePrice > price) {
          var s = document.createElement('s');
          s.className = 'pdt-ticker__compare';
          s.textContent = moneyFormat(comparePrice);
          priceEl.appendChild(s);
        }
        var span = document.createElement('span');
        span.textContent = moneyFormat(price);
        priceEl.appendChild(span);
        body.appendChild(priceEl);
      }

      a.appendChild(body);
      return a;
    }

    function startTicker(cards) {
      if (!cards.length) return;
      track.innerHTML = '';

      var minCards = 8;
      var base = cards.slice();
      while (base.length < minCards) {
        cards.forEach(function (c) { base.push(c.cloneNode(true)); });
      }

      base.forEach(function (c) { track.appendChild(c); });
      base.forEach(function (c) { track.appendChild(c.cloneNode(true)); });

      wrapper.classList.add('pdt-ticker--ready');
    }

    function showEmpty(msg) {
      track.innerHTML = '<span class="pdt-ticker__empty">' + msg + '</span>';
    }

    function fetchAndStart(url, emptyMsg) {
      fetch(url)
        .then(function (r) {
          if (!r.ok) {
            showEmpty('Could not load products. Make sure the collection is published to Online Store.');
            return null;
          }
          return r.json();
        })
        .then(function (data) {
          if (!data) return;
          var products = data.products || [];
          if (!products.length) { showEmpty(emptyMsg); return; }

          var cards = products.map(function (p) {
            var img    = p.images && p.images[0];
            var imgSrc = img ? img.src.replace(/\?.*$/, '') + '?width=300&height=300&crop=center' : null;
            var price   = p.variants[0] ? parseFloat(p.variants[0].price) * 100 : null;
            var compare = p.variants[0] && p.variants[0].compare_at_price
              ? parseFloat(p.variants[0].compare_at_price) * 100
              : null;
            return buildCard('/products/' + p.handle, imgSrc, p.title, p.title, price, compare);
          });

          startTicker(cards);
        })
        .catch(function () { showEmpty('Could not load products.'); });
    }

    if (handle) {
      fetchAndStart(
        '/collections/' + handle + '/products.json?limit=50',
        'No products in this collection yet.'
      );
    } else if (!handle) {
      showEmpty('Select a collection in the block settings.');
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

  // Re-init when Theme Editor reloads a section (live preview on setting change)
  document.addEventListener('shopify:section:load', initAll);
  document.addEventListener('shopify:block:select', function (e) {
    var wrapper = e.target.closest('.pdt-ticker');
    if (wrapper) initTicker(wrapper);
  });
})();

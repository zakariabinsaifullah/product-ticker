(function () {
  var SEEN_KEY = 'pdt-stories-seen';
  var viewer = null;
  var items = [];
  var index = 0;
  var muted = false;

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a3.5 3.5 0 0 0-2-3.16v6.32A3.5 3.5 0 0 0 16.5 12zm-2 -7.4v2.06A5.5 5.5 0 0 1 14.5 17.3v2.06a7.5 7.5 0 0 0 0-14.76z"/></svg>',
    muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm15.5 3 2.3-2.3-1.2-1.2-2.3 2.3-2.3-2.3-1.2 1.2 2.3 2.3-2.3 2.3 1.2 1.2 2.3-2.3 2.3 2.3 1.2-1.2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18.3 5.7-1.4-1.4-4.9 4.9-4.9-4.9-1.4 1.4 4.9 4.9-4.9 4.9 1.4 1.4 4.9-4.9 4.9 4.9 1.4-1.4-4.9-4.9z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5 13.6 3l-9 9 9 9 1.4-1.5-7.5-7.5z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4.5 1.4-1.5 9 9-9 9L9 19.5l7.5-7.5z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6.2 6h14.3l-2.3 8.2a2 2 0 0 1-1.9 1.4H8.6a2 2 0 0 1-1.9-1.4L4.2 4H1.5V2h4.2z"/></svg>',
  };

  function readSeen() {
    try {
      return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    } catch (error) {
      return [];
    }
  }

  function markSeen(url) {
    try {
      var seen = readSeen();
      if (seen.indexOf(url) === -1) {
        seen.push(url);
        localStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-100)));
      }
    } catch (error) {
      /* private mode — the ring just stays unread */
    }
  }

  function paintSeenRings(root) {
    var seen = readSeen();
    (root || document).querySelectorAll('[data-pdt-story]').forEach(function (button) {
      if (seen.indexOf(button.dataset.video) !== -1) {
        button.dataset.pdtSeen = '1';
      }
    });
  }

  function q(name) {
    return viewer.querySelector('[data-' + name + ']');
  }

  function buildViewer() {
    var element = document.createElement('div');
    element.className = 'pdt-sv';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-modal', 'true');
    element.setAttribute('aria-label', 'Product stories');
    element.innerHTML =
      '<button type="button" class="pdt-sv__arrow pdt-sv__arrow--prev" data-prev aria-label="Previous story">' + ICON.prev + '</button>' +
      '<div class="pdt-sv__stage">' +
        '<video class="pdt-sv__video" data-video playsinline webkit-playsinline preload="auto"></video>' +
        '<div class="pdt-sv__bars" data-bars></div>' +
        '<div class="pdt-sv__controls">' +
          '<button type="button" class="pdt-sv__ctl" data-playpause aria-label="Pause">' + ICON.pause + '</button>' +
          '<button type="button" class="pdt-sv__ctl" data-mute aria-label="Mute">' + ICON.sound + '</button>' +
          '<button type="button" class="pdt-sv__ctl" data-close aria-label="Close stories">' + ICON.close + '</button>' +
        '</div>' +
        '<button type="button" class="pdt-sv__tap pdt-sv__tap--prev" data-tap-prev aria-hidden="true" tabindex="-1"></button>' +
        '<button type="button" class="pdt-sv__tap pdt-sv__tap--next" data-tap-next aria-hidden="true" tabindex="-1"></button>' +
        '<div class="pdt-sv__footer">' +
          '<a class="pdt-sv__product" data-product href="#">' +
            '<img class="pdt-sv__thumb" data-product-image alt="" />' +
            '<span class="pdt-sv__meta">' +
              '<span class="pdt-sv__title" data-product-title></span>' +
              '<span class="pdt-sv__price" data-product-price></span>' +
            '</span>' +
          '</a>' +
          '<button type="button" class="pdt-sv__cart" data-cart>' + ICON.cart + '<span data-cart-label>Add to Cart</span></button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="pdt-sv__arrow pdt-sv__arrow--next" data-next aria-label="Next story">' + ICON.next + '</button>';

    document.body.appendChild(element);
    viewer = element;

    q('close').addEventListener('click', close);
    q('prev').addEventListener('click', function () { step(-1); });
    q('next').addEventListener('click', function () { step(1); });
    q('tap-prev').addEventListener('click', function () { step(-1); });
    q('tap-next').addEventListener('click', function () { step(1); });
    q('playpause').addEventListener('click', togglePlay);
    q('mute').addEventListener('click', toggleMute);
    q('cart').addEventListener('click', addToCart);

    element.addEventListener('click', function (event) {
      if (event.target === element) close();
    });

    var video = q('video');
    video.addEventListener('ended', function () { step(1); });
    video.addEventListener('timeupdate', paintProgress);
    video.addEventListener('play', syncPlayButton);
    video.addEventListener('pause', syncPlayButton);

    return element;
  }

  function syncPlayButton() {
    var video = q('video');
    var button = q('playpause');
    button.innerHTML = video.paused ? ICON.play : ICON.pause;
    button.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
  }

  function togglePlay() {
    var video = q('video');
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  }

  function toggleMute() {
    var video = q('video');
    muted = !video.muted;
    video.muted = muted;
    var button = q('mute');
    button.innerHTML = muted ? ICON.muted : ICON.sound;
    button.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
  }

  function paintProgress() {
    var video = q('video');
    var bar = viewer.querySelectorAll('.pdt-sv__bar')[index];
    if (!bar || !video.duration) return;
    bar.querySelector('span').style.width =
      Math.min(100, (video.currentTime / video.duration) * 100) + '%';
  }

  function renderBars() {
    var bars = q('bars');
    bars.innerHTML = '';

    items.forEach(function (_item, position) {
      var bar = document.createElement('div');
      bar.className = 'pdt-sv__bar';
      if (position < index) bar.dataset.state = 'done';
      bar.appendChild(document.createElement('span'));
      bars.appendChild(bar);
    });
  }

  function setCartLabel(text, state) {
    q('cart-label').textContent = text;
    q('cart').dataset.state = state || '';
  }

  function addToCart() {
    var item = items[index];
    if (!item || !item.dataset.variant) return;

    var button = q('cart');
    if (button.disabled) return;

    button.disabled = true;
    setCartLabel('Adding…');

    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: Number(item.dataset.variant), quantity: 1 }] }),
    })
      .then(function (response) {
        if (!response.ok) throw new Error('add-to-cart failed');
        return response.json();
      })
      .then(function () {
        setCartLabel('Added to cart', 'done');
        // Let the theme refresh its cart drawer / bubble.
        document.documentElement.dispatchEvent(
          new CustomEvent('cart:refresh', { bubbles: true }),
        );
      })
      .catch(function () {
        setCartLabel('Could not add', 'error');
      })
      .then(function () {
        setTimeout(function () {
          button.disabled = false;
          setCartLabel('Add to Cart');
        }, 1800);
      });
  }

  function show() {
    var item = items[index];
    if (!item) return close();

    renderBars();

    var video = q('video');
    video.src = item.dataset.video;
    video.currentTime = 0;

    // Stories are worth watching with sound, so try unmuted first unless the
    // shopper already chose mute. Browsers reject unmuted autoplay without a
    // gesture, so fall back to muted rather than leaving a frozen frame.
    video.muted = muted;
    var attempt = video.play();
    if (attempt && attempt.catch) {
      attempt.catch(function () {
        video.muted = true;
        muted = true;
        q('mute').innerHTML = ICON.muted;
        var retry = video.play();
        if (retry && retry.catch) retry.catch(function () {});
      });
    }
    syncPlayButton();

    q('product').href = item.dataset.url;
    q('product-title').textContent = item.dataset.title || '';
    q('product-price').textContent = item.dataset.price || '';

    var image = q('product-image');
    if (item.dataset.image) {
      image.src = item.dataset.image;
      image.style.display = '';
    } else {
      image.removeAttribute('src');
      image.style.display = 'none';
    }

    var cart = q('cart');
    var sellable = item.dataset.available === '1' && item.dataset.variant;
    cart.disabled = !sellable;
    setCartLabel(sellable ? 'Add to Cart' : 'Sold out');

    q('prev').disabled = index === 0;
    q('next').disabled = index === items.length - 1;

    markSeen(item.dataset.video);
    item.dataset.pdtSeen = '1';
  }

  function step(delta) {
    var next = index + delta;
    if (next < 0) return;
    if (next >= items.length) return close();
    index = next;
    show();
  }

  function open(rail, startIndex) {
    items = Array.prototype.slice.call(rail.querySelectorAll('[data-pdt-story]'));
    if (!items.length) return;

    index = startIndex;
    if (!viewer) buildViewer();
    viewer.dataset.open = '1';
    document.body.classList.add('pdt-story-open');
    show();
    q('close').focus();
  }

  function close() {
    if (!viewer) return;
    var video = q('video');
    video.pause();
    video.removeAttribute('src');
    video.load();
    viewer.dataset.open = '0';
    document.body.classList.remove('pdt-story-open');
  }

  function bind(root) {
    (root || document).querySelectorAll('.pdt-stories').forEach(function (rail) {
      if (rail.dataset.pdtReady === '1') return;
      rail.dataset.pdtReady = '1';

      rail.querySelectorAll('[data-pdt-story]').forEach(function (button, position) {
        button.addEventListener('click', function () { open(rail, position); });
      });
    });

    paintSeenRings(root);
  }

  document.addEventListener('keydown', function (event) {
    if (!viewer || viewer.dataset.open !== '1') return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === ' ') { event.preventDefault(); togglePlay(); }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bind(document); });
  } else {
    bind(document);
  }

  document.addEventListener('shopify:section:load', function (event) { bind(event.target); });
  document.addEventListener('shopify:block:select', function (event) { bind(event.target); });
})();

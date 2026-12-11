(function () {
  var root = document.documentElement;

  // Dark / light toggle
  var toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var current = root.dataset.theme ||
        (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = current === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  // Collapse long news list
  document.querySelectorAll('.more').forEach(function (btn) {
    var list = document.querySelector(btn.dataset.target);
    if (!list) return;
    list.classList.add('is-collapsed');
    btn.addEventListener('click', function () {
      var collapsed = list.classList.toggle('is-collapsed');
      btn.textContent = collapsed ? 'Show all news' : 'Show less';
    });
  });

  // Hover zoom: publication figures open on the left (~3.5x),
  // mentoring photos open in the centre of the screen (~1.8x)
  if (matchMedia('(hover: hover) and (min-width: 681px)').matches) {
    var zoom = document.createElement('div');
    zoom.className = 'zoom';
    zoom.setAttribute('aria-hidden', 'true');
    document.body.appendChild(zoom);

    var attachZoom = function (selector, scale, centred) {
      document.querySelectorAll(selector).forEach(function (media) {
        var src = media.querySelector('img, video');
        if (!src) return;
        media.addEventListener('mouseenter', function () {
          var copy = src.cloneNode(true);
          if (copy.tagName === 'VIDEO') { copy.muted = true; copy.play && copy.play(); }
          zoom.innerHTML = '';
          zoom.appendChild(copy);
          var margin = 24, pad = 22;
          var nw = src.naturalWidth || src.videoWidth || 4;
          var nh = src.naturalHeight || src.videoHeight || 3;
          var ratio = nw / nh;
          var availW = window.innerWidth - 2 * margin - pad;
          var availH = window.innerHeight - 2 * margin - pad;
          var factor = parseFloat(media.dataset.zoom) || scale;
          var w = Math.min(availW, availH * ratio, media.getBoundingClientRect().width * factor);
          copy.style.width = Math.round(w) + 'px';
          copy.style.height = Math.round(w / ratio) + 'px';
          zoom.classList.toggle('is-centred', centred);
          zoom.style.left = centred ? '' : margin + 'px';
          zoom.classList.add('is-open');
        });
        media.addEventListener('mouseleave', function () {
          zoom.classList.remove('is-open');
        });
      });
    };
    attachZoom('.pub-media', 3.5, false);
    attachZoom('.group-photo a', 1.8, true);
    window.addEventListener('scroll', function () { zoom.classList.remove('is-open'); }, { passive: true });
  }

  // Highlight current section in the nav
  var links = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-current'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('is-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
})();

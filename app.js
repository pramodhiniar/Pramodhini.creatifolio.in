/* Pramodhini portfolio: one-page shell.
   Pages were designed as fixed artboards (desktop 1440×900, phone 393×852).
   This shell keeps ONE audio element alive and swaps pages in place,
   so the song never restarts between home, projects and About. */
(function () {
  'use strict';

  var ROUTES = { '/': 'PortfolioHome', '/brief': 'Brief', '/heed': 'Heed', '/freshmenu': 'Freshmenu', '/midpoint': 'Midpoint' };
  var SLUG = { PortfolioHome: '/', Brief: '/brief', Heed: '/heed', Freshmenu: '/freshmenu', Midpoint: '/midpoint' };
  var TITLES = {
    PortfolioHome: 'Pramodhini · AI-native product designer',
    Brief: 'Brief · Pramodhini', Heed: 'Heed · Pramodhini',
    Freshmenu: 'FreshMenu · Pramodhini', Midpoint: 'Midpoint · Pramodhini'
  };

  var app = document.getElementById('app');

  /* full-bleed background: on the home screen the paper texture covers the whole window,
     so wide or tall screens don't show bands at the sides */
  var bgCss = document.createElement('style');
  bgCss.textContent =
    'html{background:#5E6F3D}html body{background:transparent}' +
    '#bg{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;z-index:-1;pointer-events:none;' +
    'background:#5E6F3D url(/assets/sky_base.webp) center/cover no-repeat}' +
    'body[data-kind=fixed] img.base[src*="sky_base"]{display:none!important}' +
    'body[data-mobile="1"] .np{display:none!important}' +
    'body[data-mobile="0"] .devnote{left:auto!important;top:auto!important;right:40px!important;bottom:150px!important;width:auto!important;white-space:nowrap}' +
    'body[data-mobile="1"] .devnote{left:0!important;right:0!important;top:724px!important;width:max-content!important;margin:0 auto;font-size:16px;white-space:nowrap}' +
    'body[data-mobile="1"] .root:has(.devnote.go) .hint{animation:hintswap 3s ease forwards}' +
    '@keyframes hintswap{0%,15%{opacity:1}25%,80%{opacity:0}100%{opacity:1}}' +
    '.hicard .email,body[data-mobile="1"] .email{white-space:nowrap!important;word-break:normal!important}' +
    'body[data-mobile="1"] .email{font-size:18px!important}' +
    'body[data-kind=fixed] .root{background:transparent!important}' +
    'body[data-kind=fixed] .skybg,body[data-kind=fixed] .scene>.skybg{display:none!important}' +
    'body[data-kind=fixed] .panel{box-shadow:none!important}' +
    '#v-about:checked~.root .about,#v-projects:checked~.root .projects,#v-gallery:checked~.root .gallery{box-shadow:-20px 0 60px rgba(15,45,77,.18)!important}';
  document.head.appendChild(bgCss);
  var bgEl = document.createElement('div'); bgEl.id = 'bg'; bgEl.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(bgEl, document.body.firstChild);
  var cache = {};
  var current = null;          // { route, zoom, file, mobile, root, w, h, kind }
  var pageNodes = [];          // head nodes owned by the current page

  /* ---------- helpers ---------- */
  // Phone layout only on actual phones (touch + small screen), or a really narrow window.
  // Laptops always get the desktop layout, however the window is sized.
  function isMobile() {
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var shortSide = Math.min(screen.width || 9999, screen.height || 9999);
    return (coarse && shortSide <= 600) || window.innerWidth < 520;
  }
  function fileFor(route, zoom, mobile) {
    var base = ROUTES[route] || 'PortfolioHome';
    if (base !== 'PortfolioHome') base += zoom ? 'Zoom' : 'Short';
    return base + (mobile ? 'Mobile' : '');
  }
  function routeFromFile(href) {
    var m = /([A-Za-z]+?)(Zoom|Short)?(Mobile)?\.dc\.html$/.exec(href);
    if (!m) return null;
    var base = m[1];
    if (base === 'Portfolio' || base === 'PortfolioHome') return { route: '/', zoom: false };
    var r = SLUG[base];
    return r ? { route: r, zoom: m[2] === 'Zoom' } : null;
  }
  function load(file) {
    if (!cache[file]) cache[file] = fetch('/pages/' + file + '.html').then(function (r) {
      if (!r.ok) throw new Error('missing page ' + file);
      return r.text();
    });
    return cache[file];
  }

  /* ---------- tiny template runtime ({{ }} bindings + onClick) ---------- */
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function () {};
  DCLogic.prototype.forceUpdate = function () {};

  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    if (/^['"].*['"]$/.test(path)) return path.slice(1, -1);
    var o = scope, parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (o == null) return undefined; o = o[parts[i]]; }
    return o;
  }
  function interp(s, scope) {
    return s.replace(/\{\{([^}]+)\}\}/g, function (_, p) { var v = get(scope, p); return v == null || typeof v === 'object' ? '' : String(v); });
  }

  function mountTemplate(container, scriptText, props) {
    var binds = [];
    (function walk(node) {
      for (var ch = node.firstChild; ch; ch = ch.nextSibling) {
        if (ch.nodeType === 3) { if (ch.data.indexOf('{{') > -1) binds.push({ t: 'text', node: ch, tpl: ch.data }); continue; }
        if (ch.nodeType !== 1) continue;
        var attrs = Array.prototype.slice.call(ch.attributes);
        for (var i = 0; i < attrs.length; i++) {
          var a = attrs[i];
          if (a.value.indexOf('{{') < 0) continue;
          if (/^on[A-Z]/.test(a.name) || /^on[a-z]+$/.test(a.name)) {
            var key = a.value.replace(/[{}\s]/g, '');
            ch.removeAttribute(a.name);
            binds.push({ t: 'event', node: ch, ev: a.name.slice(2).toLowerCase(), key: key });
          } else binds.push({ t: 'attr', node: ch, name: a.name, tpl: a.value });
        }
        walk(ch);
      }
    })(container);

    var Comp;
    try { Comp = new Function('DCLogic', scriptText + '\n;return Component;')(DCLogic); }
    catch (e) { console.error(e); return; }
    var inst = new Comp(props || {});
    inst.state = inst.state || {};
    var vals = {};
    var update = function () {
      try { vals = inst.renderVals() || {}; } catch (e) { console.error(e); vals = {}; }
      binds.forEach(function (b) {
        if (b.t === 'text') { var v = interp(b.tpl, vals); if (b.node.data !== v) b.node.data = v; }
        else if (b.t === 'attr') { var w = interp(b.tpl, vals); if (b.node.getAttribute(b.name) !== w) b.node.setAttribute(b.name, w); }
      });
    };
    inst.setState = function (s) { inst.state = Object.assign({}, inst.state, typeof s === 'function' ? s(inst.state) : s); update(); };
    inst.forceUpdate = update;
    binds.forEach(function (b) {
      if (b.t !== 'event') return;
      b.node.addEventListener(b.ev, function (e) { var f = vals[b.key]; if (typeof f === 'function') return f(e); });
    });
    update();
    return inst;
  }

  /* ---------- fit the artboard to the screen ---------- */
  function fit() {
    if (!current) return;
    var vw = window.innerWidth, vh = window.innerHeight, root = current.root;
    var s;
    if (current.kind === 'fixed') {
      s = Math.min(vw / current.w, vh / current.h);
      root.style.height = current.h + 'px';
      var left = Math.max(0, (vw - current.w * s) / 2), top = Math.max(0, (vh - current.h * s) / 2);
      app.style.transform = 'translate(' + left + 'px,' + top + 'px) scale(' + s + ')';
    } else {
      s = vw / current.w;
      root.style.height = Math.ceil(vh / s) + 'px';
      app.style.transform = 'scale(' + s + ')';
    }
    app.style.width = current.w + 'px';
  }

  /* ---------- page swap ---------- */
  var token = 0;
  function show(route, zoom, push) {
    var mobile = isMobile();
    var file = fileFor(route, zoom, mobile);
    var my = ++token;
    return load(file).then(function (html) {
      if (my !== token) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var xdc = doc.querySelector('x-dc');
      var sc = doc.querySelector('script[data-dc-script]');
      var props = {};
      try { var dp = JSON.parse(sc.getAttribute('data-props') || '{}'); for (var k in dp) if (k[0] !== '$' && dp[k] && 'default' in dp[k]) props[k] = dp[k].default; } catch (e) {}

      // swap head styles
      pageNodes.forEach(function (n) { n.remove(); });
      pageNodes = [];
      var helmet = xdc.querySelector('helmet');
      if (helmet) {
        Array.prototype.slice.call(helmet.children).forEach(function (n) {
          if (n.tagName === 'LINK') {
            var href = n.getAttribute('href');
            if (document.head.querySelector('link[href="' + CSS.escape(href) + '"]')) return; // fonts: keep once
            document.head.appendChild(document.importNode(n, true));
            return;
          }
          var c = document.importNode(n, true);
          document.head.appendChild(c); pageNodes.push(c);
        });
        helmet.remove();
      }
      // page body
      app.innerHTML = '';
      Array.prototype.slice.call(xdc.childNodes).forEach(function (n) { app.appendChild(document.importNode(n, true)); });
      var root = app.firstElementChild;
      while (root && root.nodeType === 1 && /^(STYLE|LINK|SCRIPT)$/.test(root.tagName)) root = root.nextElementSibling;
      var w = parseFloat(root.style.width) || (mobile ? 393 : 1440);
      var h = parseFloat(root.style.height) || (mobile ? 852 : 900);
      var kind = /auto|scroll/.test(root.style.overflowY) ? 'scroll' : 'fixed';
      current = { route: route, zoom: zoom, file: file, mobile: mobile, root: root, w: w, h: h, kind: kind };
      document.body.dataset.kind = kind;
      document.body.dataset.mobile = mobile ? '1' : '0';
      fit();
      mountTemplate(app, sc ? sc.textContent : 'class Component extends DCLogic{renderVals(){return {}}}', props);

      var base = ROUTES[route] || 'PortfolioHome';
      document.title = TITLES[base] || TITLES.PortfolioHome;
      if (push === 'push') history.pushState({ route: route, zoom: zoom }, '', route);
      else if (push === 'replace') history.replaceState({ route: route, zoom: zoom }, '', route);
      if (root.scrollTo) root.scrollTo(0, 0);
      window.scrollTo(0, 0);

      // warm the cache for pages linked from here
      setTimeout(function () {
        app.querySelectorAll('a[href$=".dc.html"]').forEach(function (a) {
          var r = routeFromFile(a.getAttribute('href')); if (r) load(fileFor(r.route, r.zoom, mobile)).catch(function () {});
        });
      }, 800);
    }).catch(function (e) { console.error(e); });
  }

  /* links inside pages point at the old canvas file names; route them here */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var r = routeFromFile(href);
    if (!r) return;
    e.preventDefault();
    show(r.route, r.zoom, 'push');
  });

  window.addEventListener('popstate', function (e) {
    var st = e.state || {};
    var route = ROUTES[location.pathname.replace(/\/+$/, '') || '/'] ? (location.pathname.replace(/\/+$/, '') || '/') : '/';
    show(route, false, null);
  });

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (!current) return;
      if (isMobile() !== current.mobile) show(current.route, false, null);
      else fit();
    }, 120);
  });

  /* first load */
  var path = location.pathname.replace(/\/+$/, '') || '/';
  if (!ROUTES[path]) path = '/';
  show(path, path !== '/', 'replace');

  /* song volume: fixed at 45%, whatever a page asks for */
  var VOLUME = 0.45;
  var bgm = document.querySelector('audio.bgm');
  if (bgm) {
    try {
      var vd = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
      vd.set.call(bgm, VOLUME);
      Object.defineProperty(bgm, 'volume', { configurable: true, get: function () { return vd.get.call(bgm); }, set: function () { vd.set.call(bgm, VOLUME); } });
    } catch (e) {}
  }
  /* song stops when the visitor leaves (other tab, other app, locked phone, closed page)
     and picks up again when they come back, if it was playing */
  if (bgm) {
    var pauseRaw = HTMLMediaElement.prototype.pause, wasPlaying = false;
    var leave = function () { if (!bgm.paused) { wasPlaying = true; pauseRaw.call(bgm); } };
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) leave();
      else if (wasPlaying) { wasPlaying = false; var p = bgm.play(); if (p && p.catch) p.catch(function () {}); }
    });
    window.addEventListener('pagehide', leave);
    window.addEventListener('blur', function () { if (document.hidden) leave(); });
  }
  /* keep the song position if someone reloads */
  if (bgm) {
    var t = 0; try { t = parseFloat(sessionStorage.getItem('bgmTime') || '0'); } catch (e) {}
    if (t > 0) bgm.addEventListener('loadedmetadata', function () { try { bgm.currentTime = t; } catch (e) {} }, { once: true });
  }
})();

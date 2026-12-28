/* Pramodhini portfolio: one-page shell.
   Pages were designed as fixed artboards (desktop 1440×900, phone 393×852).
   This shell keeps ONE audio element alive and swaps pages in place,
   so the song never restarts between home, projects and About. */
(function () {
  'use strict';

  var ROUTES = { '/': 'PortfolioHome', '/brief': 'Brief', '/heed': 'Heed', '/freshmenu': 'Freshmenu', '/midpoint': 'Midpoint', '/about': 'About' };
  var SLUG = { PortfolioHome: '/', Brief: '/brief', Heed: '/heed', Freshmenu: '/freshmenu', Midpoint: '/midpoint', About: '/about' };
  var TITLES = {
    PortfolioHome: 'Pramodhini · AI-native product designer',
    Brief: 'Brief · Pramodhini', Heed: 'Heed · Pramodhini',
    Freshmenu: 'FreshMenu · Pramodhini', Midpoint: 'Midpoint · Pramodhini', About: 'About me · Pramodhini'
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
    '#cue{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:50;display:flex;align-items:center;gap:10px;' +
    'padding:11px 18px 11px 20px;border:0;border-radius:999px;background:#FFF8EE;color:#14243A;cursor:pointer;' +
    'font:600 12px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;' +
    'box-shadow:0 10px 28px rgba(15,45,77,.25);opacity:0;transform:translate(-50%,12px);pointer-events:none;transition:opacity .4s ease,transform .4s ease}' +
    '#cue span{white-space:nowrap}' +
    'body[data-mobile="1"] #cue{bottom:calc(12px + env(safe-area-inset-bottom,0px));padding:9px 14px;font-size:11px}' +
    'body[data-mobile="1"] #cue span.long{display:none}body[data-mobile="0"] #cue span.short{display:none}' +
    '#cue.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
    '#cue svg{animation:cuebob 1.4s ease-in-out infinite}' +
    '@keyframes cuebob{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}' +
    '@media (prefers-reduced-motion:reduce){#cue svg{animation:none}}' +
    '#v-about:checked~.root .about,#v-projects:checked~.root .projects,#v-gallery:checked~.root .gallery{box-shadow:-20px 0 60px rgba(15,45,77,.18)!important}';
  document.head.appendChild(bgCss);
  app.style.opacity = '0';
  app.style.transition = 'opacity .45s ease';
  var revealed = false;
  var reveal = function () { if (revealed) return; revealed = true; app.style.opacity = '1'; };
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(reveal); else reveal(); } catch (e) { reveal(); }
  setTimeout(reveal, 2500);
  var bgEl = document.createElement('div'); bgEl.id = 'bg'; bgEl.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(bgEl, document.body.firstChild);
  /* scroll cue: project pages are long, so tell people there's more below */
  var cue = document.createElement('button');
  cue.id = 'cue'; cue.type = 'button';
  cue.innerHTML = '<span class="long">Scroll to see the project</span><span class="short">Scroll</span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v9M2.5 7 7 11.5 11.5 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cue);
  var cueTimer = null, cueRoot = null;
  function hideCue() { clearTimeout(cueTimer); cue.classList.remove('on'); }
  function armCue(root, zoom) {
    hideCue();
    if (cueRoot) cueRoot.removeEventListener('scroll', onCueScroll);
    cueRoot = null;
    if (current.kind !== 'scroll') return; cue.querySelector('.long').textContent = /About/.test(current.file || '') ? 'Scroll to see more' : 'Scroll to see the project';
    cueRoot = root;
    root.addEventListener('scroll', onCueScroll, { passive: true });
    cueTimer = setTimeout(function () { if (root.scrollTop < 40) cue.classList.add('on'); }, zoom ? 1700 : 700);
  }
  function onCueScroll() { if (!cueRoot) return; if (cueRoot.scrollTop > 40) hideCue(); else if (!cue.classList.contains('on')) { clearTimeout(cueTimer); cueTimer = setTimeout(function () { if (cueRoot && cueRoot.scrollTop <= 40) cue.classList.add('on'); }, 250); } }
  cue.addEventListener('click', function () {
    if (!cueRoot) return;
    var by = Math.round(cueRoot.clientHeight * 0.85);
    try { cueRoot.scrollBy({ top: by, behavior: 'smooth' }); } catch (e) { cueRoot.scrollTop += by; }
    hideCue();
  });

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
    if (base === 'About') base += 'Zoom'; else if (base !== 'PortfolioHome') base += zoom ? 'Zoom' : 'Short';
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


  /* the big name is drawn as outlines of Fraunces, so it is always the right font and
     never gets cut off, even on phones that block or slowly load web fonts */
  var WORDMARK = {
    mobile: { w: 374.0, h: 70.4, base: 67, d: "M51.5 -38.9Q51.5 -33 48.8 -28.6Q46.1 -24.2 41.3 -21.8Q36.5 -19.4 30.3 -19.4Q25.9 -19.4 22.3 -20.4Q18.6 -21.4 15.6 -23.6L15.8 -24.3Q17.8 -23 19.8 -22.1Q21.8 -21.3 23.8 -21Q25.8 -20.7 27.7 -20.7Q32 -20.7 35.3 -22.9Q38.6 -25.2 40.5 -29.4Q42.4 -33.5 42.4 -39.2Q42.4 -45.9 40 -50.7Q37.6 -55.5 33.3 -58.1Q29 -60.6 23.4 -60.6H18.7V-2.7Q18.7 -2.2 19 -1.9Q19.4 -1.6 20.1 -1.4L24.5 -0.8Q24.7 -0.7 24.9 -0.7Q25 -0.6 25 -0.4Q25 -0.2 24.9 -0.1Q24.7 0 24.5 0H3.9Q3.6 0 3.5 -0.1Q3.3 -0.2 3.3 -0.4Q3.3 -0.7 3.9 -0.8L8.1 -1.4Q8.8 -1.6 9.1 -1.9Q9.5 -2.2 9.5 -2.7V-58.8Q9.5 -59.4 9.2 -59.7Q8.8 -60.1 8.1 -60.2L3.8 -60.8Q3.3 -60.9 3.3 -61.2Q3.3 -61.4 3.5 -61.5Q3.6 -61.6 3.9 -61.6H23.5Q31.8 -61.6 38.1 -58.8Q44.4 -55.9 47.9 -50.8Q51.5 -45.7 51.5 -38.9Z M62.8 -21.3Q62.8 -27.2 64.5 -31.3Q66.1 -35.3 68.7 -37.4Q71.3 -39.4 74.2 -39.4Q77.4 -39.4 79.1 -37.5Q80.8 -35.6 80.8 -32.3Q80.8 -29.7 79.7 -28.4Q78.5 -27.1 76.7 -27.1Q75 -27.1 74.1 -28.1Q73.2 -29 73.1 -31L73.1 -32.2Q73.1 -33.8 72.5 -34.5Q71.9 -35.3 70.4 -35.3Q68.7 -35.3 67 -33.7Q65.4 -32.1 64.4 -29Q63.3 -25.8 63.3 -21.1ZM63.3 -38.4 63.3 -23.7V-2.8Q63.3 -2.2 63.6 -1.9Q64 -1.5 64.5 -1.4L68.9 -0.8Q69.2 -0.7 69.3 -0.6Q69.4 -0.6 69.4 -0.4Q69.4 -0.2 69.3 -0.1Q69.1 0 68.9 0H51.5Q51.2 0 51.1 -0.1Q50.9 -0.3 50.9 -0.4Q50.9 -0.5 51.1 -0.7Q51.3 -0.8 51.6 -0.8L54.3 -1.2Q54.9 -1.3 55.1 -1.7Q55.4 -2 55.4 -2.5V-34.7Q55.4 -35 55.3 -35.2Q55.2 -35.4 54.8 -35.4L51.3 -35.4Q51.2 -35.4 51.1 -35.5Q51 -35.6 51 -35.7Q51 -35.9 51.1 -36Q51.2 -36.1 51.5 -36.2L61.7 -38.8Q62.2 -39 62.4 -39Q62.6 -39 62.8 -39Q63 -39 63.2 -38.8Q63.3 -38.7 63.3 -38.4Z M103.1 -4.2V-4.6L102.7 -4.3V-30.6Q102.7 -34.6 101.1 -36.6Q99.6 -38.7 96.4 -38.7Q93 -38.7 91.4 -37.1Q89.8 -35.5 89.8 -33.7V-30.7Q89.8 -28.8 88.6 -27.7Q87.4 -26.5 85.5 -26.5Q84.1 -26.5 83.1 -27.4Q82.2 -28.3 82.2 -30.1Q82.2 -32.4 83.9 -34.5Q85.7 -36.7 89.1 -38.1Q92.5 -39.4 97.4 -39.4Q104.1 -39.4 107.4 -36.5Q110.7 -33.6 110.7 -28.3V-4.9Q110.7 -3.2 111.3 -2.4Q111.9 -1.6 112.7 -1.6Q113.6 -1.6 114.2 -2.1Q114.8 -2.6 114.9 -3.6Q115 -3.7 115.1 -3.8Q115.1 -3.8 115.2 -3.8Q115.4 -3.8 115.4 -3.8Q115.5 -3.7 115.5 -3.5Q115.5 -2.7 114.8 -1.7Q114.2 -0.7 112.8 0Q111.4 0.8 109.1 0.8Q106.1 0.8 104.6 -0.6Q103.1 -1.9 103.1 -4.2ZM80.1 -8.5Q80.1 -13.1 83.9 -16Q87.8 -18.9 95.5 -18.9Q98.6 -18.9 100.7 -18.3Q102.7 -17.7 104.5 -16.9L104.2 -16.4Q102.5 -17.2 100.6 -17.7Q98.7 -18.1 96.4 -18.1Q92.4 -18.1 90.3 -15.9Q88.2 -13.6 88.2 -9.7Q88.2 -5.9 90.2 -3.8Q92.1 -1.7 95.3 -1.7Q97.6 -1.7 99.8 -2.7Q102 -3.7 103.5 -5.6L104 -5.2Q102 -2.3 98.5 -0.7Q95.1 0.8 91.2 0.8Q86.2 0.8 83.2 -1.8Q80.1 -4.4 80.1 -8.5Z M126.9 -38.5V-2.6Q126.9 -2 127.2 -1.7Q127.5 -1.3 128 -1.2L130.7 -0.8Q131.2 -0.7 131.2 -0.4Q131.2 0 130.7 0H115Q114.7 0 114.6 -0.1Q114.5 -0.2 114.5 -0.4Q114.5 -0.5 114.6 -0.6Q114.8 -0.7 115 -0.8L117.8 -1.2Q118.4 -1.3 118.7 -1.7Q118.9 -2 118.9 -2.5V-34.5Q118.9 -34.8 118.8 -35Q118.7 -35.2 118.4 -35.2L114.9 -35.2Q114.7 -35.3 114.6 -35.4Q114.5 -35.5 114.5 -35.6Q114.5 -35.8 114.6 -35.9Q114.7 -36 115 -36.1L125.3 -39Q125.7 -39.1 125.9 -39.2Q126.1 -39.2 126.3 -39.2Q126.6 -39.2 126.8 -39Q126.9 -38.8 126.9 -38.5ZM126.1 -30.4 125.6 -30.8 127.2 -32.2Q131.6 -36.3 135 -37.9Q138.4 -39.4 141.5 -39.4Q146 -39.4 148.9 -36.6Q151.8 -33.7 151.8 -27.9V-2.7Q151.8 -2 152.2 -1.6Q152.6 -1.2 153.3 -1.1L155.3 -0.8Q155.8 -0.7 155.8 -0.4Q155.8 0 155.2 0H139.9Q139.4 0 139.4 -0.4Q139.4 -0.7 140 -0.8L142.6 -1.2Q143.4 -1.3 143.7 -1.9Q144 -2.4 144 -3.1V-27Q144 -31.4 141.9 -33.6Q139.8 -35.7 136.4 -35.7Q134.2 -35.7 132.1 -34.8Q129.9 -33.9 127.6 -31.7ZM150.8 -30.4 150.3 -30.8 151.7 -32.3Q155.4 -36.2 158.4 -37.8Q161.3 -39.4 164.5 -39.4Q168.7 -39.4 171.3 -36.6Q173.8 -33.7 174.6 -27.9L178 -2.8Q178.1 -2.1 178.4 -1.6Q178.8 -1.2 179.5 -1.1L181.5 -0.7Q181.7 -0.7 181.9 -0.6Q182 -0.5 182 -0.4Q182 -0.2 181.8 -0.1Q181.7 0 181.5 0H165.8Q165.3 0 165.3 -0.4Q165.3 -0.7 165.8 -0.8L168.4 -1.2Q169.3 -1.3 169.6 -1.9Q169.9 -2.4 169.8 -3.2L166.8 -27Q166.2 -31.4 164.5 -33.6Q162.8 -35.7 159.8 -35.7Q157.9 -35.7 156.1 -34.8Q154.2 -33.8 152.1 -31.8Z M199.8 -39.4Q205.4 -39.4 209.8 -36.8Q214.2 -34.2 216.7 -29.7Q219.2 -25.1 219.2 -19.1Q219.2 -13.2 216.7 -8.7Q214.1 -4.2 209.6 -1.6Q205.2 0.9 199.4 0.9Q193.7 0.9 189.4 -1.6Q185 -4.2 182.5 -8.7Q180.1 -13.2 180.1 -19.1Q180.1 -25.1 182.6 -29.6Q185.1 -34.2 189.5 -36.8Q194 -39.4 199.8 -39.4ZM201.9 -0.1Q205.2 -0.4 207.4 -2.8Q209.7 -5.3 210.6 -9.7Q211.5 -14.1 210.8 -20.4Q210.1 -26.7 208.3 -30.8Q206.5 -34.9 203.7 -36.8Q200.9 -38.8 197.4 -38.4Q193.9 -38.1 191.7 -35.6Q189.5 -33.1 188.7 -28.7Q187.9 -24.3 188.5 -18.1Q189.2 -12 191.1 -7.9Q193 -3.7 195.8 -1.8Q198.5 0.2 201.9 -0.1Z M248.4 -5.6 248.4 -5.8V-60.2Q248.4 -60.5 248.2 -60.6Q248.1 -60.8 247.8 -60.8L244.4 -60.8Q244.2 -60.8 244.1 -60.9Q244 -61 244 -61.2Q244 -61.4 244.1 -61.5Q244.2 -61.6 244.4 -61.6L254.7 -64.5Q255.1 -64.7 255.3 -64.7Q255.5 -64.8 255.7 -64.8Q256 -64.8 256.2 -64.6Q256.3 -64.4 256.3 -64.1V-2.6Q256.3 -2 256.6 -1.7Q256.9 -1.3 257.4 -1.2L260.1 -0.8Q260.4 -0.8 260.6 -0.7Q260.7 -0.5 260.7 -0.4Q260.7 -0.2 260.5 -0.1Q260.4 0 260.2 0H249.9Q249.2 0 248.8 -0.4Q248.4 -0.8 248.4 -1.7ZM219.7 -18.3Q219.7 -24.8 222.2 -29.6Q224.7 -34.3 228.9 -36.9Q233 -39.4 237.9 -39.4Q242.5 -39.4 245.6 -37.4Q248.8 -35.5 250.7 -32.2L249.9 -31.7Q248.3 -34.6 245.7 -36.3Q243 -38 239.5 -38Q236.3 -38 233.6 -36Q231 -34 229.4 -29.8Q227.8 -25.6 227.8 -19.1Q227.8 -13.2 229.2 -9.2Q230.6 -5.3 233.1 -3.3Q235.5 -1.3 238.7 -1.3Q241.2 -1.3 243.9 -2.7Q246.6 -4.1 249.1 -7.2L249.6 -6.6Q246.1 -2.5 242.9 -0.8Q239.7 0.9 235.9 0.9Q231.3 0.9 227.6 -1.5Q224 -3.8 221.9 -8.1Q219.7 -12.4 219.7 -18.3Z M274.2 -64.1V-2.6Q274.2 -2 274.4 -1.7Q274.7 -1.3 275.3 -1.2L278 -0.8Q278.5 -0.7 278.5 -0.4Q278.5 0 278 0H262.2Q262 0 261.9 -0.1Q261.8 -0.2 261.8 -0.4Q261.8 -0.5 261.9 -0.7Q262.1 -0.8 262.4 -0.8L265.1 -1.2Q265.7 -1.3 266 -1.7Q266.2 -2 266.2 -2.6V-60.2Q266.2 -60.5 266.1 -60.6Q266 -60.8 265.6 -60.8L262.2 -60.8Q262 -60.8 261.9 -60.9Q261.8 -61 261.8 -61.2Q261.8 -61.4 261.9 -61.5Q262 -61.6 262.3 -61.6L272.5 -64.5Q273 -64.7 273.2 -64.7Q273.4 -64.8 273.6 -64.8Q273.9 -64.8 274 -64.6Q274.2 -64.4 274.2 -64.1ZM273.5 -30.4 273 -30.9 274.5 -32.3Q278.8 -36.1 281.9 -37.8Q284.9 -39.4 287.7 -39.4Q291.9 -39.4 294.3 -36.6Q296.6 -33.9 297.3 -28.3L300.7 -3Q300.8 -2.2 301.1 -1.7Q301.5 -1.2 302.2 -1.1L304.5 -0.8Q304.8 -0.7 304.9 -0.6Q305 -0.5 305 -0.4Q305 -0.2 304.9 -0.1Q304.8 0 304.5 0H288.5Q287.9 0 287.9 -0.4Q287.9 -0.7 288.5 -0.8L291.3 -1.2Q292.1 -1.3 292.4 -1.8Q292.7 -2.3 292.6 -3L289.5 -27.5Q288.9 -31.7 287.4 -33.7Q285.9 -35.7 283 -35.7Q281 -35.7 279.1 -34.7Q277.2 -33.8 275 -31.7Z M315.2 -38.6V-2.6Q315.2 -2 315.5 -1.7Q315.7 -1.3 316.3 -1.2L319 -0.8Q319.3 -0.8 319.4 -0.7Q319.5 -0.5 319.5 -0.4Q319.5 -0.2 319.4 -0.1Q319.3 0 319 0H303.2Q303 0 302.9 -0.1Q302.8 -0.2 302.8 -0.4Q302.8 -0.5 302.9 -0.6Q303 -0.7 303.3 -0.8L306.1 -1.2Q306.7 -1.3 307 -1.7Q307.2 -2 307.2 -2.6V-34.6Q307.2 -34.9 307.1 -35.1Q307 -35.2 306.6 -35.2L303.3 -35.2Q303 -35.3 302.9 -35.4Q302.8 -35.5 302.8 -35.6Q302.8 -35.8 303 -35.9Q303.1 -36 303.3 -36.1L313.6 -39Q314 -39.1 314.2 -39.2Q314.4 -39.2 314.6 -39.2Q314.9 -39.2 315 -39Q315.2 -38.8 315.2 -38.6ZM310.9 -46.4Q308.7 -46.4 307.3 -47.9Q305.9 -49.4 305.9 -51.5Q305.9 -53.7 307.3 -55.2Q308.7 -56.7 310.9 -56.7Q313.2 -56.7 314.6 -55.2Q316 -53.7 316 -51.5Q316 -49.4 314.6 -47.9Q313.1 -46.4 310.9 -46.4Z M331.1 -38.6V-2.6Q331.1 -2 331.4 -1.7Q331.7 -1.3 332.3 -1.2L335 -0.8Q335.5 -0.7 335.5 -0.4Q335.5 0 335 0H319.2Q319 0 318.9 -0.1Q318.7 -0.2 318.7 -0.4Q318.7 -0.5 318.8 -0.6Q319 -0.7 319.2 -0.8L322.1 -1.2Q322.7 -1.3 322.9 -1.7Q323.2 -2 323.2 -2.6V-34.6Q323.2 -34.9 323.1 -35.1Q322.9 -35.2 322.6 -35.2L319.2 -35.2Q319 -35.3 318.9 -35.4Q318.8 -35.5 318.8 -35.6Q318.8 -35.8 318.9 -35.9Q319 -36 319.3 -36.1L329.5 -39Q330 -39.1 330.2 -39.2Q330.4 -39.2 330.6 -39.2Q330.8 -39.2 331 -39Q331.1 -38.8 331.1 -38.6ZM330.4 -30.4 330 -30.9 331.5 -32.3Q335.8 -36.1 338.8 -37.8Q341.9 -39.4 344.7 -39.4Q348.9 -39.4 351.2 -36.6Q353.6 -33.9 354.3 -28.3L357.7 -3Q357.8 -2.2 358.1 -1.7Q358.5 -1.2 359.2 -1.1L361.5 -0.8Q361.8 -0.7 361.9 -0.6Q362 -0.5 362 -0.4Q362 -0.2 361.9 -0.1Q361.8 0 361.5 0H345.5Q344.9 0 344.9 -0.4Q344.9 -0.7 345.5 -0.8L348.3 -1.2Q349.1 -1.3 349.4 -1.8Q349.7 -2.3 349.6 -3L346.5 -27.5Q345.9 -31.7 344.4 -33.7Q342.9 -35.7 339.9 -35.7Q338 -35.7 336.1 -34.7Q334.2 -33.8 331.9 -31.7Z M372.3 -38.6V-2.6Q372.3 -2 372.5 -1.7Q372.8 -1.3 373.4 -1.2L376.1 -0.8Q376.4 -0.8 376.5 -0.7Q376.6 -0.5 376.6 -0.4Q376.6 -0.2 376.5 -0.1Q376.4 0 376.1 0H360.3Q360.1 0 360 -0.1Q359.9 -0.2 359.9 -0.4Q359.9 -0.5 360 -0.6Q360.1 -0.7 360.3 -0.8L363.2 -1.2Q363.8 -1.3 364 -1.7Q364.3 -2 364.3 -2.6V-34.6Q364.3 -34.9 364.2 -35.1Q364 -35.2 363.7 -35.2L360.3 -35.2Q360.1 -35.3 360 -35.4Q359.9 -35.5 359.9 -35.6Q359.9 -35.8 360 -35.9Q360.1 -36 360.4 -36.1L370.6 -39Q371.1 -39.1 371.3 -39.2Q371.5 -39.2 371.7 -39.2Q372 -39.2 372.1 -39Q372.3 -38.8 372.3 -38.6ZM368 -46.4Q365.8 -46.4 364.4 -47.9Q363 -49.4 363 -51.5Q363 -53.7 364.4 -55.2Q365.8 -56.7 368 -56.7Q370.2 -56.7 371.6 -55.2Q373.1 -53.7 373.1 -51.5Q373.1 -49.4 371.6 -47.9Q370.2 -46.4 368 -46.4Z" },
    desktop: { w: 1385.6, h: 267.2, base: 254, d: "M193.5 -147.6Q193.5 -124.9 183.3 -108.1Q173.2 -91.3 155.3 -82.1Q137.3 -72.8 113.8 -72.8Q97.4 -72.8 83.6 -76.7Q69.9 -80.6 58.3 -89L58.9 -90.8Q66.6 -85.5 74.3 -82.4Q82 -79.3 89.5 -78Q97 -76.8 103.8 -76.8Q120.3 -76.8 132.8 -85.6Q145.4 -94.4 152.5 -110.6Q159.7 -126.7 159.7 -148.4Q159.7 -174.6 150.4 -193.1Q141.2 -211.6 125 -221.4Q108.7 -231.2 87.6 -231.2H69.5V-8.7Q69.5 -6.9 70.7 -5.9Q72 -4.9 74.7 -4.4L91.2 -1.9Q91.9 -1.8 92.2 -1.6Q92.6 -1.4 92.6 -0.9Q92.6 -0.5 92.3 -0.3Q92 0 91.2 0H13.5Q12.8 0 12.4 -0.3Q12 -0.5 12 -1Q12 -1.7 13.5 -2L30 -4.4Q32.7 -4.9 33.9 -6Q35.1 -7 35.1 -8.6V-224.7Q35.1 -226.6 33.9 -227.8Q32.8 -229 30.4 -229.4L13.2 -231.9Q12 -232 12 -232.8Q12 -233.3 12.3 -233.6Q12.7 -233.8 13.4 -233.8H87.6Q119 -233.8 142.9 -223.1Q166.7 -212.4 180.1 -193Q193.5 -173.5 193.5 -147.6Z M234.6 -80Q234.6 -102.6 240.9 -117.8Q247.1 -133 256.9 -140.7Q266.6 -148.4 277.1 -148.4Q288.9 -148.4 295.3 -141.2Q301.8 -134.1 301.8 -121.8Q301.8 -112.2 297.3 -107.4Q292.9 -102.6 286.2 -102.6Q280 -102.6 276.7 -106.2Q273.4 -109.8 273.1 -117L273 -121.8Q272.9 -127.7 270.6 -130.5Q268.2 -133.3 262.6 -133.3Q256.2 -133.3 250.2 -127.3Q244.2 -121.2 240.2 -109.2Q236.3 -97.2 236.3 -79.3ZM236.3 -145.1V-87.6V-9.2Q236.3 -7.4 237.4 -6.1Q238.4 -4.8 240.4 -4.4L257 -2.1Q257.9 -1.9 258.2 -1.7Q258.5 -1.4 258.5 -0.9Q258.5 -0.6 258.1 -0.3Q257.8 0 257.1 0H191.6Q191 0 190.6 -0.4Q190.1 -0.7 190.1 -1Q190.1 -1.4 190.7 -1.8Q191.2 -2.1 192.2 -2.3L202.7 -3.7Q204.8 -4.1 205.8 -5.3Q206.7 -6.4 206.7 -7.9V-132.2Q206.7 -133.1 206.3 -133.7Q205.9 -134.3 204.8 -134.3H191.5Q191.1 -134.3 190.8 -134.7Q190.4 -135 190.4 -135.3Q190.4 -135.8 190.8 -136.1Q191.1 -136.4 191.8 -136.5L232 -146.5Q233.1 -146.8 233.7 -146.9Q234.3 -147 234.8 -147Q235.6 -147 236 -146.4Q236.3 -145.8 236.3 -145.1Z M383.8 -15.4V-16.6L382.5 -15.4V-115.9Q382.5 -130.8 376.6 -138.7Q370.7 -146.6 359 -146.6Q346.1 -146.6 340 -140.4Q334 -134.3 334 -127.5V-116Q334 -109.2 329.4 -104.8Q324.9 -100.4 317.9 -100.4Q312.7 -100.4 309.3 -103.8Q305.9 -107.1 305.9 -113.8Q305.9 -122.3 312.3 -130.3Q318.8 -138.3 331.4 -143.4Q344.1 -148.6 362.4 -148.6Q387.5 -148.6 399.9 -137.5Q412.2 -126.5 412.2 -106.7V-18Q412.2 -11.2 414.4 -8.3Q416.6 -5.3 419.9 -5.3Q423 -5.3 425.4 -7.2Q427.8 -9 428.3 -12.8Q428.3 -13.3 428.6 -13.5Q428.8 -13.7 429.1 -13.7Q429.5 -13.7 429.6 -13.5Q429.8 -13.3 429.8 -12.8Q429.8 -10 427.4 -6.4Q425 -2.7 419.8 0.1Q414.6 2.8 406.1 2.8Q394.8 2.8 389.3 -2.2Q383.8 -7.1 383.8 -15.4ZM297.9 -32Q297.9 -49.1 312.1 -60Q326.3 -70.9 355.4 -70.9Q367.2 -70.9 374.9 -68.6Q382.6 -66.4 389.2 -63.3L388.1 -62.1Q381.6 -65.1 374.5 -66.9Q367.5 -68.7 358.8 -68.7Q343.7 -68.7 335.8 -60.1Q327.9 -51.4 327.9 -36.5Q327.9 -22 335.4 -13.9Q342.9 -5.7 355 -5.7Q363.4 -5.7 371.6 -9.4Q379.8 -13 385.3 -20L386.8 -19.1Q379.4 -8.4 366.7 -2.7Q354 2.9 339.3 2.9Q320.7 2.9 309.3 -6.8Q297.9 -16.6 297.9 -32Z M470.8 -145.8V-8.4Q470.8 -6.6 471.9 -5.3Q472.9 -4 474.9 -3.6L485.5 -2.1Q487 -1.9 487 -0.9Q487 0 485.6 0H425.8Q425.3 0 425 -0.3Q424.6 -0.6 424.6 -0.9Q424.6 -1.2 425.1 -1.5Q425.5 -1.8 426.2 -2L437.2 -3.7Q439.3 -4.1 440.3 -5.3Q441.2 -6.4 441.2 -7.9V-131.5Q441.2 -132.4 440.8 -133Q440.4 -133.7 439.3 -133.7H426Q425.6 -133.7 425.3 -134Q424.9 -134.3 424.9 -134.6Q424.9 -135.1 425.3 -135.4Q425.6 -135.7 426.3 -135.9L466.5 -147.2Q467.6 -147.6 468.2 -147.6Q468.8 -147.6 469.3 -147.6Q470.1 -147.6 470.5 -147Q470.8 -146.5 470.8 -145.8ZM468.1 -115.2 466.8 -116.4 472.3 -121.6Q488.8 -137.1 501.5 -142.7Q514.2 -148.4 525.7 -148.4Q542.5 -148.4 553.4 -137.9Q564.3 -127.4 564.3 -105.4V-9Q564.3 -6.5 565.6 -5.1Q567 -3.6 569.5 -3.2L577.5 -2Q578.9 -1.7 578.9 -0.9Q578.9 0 577.2 0H519.4Q518 0 518 -0.9Q518 -1.9 519.7 -2.1L529.9 -3.5Q533.1 -4.1 534.1 -6Q535.1 -7.9 535.1 -10.4V-102.3Q535.1 -118.8 527.1 -127Q519 -135.2 506.4 -135.2Q498 -135.2 490 -131.8Q482.1 -128.4 473.5 -120.3ZM560.2 -115.2 558.9 -116.4 564 -122Q577.5 -136.4 588.5 -142.4Q599.5 -148.4 611.3 -148.4Q626.9 -148.4 636.5 -137.9Q646.1 -127.4 649.1 -105.3L662.1 -9.2Q662.5 -6.6 663.8 -5Q665.1 -3.5 667.6 -3.1L675.5 -1.9Q676.1 -1.8 676.4 -1.6Q676.8 -1.3 676.8 -0.9Q676.8 -0.6 676.4 -0.3Q676.1 0 675.5 0H616Q614.7 0 614.7 -0.9Q614.7 -1.7 616.4 -2.1L626.5 -3.5Q629.7 -4 630.9 -6Q632.1 -8.1 631.7 -10.7L619.9 -102.3Q617.6 -118.8 611.3 -127Q605 -135.2 593.6 -135.2Q586.4 -135.2 579.7 -131.7Q572.9 -128.1 565.2 -120.7Z M742.5 -148.4Q763.6 -148.4 779.9 -138.6Q796.3 -128.9 805.8 -111.7Q815.2 -94.5 815.2 -71.9Q815.2 -49.6 805.6 -32.7Q796 -15.7 779.2 -6.2Q762.5 3.3 740.8 3.3Q719.7 3.3 703.5 -6.2Q687.2 -15.7 677.9 -32.6Q668.7 -49.6 668.7 -71.9Q668.7 -94.4 678 -111.5Q687.3 -128.7 704 -138.5Q720.6 -148.4 742.5 -148.4ZM750.1 0.8Q762.5 -0.2 771 -9.5Q779.4 -18.8 782.9 -35.7Q786.4 -52.6 783.9 -76.5Q781.4 -100.6 774.6 -116.4Q767.8 -132.3 757.4 -139.6Q747 -147 733.8 -145.9Q720.7 -144.8 712.4 -135.3Q704 -125.8 700.8 -108.9Q697.7 -92 700.1 -68.5Q702.6 -45.2 709.6 -29.3Q716.6 -13.4 727 -5.8Q737.5 1.8 750.1 0.8Z M923.3 -20.5V-21.2V-229.9Q923.3 -230.8 922.9 -231.3Q922.5 -231.8 921.4 -231.8H908.4Q907.8 -231.8 907.5 -232.1Q907.2 -232.4 907.2 -232.8Q907.2 -233.4 907.5 -233.6Q907.9 -233.8 908.4 -234L948.6 -245.2Q949.9 -245.6 950.4 -245.7Q950.9 -245.8 951.4 -245.8Q952.2 -245.8 952.6 -245.2Q952.9 -244.7 952.9 -244V-8.5Q952.9 -6.5 953.9 -5.3Q954.9 -4.1 956.9 -3.7L967.5 -2.1Q968.5 -2.1 968.8 -1.8Q969.1 -1.4 969.1 -0.9Q969.1 -0.6 968.8 -0.3Q968.5 0 967.8 0H928Q925.7 0 924.5 -1.3Q923.3 -2.6 923.3 -5.5ZM816.1 -68.7Q816.1 -93.6 825.5 -111.4Q834.9 -129.3 850.3 -138.8Q865.8 -148.4 884.2 -148.4Q901.2 -148.4 912.7 -141.1Q924.2 -133.9 931.3 -122L928.8 -120.8Q923.2 -131.4 913.4 -137.8Q903.6 -144.3 890.3 -144.3Q878.2 -144.3 868.1 -136.6Q858.1 -129 852.1 -112.9Q846.1 -96.9 846.1 -71.7Q846.1 -49.3 851.4 -34.2Q856.6 -19.1 865.8 -11.5Q875 -3.9 886.9 -3.9Q895.8 -3.9 905.9 -8.9Q916 -13.8 925.4 -25.4L926.9 -23.8Q913.7 -8.6 902.1 -2.6Q890.5 3.3 876.8 3.3Q859.4 3.3 845.7 -5.5Q832 -14.3 824 -30.5Q816.1 -46.7 816.1 -68.7Z M1018.1 -244V-8.5Q1018.1 -6.5 1019 -5.3Q1020 -4.1 1022.1 -3.7L1032.6 -2.1Q1034.2 -1.9 1034.2 -0.9Q1034.2 0 1033 0H973Q972.6 0 972.3 -0.3Q971.9 -0.6 971.9 -0.9Q971.9 -1.3 972.4 -1.8Q972.9 -2.2 974.1 -2.3L984.5 -3.7Q986.6 -4.1 987.5 -5.3Q988.5 -6.5 988.5 -8.3V-229.9Q988.5 -230.8 988.1 -231.3Q987.6 -231.8 986.5 -231.8H973.5Q972.9 -231.8 972.6 -232.1Q972.3 -232.4 972.3 -232.8Q972.3 -233.4 972.7 -233.6Q973 -233.8 973.6 -234L1013.7 -245.2Q1015 -245.6 1015.5 -245.7Q1016 -245.8 1016.5 -245.8Q1017.3 -245.8 1017.7 -245.2Q1018.1 -244.7 1018.1 -244ZM1015.7 -115.3 1014.3 -116.7 1020 -121.8Q1035.9 -136.3 1047.2 -142.3Q1058.4 -148.4 1068.9 -148.4Q1084.4 -148.4 1093 -138.2Q1101.6 -128.1 1104.5 -107L1117.6 -9.9Q1117.9 -7.2 1119.2 -5.5Q1120.4 -3.7 1123.2 -3.3L1132.1 -1.9Q1132.9 -1.9 1133.2 -1.6Q1133.5 -1.3 1133.5 -0.9Q1133.5 -0.6 1133.2 -0.3Q1132.9 0 1132.3 0H1071.3Q1069.8 0 1069.8 -0.9Q1069.8 -1.7 1071.6 -2.1L1082.6 -3.7Q1085.5 -4.1 1086.6 -5.9Q1087.7 -7.6 1087.4 -9.9L1075.3 -104.1Q1073 -120.3 1067.4 -127.7Q1061.8 -135.2 1050.9 -135.2Q1043.7 -135.2 1036.6 -131.6Q1029.5 -127.9 1021.2 -120.3Z M1170 -145.9V-8.5Q1170 -6.5 1171 -5.3Q1172 -4.1 1174 -3.7L1184.6 -2.1Q1185.6 -2.1 1185.9 -1.8Q1186.2 -1.4 1186.2 -0.9Q1186.2 -0.6 1185.9 -0.3Q1185.6 0 1184.9 0H1124.9Q1124.6 0 1124.2 -0.3Q1123.9 -0.6 1123.9 -0.9Q1123.9 -1.2 1124.2 -1.5Q1124.5 -1.8 1125.3 -1.9L1136.4 -3.7Q1138.6 -4.1 1139.5 -5.3Q1140.4 -6.5 1140.4 -8.3V-131.8Q1140.4 -132.6 1140 -133.1Q1139.6 -133.7 1138.5 -133.7H1125.5Q1124.9 -133.7 1124.6 -134Q1124.3 -134.3 1124.3 -134.7Q1124.3 -135.2 1124.6 -135.5Q1125 -135.7 1125.5 -135.9L1165.7 -147.1Q1167 -147.5 1167.5 -147.6Q1168 -147.6 1168.5 -147.6Q1169.3 -147.6 1169.7 -147.1Q1170 -146.6 1170 -145.9ZM1154.4 -174.5Q1146.2 -174.5 1141.1 -180.1Q1136 -185.7 1136 -193.9Q1136 -202.1 1141.2 -207.7Q1146.4 -213.3 1154.4 -213.3Q1162.6 -213.3 1167.9 -207.6Q1173.1 -202 1173.1 -193.9Q1173.1 -185.7 1167.8 -180.1Q1162.5 -174.5 1154.4 -174.5Z M1227.8 -145.9V-8.5Q1227.8 -6.5 1228.8 -5.3Q1229.8 -4.1 1231.8 -3.7L1242.4 -2.1Q1244 -1.9 1244 -0.9Q1244 0 1242.7 0H1182.7Q1182.4 0 1182 -0.3Q1181.7 -0.6 1181.7 -0.9Q1181.7 -1.2 1182 -1.5Q1182.3 -1.8 1183.1 -1.9L1194.2 -3.7Q1196.4 -4.1 1197.3 -5.3Q1198.2 -6.5 1198.2 -8.3V-131.8Q1198.2 -132.6 1197.8 -133.1Q1197.4 -133.7 1196.3 -133.7H1183.3Q1182.7 -133.7 1182.4 -134Q1182.1 -134.3 1182.1 -134.7Q1182.1 -135.2 1182.4 -135.5Q1182.8 -135.7 1183.3 -135.9L1223.5 -147.1Q1224.8 -147.5 1225.3 -147.6Q1225.8 -147.6 1226.3 -147.6Q1227.1 -147.6 1227.4 -147.1Q1227.8 -146.6 1227.8 -145.9ZM1225.4 -115.3 1224.1 -116.7 1229.8 -121.8Q1245.7 -136.3 1256.9 -142.3Q1268.2 -148.4 1278.7 -148.4Q1294.1 -148.4 1302.7 -138.2Q1311.4 -128.1 1314.3 -107L1327.3 -9.9Q1327.7 -7.2 1328.9 -5.5Q1330.2 -3.7 1332.9 -3.3L1341.9 -1.9Q1342.6 -1.9 1343 -1.6Q1343.3 -1.3 1343.3 -0.9Q1343.3 -0.6 1343 -0.3Q1342.6 0 1342 0H1281Q1279.6 0 1279.6 -0.9Q1279.6 -1.7 1281.4 -2.1L1292.3 -3.7Q1295.3 -4.1 1296.4 -5.9Q1297.5 -7.6 1297.1 -9.9L1285.1 -104.1Q1282.8 -120.3 1277.2 -127.7Q1271.5 -135.2 1260.6 -135.2Q1253.4 -135.2 1246.4 -131.6Q1239.3 -127.9 1231 -120.3Z M1380.1 -145.9V-8.5Q1380.1 -6.5 1381.1 -5.3Q1382.1 -4.1 1384.1 -3.7L1394.7 -2.1Q1395.7 -2.1 1396 -1.8Q1396.3 -1.4 1396.3 -0.9Q1396.3 -0.6 1396 -0.3Q1395.7 0 1395 0H1335Q1334.7 0 1334.3 -0.3Q1334 -0.6 1334 -0.9Q1334 -1.2 1334.3 -1.5Q1334.6 -1.8 1335.4 -1.9L1346.5 -3.7Q1348.7 -4.1 1349.6 -5.3Q1350.5 -6.5 1350.5 -8.3V-131.8Q1350.5 -132.6 1350.1 -133.1Q1349.7 -133.7 1348.6 -133.7H1335.6Q1335 -133.7 1334.7 -134Q1334.4 -134.3 1334.4 -134.7Q1334.4 -135.2 1334.7 -135.5Q1335.1 -135.7 1335.6 -135.9L1375.8 -147.1Q1377.1 -147.5 1377.6 -147.6Q1378.1 -147.6 1378.6 -147.6Q1379.4 -147.6 1379.7 -147.1Q1380.1 -146.6 1380.1 -145.9ZM1364.5 -174.5Q1356.3 -174.5 1351.2 -180.1Q1346.1 -185.7 1346.1 -193.9Q1346.1 -202.1 1351.3 -207.7Q1356.5 -213.3 1364.5 -213.3Q1372.7 -213.3 1378 -207.6Q1383.2 -202 1383.2 -193.9Q1383.2 -185.7 1377.9 -180.1Q1372.6 -174.5 1364.5 -174.5Z" }
  };
  function drawName(container, mobile) {
    var wm = mobile ? WORDMARK.mobile : WORDMARK.desktop;
    Array.prototype.forEach.call(container.querySelectorAll('h1'), function (h) {
      if (h.textContent.trim() !== 'Pramodhini' || h.children.length) return;
      h.innerHTML = '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">Pramodhini</span>' +
        '<svg aria-hidden="true" focusable="false" width="' + wm.w + '" height="' + wm.h + '" style="display:block;overflow:visible">' +
        '<path fill="currentColor" transform="translate(0 ' + wm.base + ')" d="' + wm.d + '"/></svg>';
    });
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
      // project pages: the opening picture fits the screen, so the title is visible without scrolling
      var hero = root.querySelector(':scope > header');
      if (hero) {
        if (!hero.dataset.h0) hero.dataset.h0 = parseFloat(hero.style.height) || hero.offsetHeight;
        hero.style.height = Math.min(+hero.dataset.h0, Math.floor(vh / s)) + 'px';
      }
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
      drawName(app, mobile);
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
      armCue(root, zoom);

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

  /* song volume: fixed at 20%, whatever a page asks for */
  var VOLUME = 0.2;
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

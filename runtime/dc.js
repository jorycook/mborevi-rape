/* Mborevi Rape web runtime: plays the app's .dc.html boards in an ordinary browser, outside the design canvas.
 *
 * A board is an HTML file with an <x-dc> template and a <script type="text/x-dc" data-dc-script> logic class:
 *   - {{ path }} holes are dotted lookups into the values the class's renderVals() returns (or a literal: true,
 *     false, null, a number, a quoted string); a hole that is a whole attribute passes the raw value (a function,
 *     a ref, a number), a hole inside other text interpolates;
 *   - <sc-if value="{{ c }}"> keeps its content when c is truthy; <sc-for list="{{ xs }}" as="x"> repeats it with
 *     x and $index in scope; <dc-import name="Card" a="{{ v }}"> mounts the sibling board Card.dc.html with props
 *     (attributes keep the case they are written in; kebab-case becomes camelCase; hint-* attributes are ignored, but
 *     for the size of a whole screen, asked only when the board could not be had);
 *   - <helmet> holds head content (styles, font links, meta), added to the page while it is rendered;
 *   - the class extends DCLogic, a React class component whose render() fills the template.
 * The head's <script src> files (except the canvas's own support.js) load once, in order, before the first render.
 * This project's own code, written from the format's authoring rules; it needs React 18 and ReactDOM 18 as globals. */
(function () {
  'use strict';
  var React = window.React, ReactDOM = window.ReactDOM;
  if (!React || !ReactDOM) throw new Error('dc runtime: React and ReactDOM must load first');
  var h = React.createElement;
  var SELF = (document.currentScript && document.currentScript.src) || document.baseURI; /* this file's URL */
  /* boardLinks: 'viewer' opens a linked board in runtime/board.html, 'app' opens the page that mounted the app (a new
     tab then starts the app again). fonts: a map from a stylesheet URL prefix to the URL to use instead (the site
     serves its own copy of the Google fonts). files: the version of each file of the app, by its address from the page
     (window.__tpFiles, index.html), for at() and build(), below; every other page goes without. later: the boards that
     the app starts without, by their addresses from the page, in the order they are to come (rest, below). drawn:
     called when a screen that waited for its board shows it. */
  var options = { boardLinks: 'viewer', fonts: null };
  var NAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/; /* a sibling board's name: no slashes, no scheme */

  /* ---------- names ---------- */
  /* HTML attributes an HTML parser lowercases, written the way React wants them */
  var ATTR = {
    'class': 'className', 'for': 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
    minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', contenteditable: 'contentEditable',
    spellcheck: 'spellCheck', crossorigin: 'crossOrigin', srcset: 'srcSet', colspan: 'colSpan', rowspan: 'rowSpan',
    datetime: 'dateTime', enterkeyhint: 'enterKeyHint', inputmode: 'inputMode', accesskey: 'accessKey',
    novalidate: 'noValidate', formaction: 'formAction', referrerpolicy: 'referrerPolicy', playsinline: 'playsInline',
    usemap: 'useMap', itemprop: 'itemProp', 'http-equiv': 'httpEquiv', 'accept-charset': 'acceptCharset',
    classname: 'className', htmlfor: 'htmlFor', defaultvalue: 'defaultValue', defaultchecked: 'defaultChecked'
  };
  /* SVG presentation attributes React knows in camelCase (transform-origin is not one: it passes as written) */
  ['alignment-baseline', 'baseline-shift', 'clip-path', 'clip-rule', 'color-interpolation-filters', 'dominant-baseline',
    'fill-opacity', 'fill-rule', 'flood-color', 'flood-opacity', 'font-family', 'font-size', 'font-style', 'font-weight',
    'image-rendering', 'letter-spacing', 'lighting-color', 'marker-end', 'marker-mid', 'marker-start', 'paint-order',
    'pointer-events', 'shape-rendering', 'stop-color', 'stop-opacity', 'stroke-dasharray', 'stroke-dashoffset',
    'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-opacity', 'stroke-width', 'text-anchor',
    'text-decoration', 'text-rendering', 'vector-effect', 'word-spacing', 'writing-mode'
  ].forEach(function (n) { ATTR[n] = camel(n); });
  ATTR['xlink:href'] = 'xlinkHref'; ATTR['xml:space'] = 'xmlSpace';
  /* React's events, so that a lowercase onclick (or ondragenter…) still becomes onClick; capture variants too */
  var EVENTS = {};
  ('Abort AnimationEnd AnimationIteration AnimationStart AuxClick BeforeInput Blur CanPlay CanPlayThrough Change Click ' +
    'Close CompositionEnd CompositionStart CompositionUpdate ContextMenu Copy Cut DoubleClick Drag DragEnd DragEnter ' +
    'DragExit DragLeave DragOver DragStart Drop DurationChange Emptied Encrypted Ended Error Focus GotPointerCapture ' +
    'Input Invalid KeyDown KeyPress KeyUp Load LoadedData LoadedMetadata LoadStart LostPointerCapture MouseDown ' +
    'MouseEnter MouseLeave MouseMove MouseOut MouseOver MouseUp Paste Pause Play Playing PointerCancel PointerDown ' +
    'PointerEnter PointerLeave PointerMove PointerOut PointerOver PointerUp Progress RateChange Reset Resize Scroll ' +
    'Seeked Seeking Select Stalled Submit Suspend TimeUpdate Toggle TouchCancel TouchEnd TouchMove TouchStart ' +
    'TransitionEnd VolumeChange Waiting Wheel')
    .split(' ').forEach(function (n) {
      EVENTS['on' + n.toLowerCase()] = 'on' + n;
      EVENTS['on' + n.toLowerCase() + 'capture'] = 'on' + n + 'Capture';
    });
  function camel(attr) { return attr.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); }); }
  function propName(name) {
    var low = name.toLowerCase();
    if (EVENTS[low]) return EVENTS[low];
    if (ATTR[low]) return ATTR[low];
    return name; /* aria-*, data-*, role, d, viewBox, and names written in camelCase, pass as they are */
  }
  /* An HTML parser lowercases attribute names; the board's source keeps the case its author wrote (onPick,
     itemCount, className). The names with capitals are read from the source, tag by tag. */
  function caseMap(source) {
    var map = {}, tag, re = /<[A-Za-z][^\s/>]*((?:[^>"']|"[^"]*"|'[^']*')*)>/g, attr = /([^\s=/>"']+)(?=\s*=|\s|\/|$)/g, m;
    while ((tag = re.exec(source))) {
      var inside = tag[1].replace(/"[^"]*"|'[^']*'/g, ' ');
      attr.lastIndex = 0;
      while ((m = attr.exec(inside))) {
        var name = m[1], low = name.toLowerCase();
        if (name !== low && !map[low]) map[low] = name;
      }
    }
    return map;
  }

  /* ---------- holes ---------- */
  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  function literal(expr) {
    if (expr === 'true') return { v: true };
    if (expr === 'false') return { v: false };
    if (expr === 'null') return { v: null };
    if (expr === 'undefined') return { v: undefined };
    if (/^-?\d+(\.\d+)?$/.test(expr)) return { v: Number(expr) };
    var q = expr.match(/^'(.*)'$|^"(.*)"$/);
    if (q) return { v: q[1] != null ? q[1] : q[2] };
    return null;
  }
  function lookup(expr, scope) {
    var lit = literal(expr);
    if (lit) return lit.v;
    var parts = expr.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  /* a string with holes, compiled to parts: strings and {expr} */
  function parse(text) {
    var out = [], last = 0, m;
    HOLE.lastIndex = 0;
    while ((m = HOLE.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      out.push({ expr: m[1] });
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  /* text holes: nothing for null and booleans, arrays run together (as React children do) */
  function textOf(v) {
    if (v == null || v === false || v === true) return '';
    if (Array.isArray(v)) return v.map(textOf).join('');
    return String(v);
  }
  /* attribute holes inside other text: booleans are written out */
  function attrText(v) { return v == null ? '' : String(v); }
  function interp(parts, scope, fmt) {
    var s = '';
    for (var i = 0; i < parts.length; i++) s += typeof parts[i] === 'string' ? parts[i] : fmt(lookup(parts[i].expr, scope));
    return s;
  }
  /* sc-if value / sc-for list: a hole (spaces around it allowed), or a literal written as it is */
  function control(value) {
    var v = (value || '').trim(), parts = parse(v);
    if (parts.length === 1 && typeof parts[0] !== 'string') return { expr: parts[0].expr };
    if (!parts.length) return { lit: undefined };
    if (parts.length === 1) { var l = literal(v); return { lit: l ? l.v : v }; }
    return { lit: undefined };
  }
  function controlValue(c, scope) { return c.expr != null ? lookup(c.expr, scope) : c.lit; }

  /* ---------- inline styles: CSS text to a React style object ---------- */
  var styleCache = {}, styleCount = 0;
  function declarations(css) {
    var out = [], cur = '', q = null, depth = 0;
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    for (var i = 0; i < css.length; i++) {
      var c = css[i];
      if (q) { cur += c; if (c === '\\' && i + 1 < css.length) cur += css[++i]; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; cur += c; continue; }
      if (c === '(') depth++;
      else if (c === ')') depth = Math.max(0, depth - 1);
      if (c === ';' && depth === 0) { out.push(cur); cur = ''; continue; }
      cur += c;
    }
    out.push(cur);
    return out;
  }
  function styleKey(name) {
    if (name.indexOf('--') === 0) return name;
    name = name.toLowerCase();
    if (name.indexOf('-ms-') === 0) return camel(name.slice(1));
    var v = name.match(/^-(webkit|moz|o)-(.*)$/);
    if (v) return v[1].charAt(0).toUpperCase() + v[1].slice(1) + camel('-' + v[2]);
    return camel(name);
  }
  var canCheck = typeof CSS !== 'undefined' && typeof CSS.supports === 'function';
  /* { style, important }: later declarations win where the browser accepts them, as in a style attribute */
  /* a relative url() in a board's CSS points next to the board, as on the canvas, not next to the page */
  function cssURLs(text, base) {
    if (!text || !base || text.indexOf('url(') < 0) return text;
    return text.replace(/url\(\s*(['"]?)([^'")]*)\1\s*\)/g, function (m, q, u) {
      u = u.trim();
      if (!u || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u)) return m;
      try { return 'url(' + q + new URL(u, base).href + q + ')'; } catch (e) { return m; }
    });
  }
  function styleObject(css) {
    if (styleCache[css]) return styleCache[css];
    if (++styleCount > 4000) { styleCache = {}; styleCount = 0; } /* styles that animate make many strings */
    var style = {}, important = null;
    declarations(css).forEach(function (decl) {
      var i = decl.indexOf(':');
      if (i < 0) return;
      var name = decl.slice(0, i).trim(), value = decl.slice(i + 1).trim();
      if (!name || value === '') return;
      var imp = /!\s*important\s*$/i.test(value);
      if (imp) value = value.replace(/!\s*important\s*$/i, '').trim();
      if (canCheck && name.indexOf('--') !== 0 && !CSS.supports(name, value)) return;
      if (imp) (important = important || {})[name] = value;
      else style[styleKey(name)] = value;
    });
    return (styleCache[css] = { style: style, important: important });
  }

  /* ---------- URLs written in a board are relative to the board ---------- */
  function boardURL(value, board) {
    if (typeof value !== 'string' || !value || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return value;
    var u = new URL(value, board.url);
    /* a link to another board opens that board in this runtime's viewer (when the board does not handle the click) */
    var m = u.pathname.match(/\/([A-Za-z0-9_][A-Za-z0-9_.-]*\.dc\.html)$/);
    if (m && u.href.indexOf(new URL('.', board.url).href) === 0) {
      if (options.boardLinks === 'app') return location.href.split('#')[0];
      return new URL('board.html?b=' + m[1], SELF).href + u.hash;
    }
    return u.href;
  }

  /* ---------- templates: DOM nodes compiled to a small tree ---------- */
  function compileNodes(nodes, board) {
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      var c = compileNode(nodes[i], board);
      if (c) out.push(c);
    }
    return out;
  }
  function attrsOf(node, board) {
    var out = [];
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i];
      out.push({ name: board.names[a.name] || a.name, value: a.value });
    }
    return out;
  }
  var INPUTS = { input: 1, textarea: 1, select: 1 }; /* not option: React keeps an option's value only as value */
  function compileNode(node, board) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      /* whitespace that only lays out the source (it holds a line break) is not content, as in JSX */
      if (!t || (/^[ \t\r\n\f]*$/.test(t) && /[\r\n]/.test(t))) return null;
      return { k: 'text', parts: parse(t) };
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    var attrs = attrsOf(node, board);
    var get = function (n) { for (var i = 0; i < attrs.length; i++) if (attrs[i].name.toLowerCase() === n) return attrs[i].value; return null; };
    if (tag === 'helmet') return { k: 'helmet', els: Array.prototype.slice.call(node.children) };
    if (tag === 'sc-if') return { k: 'if', cond: control(get('value')), kids: compileNodes(node.childNodes, board) };
    if (tag === 'sc-for') return { k: 'for', list: control(get('list')), as: get('as') || 'item', kids: compileNodes(node.childNodes, board) };
    if (tag === 'dc-import') {
      var props = [];
      attrs.forEach(function (a) {
        var low = a.name.toLowerCase();
        if (low === 'name' || low.indexOf('hint-') === 0) return;
        props.push({ name: /[A-Z]/.test(a.name) ? a.name : camel(low), parts: parse(a.value) });
      });
      var name = (get('name') || '').trim(), size = (get('hint-size') || '').split(',').map(parseFloat);
      board.imports.push(name);
      return { k: 'import', name: name, props: props, kids: compileNodes(node.childNodes, board), whole: size[0] >= 390 && size[1] >= 800 };
    }
    var list = [];
    attrs.forEach(function (a) {
      var low = a.name.toLowerCase();
      if (low.indexOf('hint-') === 0) return;
      var prop = propName(a.name), parts = parse(a.value);
      var hole = parts.length === 1 && typeof parts[0] !== 'string';
      if (INPUTS[tag] && !hole && (prop === 'checked' || prop === 'value')) prop = prop === 'checked' ? 'defaultChecked' : 'defaultValue';
      /* inert: written plainly it is on; a whole hole turns it on when its value is true, off when false or empty */
      if (prop === 'inert') { list.push(hole ? { prop: 'inert', parts: parts, flag: true } : { prop: 'inert', parts: [''] }); return; }
      var url = prop === 'href' || prop === 'src';
      if (url && !hole && parts.length < 2) parts = [boardURL(a.value, board)];
      list.push({ prop: prop, parts: parts, url: url });
    });
    var kids = tag === 'style' ? [{ k: 'text', parts: [node.textContent] }] : compileNodes(node.childNodes, board);
    return { k: 'el', tag: tag, attrs: list, kids: kids };
  }

  /* ---------- rendering ---------- */
  var BOOL = { disabled: 1, hidden: 1, checked: 1, selected: 1, readOnly: 1, required: 1, multiple: 1, autoFocus: 1,
    open: 1, controls: 1, loop: 1, muted: 1, autoPlay: 1, playsInline: 1, noValidate: 1, reversed: 1,
    defaultChecked: 1 };
  function attrValue(a, scope) {
    var p = a.parts;
    if (p.length === 1 && typeof p[0] !== 'string') return lookup(p[0].expr, scope); /* a whole hole: the raw value */
    if (p.length === 1) return p[0];
    if (p.length === 0) return BOOL[a.prop] ? true : '';
    return interp(p, scope, attrText);
  }
  /* every child keeps its slot (null when an sc-if is off), so a sibling never shifts and React never remounts it */
  function renderKids(kids, scope, ctx) {
    var out = new Array(kids.length);
    for (var i = 0; i < kids.length; i++) out[i] = renderNode(kids[i], scope, ctx);
    return out;
  }
  function frag(kids, key) { return h.apply(null, [React.Fragment, key == null ? null : { key: key }].concat(kids)); }
  function renderNode(n, scope, ctx) {
    if (n.k === 'text') {
      return n.parts.length === 1 && typeof n.parts[0] === 'string' ? n.parts[0] : interp(n.parts, scope, textOf);
    }
    if (n.k === 'helmet') return h(Helmet, { els: n.els, base: ctx.url });
    if (n.k === 'if') return controlValue(n.cond, scope) ? frag(renderKids(n.kids, scope, ctx)) : null;
    if (n.k === 'for') {
      var xs = controlValue(n.list, scope);
      if (!xs || typeof xs.length !== 'number' || !xs.length || typeof xs === 'string') return null;
      var items = [];
      for (var i = 0; i < xs.length; i++) {
        var s = Object.create(scope);
        s[n.as] = xs[i];
        s.$index = i;
        items.push(frag(renderKids(n.kids, s, ctx), i));
      }
      return h(React.Fragment, null, items); /* one slot for the whole list; its items are keyed by index */
    }
    if (n.k === 'import') {
      var props = {};
      n.props.forEach(function (p) { props[p.name] = attrValue({ parts: p.parts }, scope); });
      if (n.kids.length) props.children = renderKids(n.kids, scope, ctx);
      var child = ctx.child(n.name);
      return h(child, child.late ? { whole: n.whole, props: props } : props);
    }
    var props2 = {}, important = null;
    for (var j = 0; j < n.attrs.length; j++) {
      var a = n.attrs[j];
      var v = attrValue(a, scope);
      if (a.flag) v = v ? '' : null;
      if (v == null) continue;
      if (a.prop === 'style') {
        if (typeof v === 'string') { var st = styleObject(cssURLs(v, ctx.url)); v = st.style; important = st.important; }
        else if (typeof v !== 'object') continue;
      } else if (a.url && typeof v === 'string' && a.parts.length === 1 && typeof a.parts[0] !== 'string') {
        v = boardURL(v, ctx.board);
      }
      props2[a.prop] = v;
    }
    if (important) props2.ref = withImportant(props2.ref, important);
    return h.apply(null, [n.tag, props2].concat(renderKids(n.kids, scope, ctx)));
  }
  /* !important declarations cannot go through React's style object: they are set on the element itself */
  function withImportant(ref, important) {
    return function (el) {
      if (el) Object.keys(important).forEach(function (k) { el.style.setProperty(k, important[k], 'important'); });
      if (typeof ref === 'function') ref(el);
      else if (ref && typeof ref === 'object') ref.current = el;
    };
  }

  /* ---------- head content ---------- */
  var heads = {};
  function headNode(el, baseUrl, shared) {
    var tag = el.localName;
    if (tag !== 'style' && tag !== 'link' && tag !== 'meta') return null;
    var n = document.createElement(tag);
    for (var i = 0; i < el.attributes.length; i++) n.setAttribute(el.attributes[i].name, el.attributes[i].value);
    if (tag === 'style') n.textContent = cssURLs(el.textContent, baseUrl);
    if (tag === 'link' && el.getAttribute('href')) n.href = fontURL(new URL(el.getAttribute('href'), baseUrl).href);
    /* (known by what it is in the page: on the site one list of the letters stands for each that a board asks Google
       for, and in the page twice it would have every letter loaded twice) */
    if (shared && heads[n.outerHTML]) return null;
    if (shared) heads[n.outerHTML] = 1;
    document.head.appendChild(n);
    return n;
  }
  function fontURL(href) {
    var map = options.fonts;
    if (map) for (var k in map) if (href.indexOf(k) === 0) return new URL(map[k], document.baseURI).href;
    return href;
  }
  /* a <helmet> inside the template (in an sc-if, say) adds its content while it is rendered and takes it away when
     it is not. Its text is used as written: holes in a stylesheet are not filled, as on the canvas, and a <title> is
     left to the page. */
  class Helmet extends React.Component {
    componentDidMount() {
      var base = this.props.base;
      this.nodes = this.props.els.map(function (el) { return headNode(el, base, false); }).filter(Boolean);
    }
    componentWillUnmount() { (this.nodes || []).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); }
    render() { return null; }
  }

  /* ---------- a board that fails ---------- */
  /* Whatever throws while a board draws, in it or in a board it imports, reaches this guard around the page's board,
     which says so and offers to start again: the board is drawn anew from what is already loaded (no request, so it
     works offline too), and the site keeps the child's progress, so starting again goes back to the path. When the
     board fails again while it is being drawn anew, before anyone could tap anything, what the page keeps may be what
     breaks it: then, if the page can set it aside (DC.configure({ startOver })), a second button offers to open it
     without that. A board inside another is not guarded on its own: a screen with a hole in it would leave a child with no
     way on. */
  var guards = []; /* the guards on the page, the last one drawn at the end */
  /* The first screen, painted: the boards that the app starts without are read only after that (calm), so that a phone
     that has them all (its copies are there at once) sees its first screen no later for them. (A page that is hidden
     paints nothing: a second is waited, no more.) */
  var onPage = null, painted = new Promise(function (ok) { onPage = ok; });
  function paints() {
    if (window.requestAnimationFrame) window.requestAnimationFrame(function () { setTimeout(onPage, 0); });
    setTimeout(onPage, 1000);
  }
  /* (off: it takes no tap for now, and keeps the focus it has: a button that is disabled loses it to nothing) */
  function button(text, main, onClick, off) {
    return h('button', { type: 'button', onClick: off ? null : onClick, 'aria-disabled': off ? true : null, style: { display: 'block',
      margin: '18px auto 0', padding: '14px 26px', borderRadius: '999px', border: '3px solid #3B2418',
      background: main ? '#FFD34E' : '#FFF7EC', color: '#3B2418', font: '800 17px system-ui, sans-serif', cursor: 'pointer' } }, text);
  }
  /* Where another screen has come in the place of the one that had the focus, for whoever listens to the screen or
     moves by keys: the focus goes to its title (unless the screen has put it somewhere itself) */
  function focusOn(title) {
    var on = document.activeElement;
    if (!title || (on && on !== document.body)) return;
    if (!title.hasAttribute('tabindex')) title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  class Guard extends React.Component {
    constructor(props) { super(props); this.state = { failed: false, n: 0, again: false }; this.anew = false; }
    componentDidMount() { guards.push(this); paints(); }
    componentWillUnmount() { guards.splice(guards.indexOf(this), 1); }
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(error, info) {
      console.error('dc runtime: ' + this.props.name + ' failed:', error, info && info.componentStack || '');
      if (this.anew) { this.anew = false; this.setState({ again: true }); }
    }
    componentDidUpdate() {
      if (this.state.failed) return;
      if (this.anew) {
        var el = ReactDOM.findDOMNode(this);
        focusOn(el && el.parentNode && el.parentNode.querySelector('h1'));
      }
      this.anew = false;
    }
    restart(wipe) {
      if (wipe && typeof options.startOver === 'function') { try { options.startOver(); } catch (e) {} }
      this.anew = true;
      this.setState({ failed: false, n: this.state.n + 1, again: false });
    }
    render() {
      if (!this.state.failed) return h(React.Fragment, { key: this.state.n }, this.props.children);
      var self = this;
      var offer = this.state.again && typeof options.startOver === 'function';
      return h('div', { role: 'alert', style: { padding: '120px 28px', textAlign: 'center', color: '#FFF7EC',
          font: '700 17px/1.45 system-ui, sans-serif' } },
        h('p', { style: { margin: 0 } }, 'Algo no salió bien.'),
        offer ? h('p', { style: { margin: '12px 0 0', fontWeight: 600 } },
          'Volvió a pasar. Podés abrir la app sin lo jugado: queda guardado aparte, y vuelve cuando la app se actualice.') : null,
        button('Abrir otra vez', true, function () { self.restart(false); }),
        offer ? button('Abrir sin lo jugado', false, function () { self.restart(true); }) : null);
    }
  }

  /* ---------- the logic base class ---------- */
  class DCLogic extends React.Component {
    constructor(props) { super(props); if (!this.state) this.state = {}; }
    renderVals() { return {}; }
    componentDidMount() {}
    componentDidUpdate() {}
    componentWillUnmount() {}
    /* the new state is this.state at once (the canvas does the same), and React renders it as usual */
    setState(update, callback) {
      var partial = typeof update === 'function' ? update(this.state, this.props) : update;
      if (partial == null) { if (callback) super.setState(null, callback); return; }
      var next = Object.assign({}, this.state, partial);
      this.state = next;
      super.setState(next, callback);
    }
  }
  window.DCLogic = DCLogic;

  /* ---------- boards: load, compile, wrap ---------- */
  var boards = {}, scripts = {};
  function resolve(url, base) { return new URL(url, base || document.baseURI).href; }
  /* The address a file is asked for at: with its version, where the page has a list of them (configure's files). The
     site's worker answers such an address with the phone's own copy, at once, where that is the very version (sw.js),
     so that after a deploy only what has changed comes down. Everything else here knows a file by its plain address. */
  var listed = {};
  function at(url) { return listed[url] ? url + '?v=' + listed[url] : url; }
  /* a script is revalidated first (GitHub Pages lets browsers keep files for 10 minutes; a board revalidated next to
     an engine from the cache would not match after a deploy), then added as a <script> that the browser runs in
     order; one that throws while it runs counts as failed */
  function runScript(src) {
    if (scripts[src]) return scripts[src];
    var p = new Promise(function (ok, fail) {
      var el = document.createElement('script'), err = null, from = at(src);
      var onerr = function (ev) { if (ev.filename === from) err = ev.error || new Error(ev.message); };
      window.addEventListener('error', onerr);
      el.src = from;
      el.async = false;
      el.onload = function () { window.removeEventListener('error', onerr); if (err) fail(err); else ok(); };
      el.onerror = function () { window.removeEventListener('error', onerr); var e = new Error('could not load ' + src); e.network = true; fail(e); };
      document.head.appendChild(el);
      /* (its download has begun, so this changes none: tp-sound.js looks for its own tag by its plain address, to ask
         for the voices beside it) */
      el.setAttribute('src', src);
    }).catch(function (e) { delete scripts[src]; throw e; });
    return (scripts[src] = p);
  }
  /* one revalidation per script for the page's life, shared by every board that lists it (twenty boards list the
     engine: one request each would queue up one after another on a slow phone) */
  var freshness = {};
  function loadScripts(list) {
    var fresh = list.map(function (src) {
      if (scripts[src]) return null;
      return freshness[src] || (freshness[src] = revalidate(src));
    });
    return Promise.all(fresh).then(function () { return Promise.all(list.map(runScript)); }).then(function (out) {
      list.forEach(reread);
      return out;
    });
  }
  /* The revalidation reads the script as it comes (its bytes count for the clock below, its text for the version mark).
     A script the site answers with an error (a deploy that left it out) fails the board, which is the site's fault,
     not the connection's; a request that does not come through is left to the <script>, which asks again. An answer
     from the service worker's copy is taken only once the network has been asked again (ask(), below). */
  function revalidate(src) {
    var counts = count(src);
    return ask(src).then(function (got) { took(src, got); }, function (e) {
      if (e && e.answered) { delete freshness[src]; throw e; }
      if (counts) unread[src] = true;
    });
  }
  /* The site's service worker (sw.js) answers a request the network did not answer with the copy it keeps of the
     file, and marks that answer (X-Mborevi-Copy). A copy may be older than the site's other files (kept before a
     deploy, and not replaced since because each request for it dropped), and the files of two versions do not always
     go together: so a copy is taken only after the network has been asked again twice, 0.8 s later and 2 s after
     that. It is taken at once when the phone says it has no connection, and when the line is down: the asks for
     another file met the copy every time, and nothing has come from the network since (each file would only wait in
     turn; DC.configure({ down }) passes on the page's own finding). The version mark counts the text that is taken.
     A copy that is the very version asked for (at) is no such answer: the worker gives it at once, without a word to
     the network, and says which version it is (X-Mborevi-Version). It is taken as it comes, and says nothing of the
     line. */
  var AGAIN = [800, 2000];
  var line = { net: 0, down: 0 }; /* when an answer last came from the network, and when a file's asks last all met the copy */
  function offline() { return typeof navigator !== 'undefined' && navigator.onLine === false; }
  function lineDown() {
    var down = Math.max(line.down, options.down || 0);
    return down > 0 && down >= line.net;
  }
  function later(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  /* one request for a file, read as it comes: its text, whether the copy answered, and whether that is, for sure, the
     version the page names */
  function once(url) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var stop = ctl ? watch(ctl) : function () {};
    return fetch(at(url), { cache: 'no-cache', signal: ctl ? ctl.signal : undefined }).then(function (r) {
      heard();
      if (!r.ok) { var e = new Error(url + ' answered ' + r.status); e.answered = true; throw e; }
      var copy = !!(r.headers && r.headers.get('X-Mborevi-Copy'));
      var sure = !!(r.headers && listed[url] && r.headers.get('X-Mborevi-Version') === listed[url]);
      if (!copy && !sure) line.net = Date.now();
      return readText(r).then(function (text) { stop(); return { text: text, copy: copy, sure: sure }; });
    }).catch(function (e) { stop(); throw e; });
  }
  /* a file as it is taken: the network's answer, or the copy's once the network has been asked again (an ask again that
     does not come through counts as the network not answering; one the site answers with an error fails, as a first
     answer would) */
  function ask(url) {
    return once(url).then(function (got) {
      if (!got.copy || offline() || lineDown()) return got;
      var n = 0;
      var again = function () {
        if (offline()) return got;
        if (n >= AGAIN.length) { line.down = Date.now(); return got; }
        return later(AGAIN[n++]).then(function () { return once(url); }).then(function (next) {
          if (!next.copy) return next;
          got = next;
          return again();
        }, function (e) {
          if (e && e.answered) throw e;
          return again();
        });
      };
      return again();
    });
  }
  /* a script whose revalidation did not come through ran all the same (its <script> asked again): its text is read
     once more, from the browser's cache, for the version mark, which is unknown meanwhile */
  function reread(src) {
    if (unread[src] !== true) return;
    unread[src] = 'asking';
    fetch(at(src), { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error(src + ' answered ' + r.status);
      return r.text();
    }).then(function (text) { delete unread[src]; took(src, { text: text }); }, function () { unread[src] = true; });
  }
  /* A download is given up when nothing has arrived for 45 s, counted for all of the page's downloads together (and at
     least 45 s from its own start): on a slow line the boards come one after another (HTTP/2 sends them in turn), and
     one at the back of the queue gets nothing for a long while though the line is busy with the others. One that keeps
     coming, however slowly, is waited for, and so is a line that pauses for a while (a weak signal fading): on HTTP/2
     giving up frees nothing on the line (what was sent for the downloads given up still has to cross it), so a quick
     retry would only queue behind it and be given up too. The page says it is still loading after 25 s, and offers to
     try again. */
  var lastByte = 0, waiting = [], dog = 0;
  function heard() { lastByte = Date.now(); }
  function watch(ctl) {
    var d = { ctl: ctl, at: Date.now() };
    waiting.push(d);
    if (!dog) dog = setInterval(function () {
      var now = Date.now();
      waiting.slice().forEach(function (x) { if (now - Math.max(lastByte, x.at) >= 45000) x.ctl.abort(); });
    }, 1000);
    return function () {
      var i = waiting.indexOf(d);
      if (i >= 0) waiting.splice(i, 1);
      if (!waiting.length && dog) { clearInterval(dog); dog = 0; }
    };
  }
  /* a download's text, read as it comes: each piece counts for the clock above */
  function readText(r) {
    if (!r.body || typeof r.body.getReader !== 'function' || typeof TextDecoder !== 'function') {
      return r.text().then(function (text) { heard(); return text; });
    }
    var reader = r.body.getReader(), dec = new TextDecoder('utf-8'), parts = [];
    var pump = function () {
      return reader.read().then(function (got) {
        heard();
        if (got.done) { parts.push(dec.decode()); return parts.join(''); }
        parts.push(dec.decode(got.value, { stream: true }));
        return pump();
      });
    };
    return pump();
  }
  /* a board's text, with one quiet retry: a phone on a weak connection drops a request now and then (with the service
     worker in charge such a request is answered with its copy, which ask() takes only once the network has been asked
     again) */
  function fetchText(url, tries) {
    count(url);
    return ask(url).then(function (got) {
      var looked = took(url, got);
      /* (a copy is looked at first: is it of another version? unfit, below) */
      return (got.copy && !got.sure) || aged[url] ? looked.then(function () { return got.text; }) : got.text;
    }).catch(function (e) {
      /* a request that did not come through (not one the site answered with an error): the connection */
      if (e && (e.name === 'TypeError' || e.name === 'AbortError')) e.network = true;
      if ((tries || 0) >= 1) throw e;
      return later(800).then(function () { return fetchText(url, 1); });
    });
  }
  /* Which version of the app this is: a short mark. The same files give the same mark, however their downloads went; a
     deploy that changed any of them gives another; '' while the page cannot tell (a text still being looked at, a
     script still being read again, the runtime's text not handed over: DC.configure({ also: [text] })).
     - Where the page has a list of the files with their versions, the mark is made from the list (but for the letters,
       .css, which this does not read), whichever of them this visit has asked for. But a file that turned out not to be
       as the list has it counts as what it is (odd): the phone's older copy, where the network did not answer, or what
       a site caught between two versions gave.
     - Elsewhere it is made from the text of every board and script the page has loaded, and the runtime's.
     Either way it says what the app started with: a file first asked for once the app runs (begun) does not count, or
     the mark would change under a record set aside by it (tpCourse.forget), which the next visit would take for one of
     another version, and give back. */
  var marks = {}, unread = {}, odd = {}, older = false, counted = {}, finding = 0, begun = false;
  function count(url) { if (!begun) counted[url] = true; return !!counted[url]; }
  /* the version of a text, as the list has it: the first ten signs of its SHA-1; '' in a browser that cannot tell */
  function versionOf(text) {
    var can = window.crypto && window.crypto.subtle && typeof TextEncoder === 'function';
    return !can ? Promise.resolve('') : window.crypto.subtle.digest('SHA-1', new TextEncoder().encode(text)).then(function (sum) {
      return Array.prototype.map.call(new Uint8Array(sum, 0, 5), function (n) { return (n < 16 ? '0' : '') + n.toString(16); }).join('');
    }, function () { return ''; });
  }
  /* what was taken of a file. (A browser that cannot tell the version takes the network's answer for the one listed,
     and the copy for another) */
  function took(url, got) {
    var counts = !!counted[url], list = hasList();
    if (counts && !list) marks[url] = hash(got.text);
    if (counts && got.sure) delete odd[url];
    if (got.sure) delete aged[url];
    if (!list || got.sure) return Promise.resolve();
    if (counts) finding++;
    return versionOf(got.text).then(function (is) {
      var right = listed[url] && (is ? is === listed[url] : !got.copy);
      if (right) delete aged[url]; else aged[url] = true;
      if (counts) finding--;
      if (counts && right) delete odd[url];
      else if (counts) { odd[url] = is || hash(got.text).toString(16); if (got.copy) older = true; }
      if (!right && !got.copy) console.warn('dc runtime: ' + url + ' is not as the page lists it (node tools/files.js writes the list)');
    });
  }
  function hasList() { return Object.keys(listed).length > 0; }
  /* once every text has been looked at, for the mark; the start waits for that two seconds at most */
  function looked() {
    var since = Date.now();
    return new Promise(function (ok) {
      (function look() { if (!finding || Date.now() - since > 2000) ok(); else setTimeout(look, 10); })();
    });
  }
  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function build() {
    if (Object.keys(unread).length || finding) return '';
    var also = options.also || [], sum = 0;
    for (var i = 0; i < also.length; i++) if (!also[i]) return '';
    if (hasList()) {
      var all = Object.assign({}, listed, odd), read = Object.keys(all).filter(function (u) { return !/\.css$/.test(u); });
      return hash(read.sort().map(function (u) { return u + ' ' + all[u]; }).join('\n')).toString(16);
    }
    Object.keys(marks).forEach(function (u) { sum = (sum + marks[u]) >>> 0; });
    also.forEach(function (t) { sum = (sum + hash(String(t))) >>> 0; });
    return sum ? sum.toString(16) : '';
  }
  function Missing() { return null; }

  /* ---------- a board that has not come yet ---------- */
  /* There are two ways a board can be missing while the app is on the page:
     - The app starts without it (DC.configure({ later })): on a slow line its first screens would wait seconds for the
       boards of the games, which nobody sees before a few taps. Those come once the app is on the page, a few at a
       time, so that a screen opened before its board has come need not wait for all the others, and are read when the
       phone has nothing else to do.
     - A deploy added it, and the visit that was to bring it was cut: the phone then has the new App, which asks for
       that board, and no copy of it to open without a connection. So where the site's worker is in charge (an earlier
       visit left copies of the rest), a board that no answer brings does not fail the board that imports it. (On a
       first visit, or when the site itself answers that it is not there, the start fails, and the page offers to try
       again.)
     Either way only the screen that needs the missing one goes without. A whole screen says that it is on its way or,
     when an ask has failed, that it has not come, with a way back; a part of one (a scene, Mborevi'i) is left out. It
     is asked for as it is to be drawn, when it is told to, when the connection is back, and now and then; once it comes
     it is drawn in its place. */
  var late = {}, rest = [], failed = {}, nextAsk = 0;
  function here() { return typeof navigator !== 'undefined' && !!(navigator.serviceWorker && navigator.serviceWorker.controller); }
  function had(url) { return !!(boards[url] && boards[url].Component); }
  /* what there is to draw of a board: itself, or the copy whose place it is on its way to take (anew, below) */
  function asIs(url) { var b = boards[url]; return (b && (b.Component || (b.was && b.was.Component))) || null; }
  function missing() {
    return rest.concat(Object.keys(late)).filter(function (u, i, all) { return !had(u) && all.indexOf(u) === i; });
  }
  function setLate(url) {
    if (!late[url]) { late[url] = lateBoard(url); askLate(10000); }
  }
  /* Those that are missing, four at a time, the next one as soon as a text is in (or will not come): were it asked for
     once that text is read, the line would stand still while a slow phone reads, and the voice of the grade, which waits
     for them (brought; index.html), with it. What is still missing then is asked for now and then */
  var brought = Promise.resolve();
  function bring() {
    var urls = missing();
    var next = function () {
      var u = urls.shift();
      if (!u) return;
      load(u).catch(function () {});
      return Promise.resolve(boards[u] && boards[u].text).then(next, next);
    };
    return Promise.all([next(), next(), next(), next()]);
  }
  /* Reading one takes a slow phone a tenth of a second, and on an ordinary evening the phone has them all at once: read
     one after another as the first screen shows, they would keep the child's first taps waiting for a second. So they
     are read one at a time, while the browser has nothing to do and nobody has touched the screen for CALM ms (for
     eight seconds at most: some children never stop). But one that is wanted is read at once, with those it needs: its
     screen is open (or somebody has asked for it: DC.load) */
  var toRead = [], hurried = {}, touched = 0, soon = false, CALM = 700;
  function calm(url) {
    return painted.then(function () {
      return hurried[url] ? null : new Promise(function (ok) {
        toRead.push({ url: url, ok: ok, since: Date.now() });
        readNext();
      });
    });
  }
  function readNext() {
    if (soon || !toRead.length) return;
    var idle = window.requestIdleCallback;
    var wait = function () { return Math.min(touched + CALM, toRead[0].since + 8000) - Date.now(); };
    var again = function (ms) { soon = true; setTimeout(function () { soon = false; readNext(); }, ms); };
    var go = function () {
      soon = false;
      if (!toRead.length) return;
      if (wait() > 0) return again(wait());
      toRead.shift().ok();
      again(0); /* (once this one is read) */
    };
    if (wait() > 0) return again(wait());
    soon = true;
    if (idle) idle.call(window, go, { timeout: 1000 }); else setTimeout(go, 30);
  }
  function hurry(url) {
    if (hurried[url]) return;
    hurried[url] = true;
    toRead = toRead.filter(function (x) { if (x.url === url) x.ok(); return x.url !== url; });
    var kids = boards[url] ? boards[url].children : {};
    Object.keys(kids).forEach(function (name) { if (needs(url, kids[name])) hurry(kids[name]); });
  }
  /* Does a board wait for this one, which it imports? Not for one that the app starts without, unless it is such a one
     itself: a tale is not told without its scenes */
  function needs(url, kid) { return rest.indexOf(kid) < 0 || rest.indexOf(url) >= 0; }
  /* A board can be there and yet not be the one its screen needs: a copy of another version (aged) may lack what the
     lessons ask of it, or a board it draws may. The page can tell (DC.configure({ fits: function (name of the board, its
     props) }); tpCourse.fits). Such a screen waits for the right board, as for one that has not come; where no part of
     it is of another version it is drawn as it is. (One asked for again, below, is a copy until its board is there: its
     text comes a moment before) */
  var aged = {};
  function copies(url) {
    var kids = boards[url] ? boards[url].children : {};
    return [url].concat(Object.keys(kids).map(function (k) { return kids[k]; })).filter(function (u, i, all) { return boards[u] && (aged[u] || boards[u].was) && all.indexOf(u) === i; });
  }
  function unfit(url, props) {
    return !!asIs(url) && typeof options.fits === 'function' && copies(url).length > 0 && !options.fits(url.split('/').pop().replace('.dc.html', ''), props);
  }
  /* one asked for again in the place of its copy, which is drawn until the other is there (the child's tapir would go
     from every screen meanwhile), and stays where no other comes. (The version mark says what the app started with,
     build: this one does not count) */
  function anew(url) {
    var was = boards[url];
    delete boards[url];
    delete counted[url];
    var coming = load(url);
    boards[url].was = was;
    return coming.catch(function (e) {
      if (!boards[url]) { boards[url] = was; aged[url] = true; }
      throw e;
    });
  }
  /* is this board one that the app started without, and still on its way? (not once an ask for it has failed) */
  function coming(url) { url = resolve(url); return rest.indexOf(url) >= 0 && !had(url) && !failed[url]; }
  function askLate(wait) {
    clearTimeout(nextAsk);
    nextAsk = setTimeout(function () {
      if (missing().length) bring().then(function () { askLate(Math.min(wait * 2, 300000)); });
    }, wait);
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('online', function () {
      line.down = options.down = 0; /* (that was another connection) */
      if (begun && missing().length) askLate(300);
      Object.keys(late).forEach(function (u) { late[u].online(); });
    });
    ['touchstart', 'touchmove', 'pointerdown', 'pointermove', 'keydown'].forEach(function (what) {
      window.addEventListener(what, function () { touched = Date.now(); }, { capture: true, passive: true });
    });
  }
  /* the ink that can be read on what is behind an element: the night, or the paper of the tales and the lists */
  function inkOn(el) {
    for (; el && el.nodeType === 1; el = el.parentNode) {
      var is = window.getComputedStyle(el), rgb = (is.backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (is.backgroundImage !== 'none') break;
      if (rgb.length >= 3 && rgb[3] !== 0) return rgb[0] + rgb[1] + rgb[2] > 450 ? '#3B2418' : '#FFF7EC';
    }
    return '#FFF7EC';
  }
  function lateBoard(url) {
    var shown = [];
    /* In its place, until it is there: «Ya viene…» while it is asked for the first time, then what the matter is. The
       title of either is there at once, for whoever listens to the screen or moves by keys (App puts the focus on it);
       what the eye sees comes half a second later, so that nothing blinks where the board is there before that; and a
       way back after six more, for a line that hangs. What comes of «Probar de nuevo» is told in a line that only a
       screen reader reads. The board that comes is drawn in the place of the message (the page is told, and whether
       anybody can have seen the message: options.drawn) */
    class Late extends React.Component {
      constructor(props) { super(props); this.state = { first: true, asking: false, again: false, seen: false, slow: false, ink: '#FFF7EC' }; }
      componentDidMount() {
        var self = this;
        shown.push(this);
        this.was = this.ready();
        if (this.was) return;
        this.title = this.head();
        /* (its ink goes by the ground it is on, which the page paints once the app has said which screen this is) */
        this.timers = [setTimeout(function () { self.setState({ ink: inkOn(self.place()) }); }, 0),
          setTimeout(function () { self.setState({ seen: true }); }, 500), setTimeout(function () { self.setState({ slow: true }); }, 6500)];
        this.ask();
      }
      componentWillUnmount() { shown.splice(shown.indexOf(this), 1); (this.timers || []).forEach(clearTimeout); }
      componentDidUpdate() {
        if (this.was) return;
        this.was = this.ready();
        if (this.was) this.timers.forEach(clearTimeout);
        /* (another title in the place of the one that had the focus: the message's, or the board's) */
        var t = this.head();
        if (t !== this.title) focusOn(t);
        this.title = t;
        if (this.was && this.props.whole && typeof options.drawn === 'function') options.drawn(this.state.seen);
      }
      ready() { return !!asIs(url) && !unfit(url, this.props.props); }
      /* the element that holds this screen, and the screen's title */
      place() { var el = ReactDOM.findDOMNode(this); return el && el.parentNode; }
      head() { var at = this.props.whole && this.place(); return at && at.querySelector('h1'); }
      /* this board, where it is not here; and then, as long as it is not as this screen needs it, each part of it that
         is a copy of another version, once (a board that has only now come may draw such a one) */
      ask() {
        var self = this, asked = {};
        var next = function () {
          if (!had(url)) return load(url).then(next);
          var old = unfit(url, self.props.props) ? copies(url).filter(function (u) { return !asked[u]; }) : [];
          return old.length ? Promise.all(old.map(function (u) {
            /* (one on its way may have been asked for before the line was back: once it is here, it is looked at) */
            if (!boards[u].Component) return boards[u].ready;
            asked[u] = true;
            return anew(u);
          })).then(next) : null;
        };
        this.setState({ asking: true });
        hurry(url);
        Promise.resolve(next()).catch(function () { self.fails = true; }).then(function () {
          if (shown.indexOf(self) >= 0) self.setState({ asking: false, first: self.state.first && !self.fails && self.ready() });
        });
      }
      render() {
        var self = this, p = this.props, ink = this.state.ink;
        /* (once it is drawn it stays the board it is, also when a newer one takes its place: that one would be drawn
           anew, and the child's turn lost. The screen has the newer one the next time it opens) */
        if (this.ready()) return h(this.as = this.as || asIs(url), p.props);
        this.as = null;
        if (!p.whole) return null;
        var box = { padding: 'calc(var(--list-h, 844px) * .2) 28px', textAlign: 'center', color: ink, font: '700 17px/1.45 system-ui, sans-serif' };
        var title = function (text) { return h('h1', { tabIndex: -1, style: { margin: 0, font: 'inherit', fontSize: '20px', outline: 'none' } }, text); };
        var back = button('Volver', false, function () { var g = guards[guards.length - 1]; if (g) g.restart(false); });
        if (this.state.first) {
          return h('div', { style: Object.assign(box, { padding: 'calc(var(--list-h, 844px) * .355) 28px 0', opacity: this.state.seen ? 1 : 0, transition: 'opacity 300ms ease-out' }) },
            h('svg', { viewBox: '0 0 24 24', width: 44, height: 44, 'aria-hidden': true, style: { display: 'block', margin: '0 auto 16px', animation: 'tp-tw 1.4s infinite' } },
              h('path', { d: STAR, fill: '#FFD34E', stroke: '#3B2418', strokeWidth: 1.6, strokeLinejoin: 'round' })),
            title('Ya viene…'), this.state.slow ? back : null);
        }
        /* (one that the site itself has not got, or that is broken, is none of the connection's doing) */
        var net = !failed[url] || failed[url].network || offline();
        return h('div', { style: box },
          title(net ? 'Esta pantalla todavía no llegó a este aparato.' : 'Esta pantalla no se pudo abrir.'),
          h('p', { style: { margin: '12px 0 0', fontWeight: 600 } }, (net ? 'Hace falta internet una vez para bajarla.' : 'Probá de nuevo en un rato.') + ' Lo demás de la app anda igual.'),
          button(this.state.asking ? 'Buscando…' : 'Probar de nuevo', true, function () { self.setState({ again: true }); self.ask(); }, this.state.asking),
          back,
          h('p', { role: 'status', style: { position: 'absolute', width: '1px', height: '1px', margin: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } },
            this.state.asking ? 'Buscando…' : !this.state.again ? '' : net ? 'Todavía no llegó.' : 'Todavía no se pudo abrir.'));
      }
    }
    Late.displayName = url.split('/').pop().replace('.dc.html', '') + ' (late)';
    Late.late = true;
    /* (fresh: there was none here before, so perhaps nobody has asked for its parts) */
    Late.come = function (fresh) { shown.forEach(function (x) { if (fresh && !x.ready()) x.ask(); else x.setState({ asking: false }); }); };
    Late.online = function () { shown.forEach(function (x) { if (!x.ready()) x.ask(); }); };
    return Late;
  }
  var STAR = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.3l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z';

  function load(url, chain) {
    url = resolve(url);
    chain = chain || [];
    if (new URL(url).origin !== location.origin) return Promise.reject(new Error('dc runtime: ' + url + ' is not on this site'));
    if (boards[url]) return chain.indexOf(url) >= 0 ? Promise.resolve(boards[url]) : boards[url].ready;
    var board = { url: url, imports: [], children: {}, names: {} };
    boards[url] = board;
    var below = chain.concat(url);
    board.text = fetchText(url);
    board.ready = board.text.then(function (text) {
      return begun ? calm(url).then(function () { return text; }) : text;
    }).then(function (text) {
      /* <dc-import … /> is not closed by an HTML parser: close it, so what follows stays its sibling */
      text = text.replace(/<dc-import\b((?:[^>"']|"[^"]*"|'[^']*')*?)\s*\/>/g, '<dc-import$1></dc-import>');
      var doc = new DOMParser().parseFromString(text, 'text/html');
      var srcs = [];
      Array.prototype.forEach.call(doc.head.querySelectorAll('script[src]'), function (s) {
        var src = resolve(s.getAttribute('src'), url);
        if (/(^|\/)support\.js(\?|$)/.test(src)) return; /* the canvas's own runtime is not needed here */
        if (new URL(src).origin !== location.origin) return;
        srcs.push(src);
      });
      Array.prototype.forEach.call(doc.head.querySelectorAll('style, link[rel="stylesheet"]'), function (el) { headNode(el, url, true); });
      var root = doc.querySelector('x-dc');
      if (!root) throw new Error('dc runtime: ' + url + ' has no <x-dc>');
      var start = text.indexOf('<x-dc'), end = text.lastIndexOf('</x-dc>');
      board.names = caseMap(start >= 0 && end > start ? text.slice(start, end) : text);
      /* the helmets at the top of the template belong to the board: their content goes in the page once */
      Array.prototype.forEach.call(root.children, function (el) {
        if (el.localName === 'helmet') Array.prototype.forEach.call(el.children, function (c) { headNode(c, url, true); });
      });
      var top = Array.prototype.filter.call(root.childNodes, function (n) { return !(n.nodeType === 1 && n.localName === 'helmet'); });
      board.tree = compileNodes(top, board);
      var logic = doc.querySelector('script[type="text/x-dc"]');
      board.source = logic ? logic.textContent : 'class Component extends DCLogic {}';
      var kids = board.imports.filter(function (name, i, all) { return all.indexOf(name) === i; }).map(function (name) {
        if (!NAME.test(name)) { console.error('dc runtime: ' + url + ' imports a board with a bad name: ' + name); return null; }
        var u = resolve(name + '.dc.html', url);
        board.children[name] = u;
        if (!needs(url, u)) {
          if (!had(u) && !late[u]) late[u] = lateBoard(u);
          return null;
        }
        if (hurried[url]) hurry(u);
        /* a board that cannot load fails the one that imports it: the page offers to try again. Not so one that has
           not come to a phone with the rest of the app (above) */
        return load(u, below).catch(function (e) {
          if (!(e && e.network) || !here()) throw e;
          console.warn(e.message + ' (it is asked for again when it is needed)');
          setLate(u);
          return null;
        });
      });
      return Promise.all([loadScripts(srcs), Promise.all(kids)]);
    }).then(function () {
      /* the logic class runs as written, as on the canvas */
      var Logic = new Function('DCLogic', 'React', board.source + '\n;return Component;\n//# sourceURL=' + url)(DCLogic, React);
      var ctx = {
        url: url,
        board: board,
        child: function (name) {
          var u = board.children[name];
          /* one that came late stays in its wrapper: another kind of component in its place would be drawn anew, and
             the child's turn lost */
          return late[u] || asIs(u) || Missing;
        }
      };
      var tree = board.tree;
      var Board = class extends Logic {
        render() {
          var vals = (this.renderVals ? this.renderVals() : {}) || {};
          return frag(renderKids(tree, vals, ctx));
        }
      };
      Board.displayName = url.split('/').pop().replace('.dc.html', '');
      var fresh = !board.was;
      board.Component = Board;
      delete board.was;
      delete failed[url];
      if (late[url]) late[url].come(fresh);
      return board;
    }).catch(function (e) {
      delete boards[url]; /* not kept, so that trying again can work */
      var out = e instanceof Error && e.message.indexOf(url) >= 0 ? e : new Error('dc runtime: ' + url + ': ' + (e && e.message || e));
      if (e && e.network) out.network = true;
      /* (nobody else says so of a board that comes once the app is on the page; once, though it is asked for again) */
      else if (begun && !(failed[url] && !failed[url].network)) console.error(out);
      failed[url] = out;
      throw out;
    });
    return board.ready;
  }

  /* mounts a board (by URL) in an element; resolves when it is on the page. The boards that the app starts without are
     asked for as it is put there, before React draws it: once drawn it asks for the voice of the grade, a far larger
     file, and on a line that brings one file after another they would come after it. But where a file it starts with is
     the phone's older copy (the line fell once the start page of a deploy had come), the app waits for those boards
     too, asked for all at once: they come from the same copies, so that no game of the new version runs beside an
     engine of the one before, and the version mark counts them as they are. It waits five seconds at most: a board that
     the deploy added has no copy, and on a line that answers nothing it would hold the app up for a minute and a half. */
  var roots = typeof WeakMap === 'function' ? new WeakMap() : null;
  function mount(url, el, props) {
    var board;
    return load(url).then(function (b) { board = b; return looked(); }).then(function () {
      var all = older && Promise.all(missing().map(function (u) { return load(u).catch(function () {}); }));
      return all && Promise.race([all, later(5000)]).then(looked);
    }).then(function () {
      var root = roots && roots.get(el);
      begun = true;
      if (!root) {
        el.textContent = ''; /* a loading message goes */
        root = ReactDOM.createRoot(el);
        if (roots) roots.set(el, root);
      }
      if (rest.length) {
        brought = bring();
        brought.then(function () { askLate(10000); });
      }
      root.render(h(Guard, { name: board.Component.displayName }, h(board.Component, props || {})));
      return { board: board, root: root };
    });
  }
  function configure(o) {
    Object.keys(o || {}).forEach(function (k) { options[k] = o[k]; });
    if (o && o.files) { listed = {}; Object.keys(o.files).forEach(function (f) { listed[resolve(f)] = o.files[f]; }); }
    if (o && o.later) rest = o.later.map(function (f) { return resolve(f); });
    /* the runtime's own text, as the page got it: is this the runtime that the list has? */
    if (o && o.also && o.also[0] && hasList()) {
      var self = SELF.split('?')[0];
      counted[self] = true;
      took(self, { text: o.also[0], copy: offline() || lineDown() });
    }
  }
  /* (brought: once the boards that the app started without have come, as texts, or will not) */
  window.DC = { mount: mount, configure: configure, build: build, coming: coming, DCLogic: DCLogic,
    load: function (url) { hurry(resolve(url)); return load(url); }, brought: function () { return brought; } };
})();

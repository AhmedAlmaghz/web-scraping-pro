// Content Script – Web Scraper Pro v1.3
// Now with SCROLL CONTAINER DETECTION for SPAs (ChatGPT, Gemini, etc.)

(function () {
  if (window.__wspV3) return;
  window.__wspV3 = true;

  // ─── Ignore selectors ─────────────────────────────
  const IGN = {
    header:  ['header','[role="banner"]','.site-header','.app-header','.page-header','#header'],
    navbar:  ['nav','[role="navigation"]','.navbar','.site-nav','.main-nav','.navigation','#nav','#navbar'],
    sidebar: ['aside','[role="complementary"]','.sidebar','.side-bar','#sidebar'],
    footer:  ['footer','[role="contentinfo"]','.site-footer','.page-footer','#footer'],
  };
  function ignoreSelectors(ignore) {
    const a = [];
    for (const [k, v] of Object.entries(ignore || {})) if (v && IGN[k]) a.push(...IGN[k]);
    return a;
  }

  // ─── Picker overlays (unchanged) ──────────────────
  let hoverBox, selectBox, pickerOn = false;
  function applyCSS(el, s) { Object.assign(el.style, s); }

  function initBoxes() {
    if (hoverBox) return;
    hoverBox = document.createElement('div');
    applyCSS(hoverBox, {
      position:'fixed', pointerEvents:'none', border:'2px solid #6366f1',
      background:'rgba(99,102,241,.12)', zIndex:'2147483646', display:'none',
      borderRadius:'4px', transition:'all .08s',
    });
    const hl = document.createElement('div');
    applyCSS(hl, {
      position:'absolute', top:'-24px', left:'0', background:'#6366f1', color:'#fff',
      fontSize:'11px', fontFamily:'monospace', padding:'2px 8px', borderRadius:'4px', whiteSpace:'nowrap',
    });
    hoverBox.appendChild(hl); hoverBox._label = hl;

    selectBox = document.createElement('div');
    applyCSS(selectBox, {
      position:'fixed', pointerEvents:'none', border:'3px solid #10b981',
      background:'rgba(16,185,129,.08)', zIndex:'2147483645', display:'none', borderRadius:'4px',
    });
    const sl = document.createElement('div');
    applyCSS(sl, {
      position:'absolute', top:'-26px', left:'0', background:'#10b981', color:'#fff',
      fontSize:'11px', fontFamily:'monospace', padding:'3px 10px', borderRadius:'4px', whiteSpace:'nowrap',
    });
    sl.textContent = '✓ محدد';
    selectBox.appendChild(sl);

    document.documentElement.appendChild(hoverBox);
    document.documentElement.appendChild(selectBox);
  }
  initBoxes();

  function posBox(box, rect) {
    applyCSS(box, { top:rect.top+'px', left:rect.left+'px', width:rect.width+'px', height:rect.height+'px', display:'block' });
  }
  function descEl(e) {
    if (!e || !e.tagName) return 'unknown';
    const t = e.tagName.toLowerCase();
    const i = e.id ? '#'+e.id : '';
    const c = e.classList && e.classList.length
      ? '.'+[...e.classList].filter(x => !x.startsWith('__wsp')).slice(0,2).join('.')
      : '';
    return (t + i + c).slice(0, 50);
  }
  function uniqueSelector(e) {
    if (e.id && !e.id.startsWith('__wsp')) return '#' + e.id;
    const parts = [];
    while (e && e.nodeType === 1 && parts.length < 5) {
      let s = e.tagName.toLowerCase();
      if (e.id && !e.id.startsWith('__wsp')) { parts.unshift('#' + e.id); break; }
      if (e.className && typeof e.className === 'string') {
        const cls = e.className.trim().split(/\s+/).filter(c => !c.startsWith('__wsp'));
        if (cls.length) s += '.' + cls[0];
      }
      const parent = e.parentElement;
      if (parent) {
        const sibs = [...parent.children].filter(c => c.tagName === e.tagName);
        if (sibs.length > 1) s += ':nth-of-type(' + (sibs.indexOf(e) + 1) + ')';
      }
      parts.unshift(s); e = parent;
    }
    return parts.join(' > ');
  }

  document.addEventListener('mousemove', ev => {
    if (!pickerOn) return;
    const t = ev.target;
    if (!t || t === hoverBox || t === selectBox || (t.id && t.id.startsWith('__wsp'))) return;
    posBox(hoverBox, t.getBoundingClientRect());
    hoverBox._label.textContent = descEl(t);
  }, true);

  document.addEventListener('click', ev => {
    if (!pickerOn) return;
    const t = ev.target;
    if (!t || (t.id && t.id.startsWith('__wsp'))) return;
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    pickerOn = false;
    document.body.style.cursor = '';
    hoverBox.style.display = 'none';
    posBox(selectBox, t.getBoundingClientRect());
    safeSend({ type: 'ELEMENT_SELECTED', selector: uniqueSelector(t), preview: descEl(t) });
  }, true);

  // ─── Messaging ────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    try {
      switch (msg.type) {
        case 'TOGGLE_PICKER':
          pickerOn = msg.active;
          document.body.style.cursor = pickerOn ? 'crosshair' : '';
          if (!pickerOn) hoverBox.style.display = 'none';
          break;
        case 'CLEAR_SELECTION':
          selectBox.style.display = 'none';
          break;
        case 'GET_PAGE_INFO': {
          const info = getPageInfo(msg.options);
          sendResponse(info);
          return true;
        }
        case 'AUTO_SCROLL_FULL': {
          autoScrollFull(msg.options).then(info => sendResponse(info));
          return true;
        }
        case 'SCROLL_TO': {
          scrollTo(msg.y);
          setTimeout(() => sendResponse({ ok: true }), 80);
          return true;
        }
        case 'EXPORT_MARKDOWN': {
          doMarkdownExport(msg.options).then(result => sendResponse(result));
          return true;
        }
      }
    } catch (e) {
      sendResponse({ error: e.message });
    }
  });

  function safeSend(o) { try { chrome.runtime.sendMessage(o); } catch {} }
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ─────────────────────────────────────────────────
  //  SCROLL CONTAINER DETECTION
  //  For SPAs (ChatGPT/Gemini/Arena), the page may use
  //  inner scrollable containers. We find the deepest
  //  one with the largest scrollable height.
  // ─────────────────────────────────────────────────

  // Cache the detected container so all subsequent calls use the same one.
  // This avoids CSS-module hash selectors that break querySelector.
  let cachedContainer = null;

  function findScrollContainer() {
    if (cachedContainer && document.contains(cachedContainer.el)) {
      return cachedContainer;
    }

    const candidates = [];
    document.querySelectorAll('*').forEach(el => {
      try {
        const style = getComputedStyle(el);
        const oy = style.overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 50) {
          candidates.push({ el, weight: el.scrollHeight - el.clientHeight });
        }
      } catch {}
    });

    if (candidates.length === 0) {
      cachedContainer = { el: document.scrollingElement || document.documentElement, isWindow: true };
      return cachedContainer;
    }

    candidates.sort((a, b) => b.weight - a.weight);
    cachedContainer = { el: candidates[0].el, isWindow: false };
    return cachedContainer;
  }

  // ─── Page info ────────────────────────────────────
  function getPageInfo(options) {
    const sel = options?.selector;
    let target = document.documentElement;
    if (sel) {
      const found = safeQuery(sel);
      if (found) target = found;
    }

    const container = findScrollContainer();
    const totalH = options?.selector
      ? target.scrollHeight
      : Math.max(container.el.scrollHeight, document.documentElement.scrollHeight, document.body.scrollHeight);
    const totalW = options?.selector
      ? target.scrollWidth
      : Math.max(container.el.scrollWidth || 0, document.documentElement.scrollWidth, document.body.scrollWidth);

    return {
      totalHeight: totalH,
      totalWidth: totalW,
      viewportHeight: window.innerHeight,
      viewportWidth: window.innerWidth,
      scrollY: container.isWindow ? window.scrollY : container.el.scrollTop,
      devicePixelRatio: window.devicePixelRatio || 1,
      isWindowScroll: container.isWindow,
      // Element reference for direct use (no selector parsing needed)
      containerTag: container.el.tagName,
    };
  }

  // ─── Auto-scroll to trigger lazy loading ──────────
  async function autoScrollFull(options) {
    const container = findScrollContainer();
    const scrollEl = container.el;
    const totalH = scrollEl.scrollHeight;
    const vh = container.isWindow ? window.innerHeight : scrollEl.clientHeight;

    if (totalH <= vh + 10) return getPageInfo(options);

    const step = Math.max(200, Math.floor(vh * 0.6));
    let y = 0;
    const maxY = totalH - vh;
    while (y < maxY) {
      y = Math.min(y + step, maxY);
      scrollEl.scrollTop = y;
      await sleep(150);
    }
    await sleep(500);
    scrollEl.scrollTop = 0;
    await sleep(200);
    return getPageInfo(options);
  }

  // Use cached container for scrolling – no selector involved
  function scrollTo(y) {
    const container = findScrollContainer();
    if (container.isWindow) {
      window.scrollTo(0, y);
    } else {
      container.el.scrollTop = y;
    }
  }

  // Safer querySelector that catches syntax errors
  function safeQuery(sel) {
    try { return document.querySelector(sel); }
    catch { return null; }
  }

  // ─── Markdown export ──────────────────────────────
  async function doMarkdownExport(opts) {
    if (opts.autoScroll) await autoScrollFull(opts);

    let target = document.body;
    if (opts.selector) {
      const found = document.querySelector(opts.selector);
      if (found) target = found;
    }

    // Deep clone
    const clone = target.cloneNode(true);
    if (!opts.selector) {
      const sels = ignoreSelectors(opts.ignore);
      if (sels.length) clone.querySelectorAll(sels.join(',')).forEach(n => n.remove());
    }
    clone.querySelectorAll('script, style, noscript, template, iframe, [id^="__wsp"], [hidden]').forEach(n => n.remove());

    let md = htmlToMarkdown(clone);
    md = md.replace(/\n{3,}/g, '\n\n').trim();

    if (opts.includeFrontMatter) {
      md = '---\ntitle: "' + (opts.pageTitle || document.title || '').replace(/"/g, '\\"') + '"\nsource: "' + (opts.pageUrl || location.href) + '"\nscraped_at: "' + new Date().toISOString() + '"\n---\n\n' + md;
    }

    return { markdown: md, filename: makeFilename(opts.pageTitle, 'md') };
  }

  // ─── HTML → Markdown (built-in, no library) ───────
  function htmlToMarkdown(root) {
    let out = '';
    walk(root);
    return out.trim();

    function walk(node) {
      if (node.nodeType === 3) {
        let t = node.textContent || '';
        if (!insidePre(node)) t = t.replace(/\s+/g, ' ');
        out += t;
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toLowerCase();
      const inner = () => { for (const c of node.childNodes) walk(c); };

      switch (tag) {
        case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': {
          const lvl = +tag[1];
          out += '\n\n' + '#'.repeat(lvl) + ' ';
          inner();
          out += '\n\n'; break;
        }
        case 'p': case 'div': case 'section': case 'article': case 'main':
        case 'header': case 'footer': case 'nav': case 'aside':
          out += '\n\n'; inner(); out += '\n\n'; break;
        case 'br': out += '  \n'; break;
        case 'hr': out += '\n\n---\n\n'; break;
        case 'strong': case 'b': out += '**'; inner(); out += '**'; break;
        case 'em': case 'i': out += '*'; inner(); out += '*'; break;
        case 'del': case 's': case 'strike': out += '~~'; inner(); out += '~~'; break;
        case 'code':
          if (node.parentElement && node.parentElement.tagName === 'PRE') inner();
          else out += '`' + (node.textContent || '') + '`';
          break;
        case 'pre': {
          const code = node.querySelector('code');
          const lang = code ? ((code.className || '').match(/language-(\S+)/)||[])[1] || '' : '';
          const text = (code || node).textContent || '';
          out += '\n\n```' + lang + '\n' + text + '\n```\n\n';
          break;
        }
        case 'blockquote': {
          out += '\n\n';
          const inner2 = capture(inner);
          out += inner2.split('\n').map(l => '> ' + l).join('\n');
          out += '\n\n'; break;
        }
        case 'a': {
          const href = node.getAttribute('href') || '';
          const text = node.textContent || '';
          if (href && text.trim()) out += '[' + text.trim() + '](' + abs(href) + ')';
          else inner();
          break;
        }
        case 'img': {
          const src = node.getAttribute('src') || '';
          const alt = node.getAttribute('alt') || '';
          if (src) out += '![' + alt + '](' + abs(src) + ')';
          break;
        }
        case 'ul': case 'ol': {
          out += '\n';
          let idx = +((node.getAttribute('start')) || 1);
          for (const li of [...node.children].filter(c => c.tagName === 'LI')) {
            const bullet = tag === 'ul' ? '- ' : (idx++) + '. ';
            const liMd = capture(() => { for (const c of li.childNodes) walk(c); }).trim().replace(/\n/g, '\n  ');
            out += bullet + liMd + '\n';
          }
          out += '\n'; break;
        }
        case 'table': {
          out += '\n\n';
          const rows = node.querySelectorAll('tr');
          let headerDone = false;
          rows.forEach((row, ri) => {
            const cells = row.querySelectorAll('th, td');
            const cellTexts = [...cells].map(c => (c.textContent || '').trim().replace(/\|/g, '\\|').replace(/\n/g, ' '));
            out += '| ' + cellTexts.join(' | ') + ' |\n';
            if (!headerDone && (row.querySelector('th') || ri === 0)) {
              out += '| ' + cellTexts.map(() => '---').join(' | ') + ' |\n';
              headerDone = true;
            }
          });
          out += '\n'; break;
        }
        case 'input':
          if (node.type === 'checkbox') out += node.checked ? '[x] ' : '[ ] ';
          break;
        default: inner();
      }
    }

    function capture(fn) {
      const saved = out; out = ''; fn(); const r = out; out = saved; return r;
    }
    function insidePre(n) {
      let p = n.parentElement;
      while (p) { if (p.tagName === 'PRE') return true; p = p.parentElement; }
      return false;
    }
    function abs(u) { try { return new URL(u, location.href).href; } catch { return u; } }
  }

  function makeFilename(title, ext) {
    return (title || 'page').trim().toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/(^-|-$)/g, '').slice(0, 40) || 'page';
  }

  console.log('[WSP v1.3] content script ready');
})();

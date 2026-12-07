import { brand } from '../content/brand';
/* Progressive enhancement. Every page is readable and every link works without this file. */
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const conn = (navigator as any).connection;
const slow = !!conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
const el = (tag: string, props: Record<string, any> = {}, ...kids: (Node | string)[]) => {
  const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n;
};

/* toast */
let toastTimer = 0;
function toast(msg: string) {
  const t = $('[data-toast]')!; t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => t.classList.remove('show'), 3200);
}

/* navigation */
const nav = $('[data-nav]')!;
const onNavScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
const mega = $('[data-mega]'), megaBtn = $<HTMLButtonElement>('[data-mega-toggle]');
function setMega(open: boolean) {
  mega?.classList.toggle('open', open); nav.classList.toggle('open', open); megaBtn?.setAttribute('aria-expanded', String(open));
}
if (mega && megaBtn) {
  const li = megaBtn.parentElement!; let t = 0, openedByHover = 0;
  megaBtn.addEventListener('click', () => { if (Date.now() - openedByHover > 400) setMega(!mega.classList.contains('open')); });
  if (fine) {
    li.addEventListener('mouseenter', () => { clearTimeout(t); if (!mega.classList.contains('open')) openedByHover = Date.now(); setMega(true); });
    li.addEventListener('mouseleave', () => { t = window.setTimeout(() => setMega(false), 180); });
  }
  li.addEventListener('focusout', (e) => { if (!li.contains((e as FocusEvent).relatedTarget as Node)) setMega(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mega.classList.contains('open')) { setMega(false); megaBtn.focus(); } });
  document.addEventListener('click', (e) => { if (!li.contains(e.target as Node)) setMega(false); });
}
const menu = $<HTMLDialogElement>('[data-menu]');
$('[data-menu-open]')?.addEventListener('click', () => menu?.showModal());
$('[data-menu-close]')?.addEventListener('click', () => menu?.close());
matchMedia('(min-width: 1181px)').addEventListener('change', (e) => e.matches && menu?.close());

/* WhatsApp not configured */
$$('[data-wa-missing]').forEach((b) => b.addEventListener('click', () => toast('The WhatsApp number has not been added yet. Please use the enquiry form.')));

/* ---------- enquiry basket ---------- */
type Item = { id: string; name: string; qty: string };
const KEY = 'enquiry-basket-v1';
let basket: Item[] = [];
try { basket = (JSON.parse(localStorage.getItem(KEY) || '[]') as Item[]).filter((i) => i && typeof i.id === 'string' && typeof i.name === 'string').slice(0, 100); } catch { /* storage unavailable */ }
const drawer = $<HTMLDialogElement>('[data-drawer]')!;
function persist() { try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch { /* ignore */ } }
function paint(rebuild = true) {
  persist();
  const n = basket.length;
  $$('[data-basket-count]').forEach((e) => (e.textContent = String(n)));
  const fab = $('.dock-basket')!; fab.hidden = n === 0; fab.setAttribute('aria-label', `Open enquiry basket, ${n} product${n === 1 ? '' : 's'}`);
  $$<HTMLButtonElement>('[data-add]').forEach((b) => {
    const on = basket.some((i) => i.id === b.dataset.add);
    b.setAttribute('aria-pressed', String(on)); $('span', b)!.textContent = on ? 'Added — remove' : 'Add to Enquiry';
  });
  if (rebuild) {
    const list = $('[data-basket-list]')!;
    list.replaceChildren(...basket.map((it) => {
      const input = el('input', { value: it.qty, placeholder: 'Qty', maxLength: 40 }) as HTMLInputElement;
      input.setAttribute('aria-label', `Quantity for ${it.name}`);
      input.addEventListener('input', () => { it.qty = input.value; paint(false); });
      const rm = el('button', { type: 'button', textContent: '×' }); rm.setAttribute('aria-label', `Remove ${it.name}`);
      rm.addEventListener('click', () => { basket = basket.filter((x) => x !== it); paint(); });
      return el('li', {}, el('span', { textContent: it.name }), input, rm);
    }));
    $('[data-basket-empty]')!.hidden = n > 0;
    $('[data-basket-actions]')!.hidden = n === 0;
  }
  $$('[data-form-basket]').forEach((box) => {
    box.hidden = n === 0;
    $('ul', box)!.replaceChildren(...basket.map((i) => el('li', {}, el('span', { textContent: i.name }), el('span', { textContent: i.qty || 'Quantity not set' }))));
  });
  $$<HTMLInputElement>('input[name="items"]').forEach((i) => (i.value = JSON.stringify(basket)));
  // a basket satisfies the free-text requirement and, if mixed, the division
  $$<HTMLTextAreaElement>('[data-enquiry] textarea[name="requirements"]').forEach((t) => (t.required = n === 0));
  const wa = $<HTMLAnchorElement>('[data-wa-basket]');
  if (wa) wa.href = `https://wa.me/${wa.dataset.waBasket}?text=${encodeURIComponent(`Hello ${brand.shortName}, I would like a quotation for:\n${basket.map((i) => `• ${i.name}${i.qty ? ` — ${i.qty}` : ''}`).join('\n')}`)}`;
}
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const add = t.closest<HTMLButtonElement>('[data-add]');
  if (add) {
    const id = add.dataset.add!;
    if (basket.some((i) => i.id === id)) { basket = basket.filter((i) => i.id !== id); toast('Removed from your enquiry'); }
    else { basket.push({ id, name: add.dataset.name!, qty: '' }); toast(`${add.dataset.name} added to your enquiry`); }
    paint();
  }
  if (t.closest('[data-basket-open]')) drawer.showModal();
  if (t.closest('[data-basket-close]') || t === drawer) drawer.close();
  if (t.closest('[data-basket-clear]')) { basket = []; paint(); }
});
addEventListener('storage', (e) => { if (e.key === KEY) { try { basket = JSON.parse(e.newValue || '[]'); paint(); } catch { /* ignore */ } } });

/* ---------- catalogue filters ---------- */
$$('[data-catalogue]').forEach((root) => {
  const cards = $$('[data-product]', root), input = $<HTMLInputElement>('[data-search-input]', root), select = $<HTMLSelectElement>('[data-filter-subselect]', root);
  const sync = root.hasAttribute('data-sync');
  const params = new URLSearchParams(location.search);
  let division = sync ? params.get('division') || '' : '', sub = sync ? params.get('sub') || '' : '';
  function apply(animate = true) {
    const words = (input?.value || '').toLowerCase().split(/\s+/).filter(Boolean);
    const run = () => {
      let shown = 0;
      cards.forEach((c) => {
        const ok = (!division || c.dataset.division === division) && (!sub || c.dataset.sub === sub) && words.every((w) => c.dataset.search!.includes(w));
        c.hidden = !ok; if (ok) shown++;
      });
      const count = $('[data-count]', root); if (count) count.textContent = `${shown} product${shown === 1 ? '' : 's'}`;
      const empty = $('[data-empty]', root); if (empty) empty.hidden = shown > 0;
    };
    const vt = (document as any).startViewTransition;
    if (animate && !reduced && vt) vt.call(document, run); else run();
    $$('[data-filter-division]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterDivision === division)));
    $$('[data-filter-sub]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterSub === sub)));
    if (select) {
      $$<HTMLOptionElement>('option[data-division]', select).forEach((o) => { o.hidden = o.disabled = !!division && o.dataset.division !== division; });
      select.value = sub;
    }
    if (sync) {
      const q = new URLSearchParams();
      if (input?.value) q.set('q', input.value); if (division) q.set('division', division); if (sub) q.set('sub', sub);
      history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : ''));
    }
  }
  $$('[data-filter-division]', root).forEach((b) => b.addEventListener('click', () => { division = b.dataset.filterDivision!; sub = ''; apply(); }));
  $$('[data-filter-sub]', root).forEach((b) => b.addEventListener('click', () => { sub = b.dataset.filterSub!; apply(); }));
  select?.addEventListener('change', () => { sub = select.value; apply(); });
  input?.addEventListener('input', () => apply(false));
  $('[data-reset]', root)?.addEventListener('click', () => { division = sub = ''; if (input) input.value = ''; apply(); });
  $('[data-add-visible]', root)?.addEventListener('click', () => {
    let added = 0;
    cards.filter((c) => !c.hidden).forEach((c) => {
      if (!basket.some((i) => i.id === c.dataset.id) && basket.length < 100) { basket.push({ id: c.dataset.id!, name: $('[data-add]', c)!.dataset.name!, qty: '' }); added++; }
    });
    paint(); toast(added ? `${added} products added to your enquiry` : 'Those products are already in your enquiry');
  });
  if (sync) apply(false);
});

/* ---------- predictive search ---------- */
let productIndex: Promise<{ id: string; name: string; sub: string; division: string }[]> | null = null;
$$('[data-predict]').forEach((box, n) => {
  const input = $<HTMLInputElement>('input', box)!;
  const list = el('ul', { id: `suggest-${n}`, className: 'suggest', hidden: true }); list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', 'Suggestions'); box.append(list);
  Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id }).forEach(([k, v]) => input.setAttribute(k, v));
  let active = -1;
  const close = () => { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const pick = (name: string) => {
    input.value = name; close();
    if (input.hasAttribute('data-search-input')) input.dispatchEvent(new Event('input'));
    else input.form?.requestSubmit();
    close();
  };
  let typing = true;
  input.addEventListener('input', async (e) => {
    typing = e.isTrusted; if (!typing) return;
    const q = input.value.trim().toLowerCase(); if (q.length < 2) return close();
    productIndex ??= fetch('/api/products').then((r) => r.json()).catch(() => { productIndex = null; return []; });
    const hits = (await productIndex!).filter((p) => `${p.name} ${p.sub}`.toLowerCase().includes(q)).slice(0, 6);
    if (input.value.trim().toLowerCase() !== q) return;
    list.replaceChildren(...hits.map((p, i) => {
      const li = el('li', { id: `${list.id}-${i}` }, el('span', { textContent: p.name }), el('small', { textContent: p.sub }));
      li.setAttribute('role', 'option'); li.addEventListener('mousedown', (ev) => { ev.preventDefault(); pick(p.name); }); return li;
    }));
    active = -1; list.hidden = !hits.length; input.setAttribute('aria-expanded', String(!!hits.length));
  });
  input.addEventListener('keydown', (e) => {
    const items = $$('li', list); if (list.hidden || !items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length + (active < 0 && e.key === 'ArrowUp' ? 1 : 0)) % items.length;
      items.forEach((li, i) => li.setAttribute('aria-selected', String(i === active))); input.setAttribute('aria-activedescendant', items[active].id);
    } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick($('span', items[active])!.textContent!); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  input.addEventListener('blur', close);
});

/* ---------- enquiry forms ---------- */
$$<HTMLFormElement>('[data-enquiry]').forEach((form) => {
  const status = $('[data-form-status]', form)!, token = $<HTMLInputElement>('[name="token"]', form)!, files = $<HTMLInputElement>('input[type="file"]', form)!;
  const getToken = async () => { if (!token.value) token.value = (await (await fetch('/api/form-token', { cache: 'no-store' })).json()).token; };
  form.addEventListener('focusin', () => { getToken().catch(() => {}); }, { once: true });
  const errorEl = (f: HTMLElement) => $('.err', f.closest('.field')!);
  const message = (f: HTMLInputElement) => {
    const v = f.validity;
    if (v.valueMissing) return f.type === 'checkbox' ? 'Please confirm to continue.' : 'This field is required.';
    if (v.typeMismatch) return 'Enter a valid email address.';
    if (v.patternMismatch) return 'Enter a valid phone number.';
    return f.validationMessage;
  };
  const check = (f: HTMLInputElement) => {
    const err = errorEl(f); const bad = !f.checkValidity();
    f.setAttribute('aria-invalid', String(bad));
    if (bad) f.setAttribute('aria-describedby', err!.id); else f.removeAttribute('aria-describedby');
    if (err) err.textContent = bad ? message(f) : '';
    return !bad;
  };
  const fields = () => $$<HTMLInputElement>('input:not([type="hidden"]):not([type="file"]):not([name="website"]), select, textarea', form);
  form.noValidate = true;
  form.addEventListener('input', (e) => { const f = e.target as HTMLInputElement; if (f.getAttribute('aria-invalid') === 'true') check(f); });
  const names = $('[data-file-names]', form)!, drop = $('.drop', form)!, idle = names.textContent!;
  const showFiles = () => {
    const list = [...(files.files || [])];
    names.textContent = list.length ? list.map((f) => f.name).join(', ') : idle;
    const bad = list.length > 3 ? 'Attach up to 3 files.' : list.some((f) => f.size > 8 * 1024 * 1024) ? 'Each file must be 8 MB or smaller.'
      : list.reduce((n, f) => n + f.size, 0) > Number(files.dataset.maxTotal || Infinity) ? 'Attachments must be 4 MB or smaller in total.' : '';
    errorEl(files)!.textContent = bad; files.setCustomValidity(bad); return !bad;
  };
  files.addEventListener('change', showFiles);
  ['dragover', 'dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => {
    e.preventDefault(); drop.classList.toggle('over', t === 'dragover');
    if (t === 'drop') { files.files = (e as DragEvent).dataTransfer!.files; showFiles(); }
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); status.textContent = '';
    const bad = fields().filter((f) => !check(f));
    if (!showFiles()) bad.push(files);
    if (bad.length) { status.textContent = 'Please correct the highlighted fields.'; bad[0].focus(); return; }
    const button = $<HTMLButtonElement>('[type="submit"]', form)!, label = $('span', button)!;
    button.disabled = true; label.textContent = 'Sending…';
    try {
      await getToken();
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.retryToken) token.value = '';
        for (const [name, msg] of Object.entries(data.fields || {})) {
          const f = form.elements.namedItem(name) as HTMLInputElement | null;
          if (f && errorEl(f)) { errorEl(f)!.textContent = String(msg); f.setAttribute('aria-invalid', 'true'); }
        }
        throw new Error(data.error || 'The enquiry could not be sent.');
      }
      basket = []; paint();
      const done = el('div', { className: 'success wide', tabIndex: -1 },
        el('h3', { textContent: 'Enquiry received' }),
        el('p', { textContent: 'Your reference number is' }), el('p', { className: 'ref', textContent: data.reference }),
        el('p', { textContent: `Thank you for contacting ${brand.fullName}. Please keep this number for follow-up. Our team will contact you using the details you provided.` }));
      done.setAttribute('role', 'status'); form.replaceWith(done); done.focus();
    } catch (err) {
      status.textContent = err instanceof TypeError ? 'We could not reach the server. Check your connection and try again.' : (err as Error).message;
      button.disabled = false; label.textContent = 'Submit Business Enquiry';
    }
  });
});
paint();

/* ---------- video: lazy, pausable, motion- and data-aware ---------- */
const canVideo = !reduced && !slow;
const userPaused = new WeakSet<HTMLVideoElement>();
function load(v: HTMLVideoElement) {
  if (v.dataset.loaded) return;
  v.dataset.loaded = '1';
  const small = innerWidth < 760 ? '-sm' : '';
  for (const type of ['mp4']) v.append(el('source', { src: `/media/${v.dataset.video}${small}.${type}`, type: `video/${type}` }));
  v.muted = true;
  v.addEventListener('playing', () => v.classList.add('ready'), { once: true });
  v.load();
}
const play = (v: HTMLVideoElement) => { if (!userPaused.has(v)) { load(v); v.play().catch(() => {}); } };
if (canVideo) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target as HTMLVideoElement; if (e.isIntersecting) play(v); else v.pause();
  }), { rootMargin: '120px' });
  $$<HTMLVideoElement>('video[data-video]').forEach((v) => {
    const tile = v.closest('[data-preview]');
    if (tile) { // bento previews: only on hover / focus with a fine pointer
      if (!fine) return;
      const on = () => play(v), off = () => { v.pause(); v.classList.remove('ready'); };
      const resume = () => v.classList.toggle('ready', v.readyState > 2);
      tile.addEventListener('mouseenter', () => { on(); resume(); }); tile.addEventListener('mouseleave', off);
      tile.addEventListener('focusin', () => { on(); resume(); }); tile.addEventListener('focusout', off);
      v.addEventListener('playing', () => v.classList.add('ready'));
      return;
    }
    // hero waits for the page so the poster stays the largest paint
    const start = () => io.observe(v);
    if (v.hasAttribute('data-hero-video') && document.readyState !== 'complete') addEventListener('load', start, { once: true }); else start();
  });
  $$<HTMLButtonElement>('[data-video-toggle]').forEach((b) => {
    const v = $<HTMLVideoElement>('video', b.parentElement!.matches('.statement-pin, .dhero-media') ? b.parentElement! : b.closest('section')!)!;
    b.hidden = false;
    b.addEventListener('click', () => {
      const pause = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(pause)); b.setAttribute('aria-label', pause ? 'Play background video' : 'Pause background video');
      if (pause) { userPaused.add(v); v.pause(); } else { userPaused.delete(v); play(v); }
    });
  });
}

/* ---------- scroll reveals ---------- */
if (!reduced && 'IntersectionObserver' in window) {
  const targets = [...$$('[data-reveal]'), ...$$('[data-stagger] > *')];
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px' });
  targets.forEach((t) => {
    const r = t.getBoundingClientRect();
    if (r.top < innerHeight * 0.9) return;
    t.classList.add('pre'); requestAnimationFrame(() => t.classList.add('reveal'));
    // clipped elements report no intersection area, so watch their parent
    if (t.getAttribute('data-reveal') === 'mask') {
      const mo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { t.classList.remove('pre'); mo.disconnect(); } }, { rootMargin: '0px 0px -6% 0px' });
      mo.observe(t.parentElement!);
    } else io.observe(t);
  });
}

/* ---------- trade map ---------- */
$$('[data-map]').forEach((map) => {
  if (!reduced) {
    map.classList.add('armed');
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { map.classList.add('in'); o.disconnect(); } }, { threshold: 0.3 }).observe(map);
  }
  const paths = $$('.map-routes path', map);
  $$('[data-route]', map.parentElement!).forEach((li) => {
    const on = () => { map.classList.add('focus'); paths.forEach((p) => p.classList.toggle('hi', p.getAttribute('data-group') === li.dataset.route)); };
    const off = () => { map.classList.remove('focus'); paths.forEach((p) => p.classList.remove('hi')); };
    li.addEventListener('mouseenter', on); li.addEventListener('focus', on); li.addEventListener('mouseleave', off); li.addEventListener('blur', off);
  });
});

/* ---------- scroll-linked sections ---------- */
const hs = $('[data-hscroll]'), track = hs && $('[data-track]', hs);
const timeline = $('[data-timeline]');
const statement = $('[data-statement]');
const parallax = reduced ? [] : $$('[data-parallax]');
const pinQuery = matchMedia('(min-width: 981px) and (min-height: 640px) and (hover: hover)');
let travel = 0, phrase = -1;

function layout() {
  if (hs && track) {
    const pin = pinQuery.matches && !reduced;
    hs.classList.toggle('pinned', pin);
    track.style.transform = ''; hs.style.height = '';
    if (pin) { travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth); hs.style.height = `${innerHeight + travel}px`; }
  }
  onScroll();
}
function onScroll() {
  onNavScroll();
  if (hs && track && hs.classList.contains('pinned')) {
    const x = Math.min(travel, Math.max(0, -hs.getBoundingClientRect().top));
    track.style.transform = `translate3d(${-x}px,0,0)`;
  }
  if (timeline && !reduced) {
    const r = timeline.getBoundingClientRect();
    timeline.style.setProperty('--p', String(Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height))));
  }
  if (statement?.classList.contains('animated')) {
    const r = statement.getBoundingClientRect();
    const p = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)));
    const i = Math.floor(p * 4);
    if (i !== phrase) {
      phrase = i;
      $$('[data-phrase]', statement).forEach((n) => n.classList.toggle('on', Number(n.dataset.phrase) === i));
      const v = $<HTMLVideoElement>('video', statement)!;
      if (v.readyState > 0 && !userPaused.has(v)) v.currentTime = [0, 2.6, 5.2, 7.8][i] + 0.7; // cut with the words
    }
  }
  parallax.forEach((n) => {
    const r = n.parentElement!.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) n.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -Number(n.dataset.parallax)}px,0)`;
  });
}
if (statement && !reduced) statement.classList.add('animated');
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
addEventListener('resize', layout);
addEventListener('load', layout);
layout();

if (hs && track) {
  $$('[data-hs]', hs).forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.hs) * Math.min(460, innerWidth * 0.8), behavior: reduced ? 'auto' : 'smooth' })));
}

/* ---------- magnetic CTAs (desktop only) ---------- */
if (fine && !reduced) $$('[data-magnetic]').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
  });
  b.addEventListener('pointerleave', () => (b.style.transform = ''));
});

// Mosaic without cropping. The wall is a stack of blocks; each block is a small tree of
// rows and columns whose sizes are solved exactly from the photos' aspect ratios.
(() => {
  const wall = document.getElementById('film');
  const links = [...wall.querySelectorAll('a')];
  const photos = links.map(el => ({ el, r: +el.dataset.r }));

  // Tree: a number is a photo slot, {row: []} is side by side, {col: []} is stacked.
  const row = (...row) => ({ row }), col = (...col) => ({ col });
  const T = {
    wide: [
      row(col(0, 1), 2, col(3, 4)),
      row(0, col(1, row(2, 3))),
      row(col(row(0, 1), 2), 3),
      row(col(0, 1), col(2, 3, 4), 5),
      row(0, col(1, 2), col(3, 4)),
      row(col(0, 1), col(2, 3), 4),
      row(col(0, row(1, 2)), col(row(3, 4), 5)),
      row(col(0, 1, 2), 3, col(4, 5)),
      row(col(0, row(1, 2)), col(3, 4), 5),
      row(col(row(0, 1), 2), col(3, row(4, 5))),
    ],
    medium: [
      row(0, col(1, 2)), row(col(0, 1), 2), row(col(0, row(1, 2)), 3), row(0, col(row(1, 2), 3)),
    ],
    narrow: [row(0, 1), row(0, col(1, 2)), row(col(0, 1), 2), 0],
  };
  const slots = t => typeof t === 'number' ? 1 : (t.row || t.col).reduce((n, c) => n + slots(c), 0);

  // Every subtree's width is linear in its height: w = a*h + b.
  function solve(t, p, gap) {
    if (typeof t === 'number') return { p: p[t], a: p[t].r, b: 0 };
    const kids = (t.row || t.col).map(c => solve(c, p, gap));
    const gaps = gap * (kids.length - 1);
    if (t.row) return { row: kids, a: kids.reduce((s, k) => s + k.a, 0), b: kids.reduce((s, k) => s + k.b, gaps) };
    const a = 1 / kids.reduce((s, k) => s + 1 / k.a, 0);
    return { col: kids, a, b: a * (kids.reduce((s, k) => s + k.b / k.a, 0) - gaps) };
  }
  function place(n, x, y, w, h, gap, out) {
    if (n.p) return void out.push({ p: n.p, x, y, w, h });
    for (const k of n.row || n.col) {
      if (n.row) { const kw = k.a * h + k.b; place(k, x, y, kw, h, gap, out); x += kw + gap; }
      else { const kh = (w - k.b) / k.a; place(k, x, y, w, kh, gap, out); y += kh + gap; }
    }
  }

  // Block cost: photos near the target size, none tiny, and no template twice in a row. Plain rows
  // and even grids are left out of T on purpose.
  function layout(W, gap) {
    const kind = W >= 1000 ? 'wide' : W >= 560 ? 'medium' : 'narrow';
    const target = W * { wide: .27, medium: .4, narrow: .62 }[kind];
    const left = photos.slice(), boxes = [], used = [];
    let y = 0;
    while (left.length) {
      let best = null;
      const pool = left.slice(0, 7);
      const options = T[kind].filter(t => slots(t) <= left.length);
      const fits = options.length ? options : [row(...left.keys())];
      for (const t of fits) {
        const n = slots(t);
        // Leaving a couple of stragglers would make a poor last block.
        const rest = left.length - n, tail = rest && !T[kind].some(u => slots(u) <= rest) ? 4 : 0;
        const again = used.at(-1) === t ? 1.5 : used.at(-2) === t ? .7 : used.at(-3) === t ? .3 : 0;
        for (let tries = 0; tries < 160; tries++) {
          const idx = pick(pool.length, n, tries);
          const tree = solve(t, idx.map(i => pool[i]), gap), h = (W - tree.b) / tree.a, out = [];
          place(tree, 0, y, W, h, gap, out);
          let cost = tail + again + (idx.includes(0) ? 0 : 1) + idx.reduce((s, i) => s + i, 0) * .04;
          for (const b of out) {
            const size = Math.sqrt(Math.max(b.w, 1) * Math.max(b.h, 1)) / target;
            cost += (Math.log(size) ** 2 * 2 + (size < .6 ? 3 : 0) + (b.w < 20 || b.h < 20 ? 99 : 0)) / n;
          }
          if (h > innerHeight * 1.15) cost += (h / innerHeight - 1.15) * 2;
          if (!best || cost < best.cost) best = { cost, t, h, out, idx };
        }
      }
      boxes.push(...best.out);
      used.push(best.t);
      best.idx.sort((a, b) => b - a).forEach(i => left.splice(i, 1));
      y += best.h + gap;
    }
    return { boxes, height: y - gap };
  }
  // Repeatable pseudo-random choice of n photos out of the first m; try 0 keeps the order.
  function pick(m, n, seed) {
    const a = [...Array(m).keys()];
    if (seed) for (let i = 0, s = seed * 7919; i < n; i++) {
      s = (s * 48271 + 11) % 2147483647;
      const j = i + s % (m - i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  }

  let last = 0, order = links;
  function render() {
    const W = wall.clientWidth;
    if (!W || W === last) return;
    last = W;
    const gap = parseFloat(getComputedStyle(wall).columnGap) || 12;
    const { boxes, height } = layout(W, gap);
    wall.classList.add('laid');
    wall.style.height = height + 'px';
    for (const { p, x, y, w, h } of boxes) {
      Object.assign(p.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      p.el.firstElementChild.sizes = Math.ceil(w) + 'px';
    }
    // Keep keyboard and viewer order the same as what is on the wall.
    order = boxes.map(b => b.p.el);
    if (order.some((el, i) => wall.children[i] !== el)) wall.append(...order);
  }
  new ResizeObserver(render).observe(wall);
  render();

  // Click to enlarge; arrow keys step, Escape or click closes.
  const view = document.getElementById('film-view'), big = view.firstElementChild;
  let at = 0;
  const show = i => {
    at = (i + order.length) % order.length;
    const el = order[at], thumb = el.firstElementChild, { r, w } = el.dataset;
    // The gallery copy shows at once; the browser then loads the size this screen needs.
    big.removeAttribute('srcset');
    big.style.cssText = `--r:${r};--w:${w}px;background-image:url("${thumb.currentSrc || thumb.src}")`;
    big.sizes = Math.ceil(Math.min(innerWidth * .94, innerHeight * .94 * r, w)) + 'px';
    big.srcset = `${thumb.srcset}, ${el.href} ${w}w`;
    big.alt = thumb.alt;
  };
  wall.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(order.indexOf(a));
    view.showModal();
  });
  view.addEventListener('click', () => view.close());
  view.addEventListener('close', () => { big.removeAttribute('srcset'); big.style.backgroundImage = ''; order[at].focus(); });
  view.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); show(at + d); }
  });
})();

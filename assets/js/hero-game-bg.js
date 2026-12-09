(() => {
  'use strict';

  const canvas = document.querySelector('.hero-canvas');
  const hero = canvas?.closest('.hero');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !hero) return;

  const toggle = hero.querySelector('.hero-motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#555cb6', '#774ac0', '#dc597f', '#437cce', '#353f70'];
  const pieces = [];
  const sparks = [];
  const random = (min, max) => min + Math.random() * (max - min);
  let width = 0;
  let height = 0;
  let limit = 0;
  let size = 1;
  let nextKind = 0;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let spawnIn = 0;
  let lastPointer = -Infinity;
  let inView = true;
  let paused = false;

  function addPiece(x, y, launch = false) {
    if (pieces.length >= limit) pieces.shift();
    const kind = nextKind++ % 5;
    const radius = random(12, 19) * size;
    pieces.push({
      kind, radius, x: x ?? random(radius, width - radius), y: y ?? -radius * 2,
      vx: random(-16, 16), vy: launch ? -38 : random(26, 46),
      phase: random(0, Math.PI * 2), turn: random(-.55, .55),
      number: [2, 4, 8][Math.floor(random(0, 3))], dark: Math.random() < .5,
      age: 0, pop: launch ? .48 : 0, merged: false, landed: false
    });
  }

  function burst(x, y, count, color = '#fff') {
    for (let i = 0; i < count && sparks.length < (size < 1 ? 36 : 64); i++) {
      const angle = random(0, Math.PI * 2);
      const speed = random(22, 88);
      const life = random(.28, .65);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life, duration: life, radius: random(1.5, 3.8) * size, color, star: i % 3 === 0 });
    }
  }

  function disc(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function polygon(points, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawPiece(piece) {
    const r = piece.radius * (1 + piece.pop * .35);
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(Math.sin(piece.phase + elapsed * 1.2) * piece.turn);
    const color = colors[piece.kind];
    switch (piece.kind) {
      case 0: // Reversi
        disc(0, 2, r, '#414974');
        disc(0, 0, r * .88, piece.dark ? '#303953' : '#fff');
        disc(-r * .25, -r * .25, r * .15, piece.dark ? '#828eb0' : '#d0dbef');
        break;
      case 1: // Dungeon gem
        polygon([[0, -r], [r, -r * .18], [0, r], [-r, -r * .18]], color);
        polygon([[0, -r], [r, -r * .18], [0, r * .1], [-r, -r * .18]], '#aa93ee');
        break;
      case 2: // Fruit
        disc(0, r * .12, r * .87, color);
        disc(-r * .32, -r * .15, r * .18, '#ffe0b4');
        polygon([[0, -r * .57], [r * .21, -r], [r * .71, -r * 1.05], [r * .46, -r * .68]], '#358066');
        break;
      case 3: // Number tile
        ctx.beginPath();
        ctx.roundRect(-r, -r, r * 2, r * 2, r * .28);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${r * 1.45}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(piece.number, 0, 0);
        break;
      case 4: // Cat
        polygon([[-r * .9, 0], [-r * .94, -r], [-r * .22, -r * .53],
          [r * .22, -r * .53], [r * .94, -r], [r * .9, 0]], color);
        disc(0, r * .12, r * .91, color);
        disc(-r * .33, r * .06, r * .08, '#fff');
        disc(r * .33, r * .06, r * .08, '#fff');
        break;
    }
    ctx.restore();
  }

  function drawStack() {
    const cycle = elapsed % 24 / 4;
    const layer = Math.floor(cycle);
    const progress = cycle - layer;
    const base = width * .87;
    const blockHeight = 13 * size;
    ctx.fillStyle = '#606ec3';
    for (let i = 0; i <= layer; i++) {
      const length = (91 - i * 9) * size;
      const x = base - length / 2;
      const y = height * .94 - (i + 1) * blockHeight;
      const slide = i === layer ? Math.cos(progress * Math.PI * .5) ** 2 * (i % 2 ? 1 : -1) * 90 * size : 0;
      ctx.globalAlpha = (i === layer ? .32 : .41) * Math.min(1, (6 - cycle) * 3, cycle * 4);
      ctx.beginPath();
      ctx.roundRect(x + slide, y, length, blockHeight - 2, 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function updatePieces(dt) {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.age += dt;
      p.pop = Math.max(0, p.pop - dt * 1.8);
      if (!p.landed) {
        p.vy = Math.min(58, p.vy + 46 * dt);
        p.x += (p.vx + Math.sin(p.phase + elapsed * 1.8) * 13) * dt;
        p.y += p.vy * dt;
        if (p.x < p.radius || p.x > width - p.radius) {
          p.x = Math.max(p.radius, Math.min(width - p.radius, p.x));
          p.vx *= -.85;
        }
        const floor = height * .91 - p.radius;
        if (p.y >= floor && p.vy > 0) {
          p.y = floor;
          burst(p.x, p.y, 8, colors[p.kind]);
          if (!p.merged && Math.random() < .42) {
            p.landed = true;
            p.merged = true;
            p.radius *= 1.2;
            p.pop = .7;
            p.age = 0;
          } else {
            pieces.splice(i, 1);
          }
        }
      } else if (p.age > .65) {
        pieces.splice(i, 1);
      }
    }

    for (let i = 0; i < pieces.length; i++) {
      const a = pieces[i];
      if (a.merged || a.y < 0 || a.age < .55) continue;
      for (let j = i + 1; j < pieces.length; j++) {
        const b = pieces[j];
        if (b.merged || b.y < 0 || b.age < .55) continue;
        const reach = (a.radius + b.radius) * .78;
        if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 >= reach ** 2) continue;
        a.x = (a.x + b.x) / 2;
        a.y = (a.y + b.y) / 2;
        a.radius *= 1.25;
        a.merged = true;
        a.pop = .8;
        if (a.kind === 3) a.number = a.number === 8 ? 2 : a.number * 2;
        pieces.splice(j, 1);
        burst(a.x, a.y, 9, colors[a.kind]);
        break;
      }
    }
  }

  function paint(dt) {
    ctx.clearRect(0, 0, width, height);
    drawStack();
    for (const piece of pieces) drawPiece(piece);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 65 * dt;
      ctx.globalAlpha = s.life / s.duration;
      if (s.star) {
        const { x, y, radius: r } = s;
        polygon([[x, y - r * 2], [x + r * .5, y - r * .5], [x + r * 2, y],
          [x + r * .5, y + r * .5], [x, y + r * 2], [x - r * .5, y + r * .5],
          [x - r * 2, y], [x - r * .5, y - r * .5]], s.color);
      } else {
        disc(s.x, s.y, s.radius, s.color);
      }
    }
    ctx.globalAlpha = 1;
  }

  function active() {
    return width > 0 && height > 0 && inView && !document.hidden && !paused && !reducedMotion.matches;
  }

  function animate(time) {
    const dt = previous ? Math.min((time - previous) / 1000, .033) : 0;
    previous = time;
    elapsed += dt;
    spawnIn -= dt;
    if (spawnIn <= 0) {
      if (pieces.length < limit) addPiece();
      spawnIn = random(.65, 1.1) / size;
    }
    updatePieces(dt);
    paint(dt);
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    toggle.hidden = reducedMotion.matches;
    if (active()) {
      if (!frame) frame = requestAnimationFrame(animate);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      width = height = 0;
      syncMotion();
      return;
    }
    const scaleX = rect.width / width;
    const scaleY = rect.height / height;
    const initial = !width || !height;
    const previousSize = size;
    width = rect.width;
    height = rect.height;
    size = width < 600 ? .72 : 1;
    limit = width < 600 ? 8 : 16;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

    if (initial) {
      pieces.length = 0;
      sparks.length = 0;
      for (let i = 0; i < limit - 2; i++) addPiece(width * (i + .5) / (limit - 2), random(5, height * .83));
    } else {
      pieces.length = Math.min(pieces.length, limit);
      for (const item of [...pieces, ...sparks]) {
        item.x *= scaleX;
        item.y *= scaleY;
        item.radius *= size / previousSize;
      }
    }

    paint(0);
    syncMotion();
  }

  function interact(event, launch) {
    if (!active() || event.target.closest('a, button')) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    burst(x, y, launch ? 12 : 4, launch ? '#6256ac' : '#fff');
    if (launch) addPiece(x, y, true);
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || event.timeStamp - lastPointer < 65) return;
    lastPointer = event.timeStamp;
    interact(event, false);
  }, { passive: true });
  hero.addEventListener('click', event => {
    if (event.detail) interact(event, true);
  });
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? '背景を再生' : '背景を一時停止';
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', resize);
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(hero);
  resize();
})();

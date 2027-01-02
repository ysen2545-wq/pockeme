(() => {
  'use strict';
  const root = document.getElementById('pockeme-recommend-root');
  if (!root || root.shadowRoot) return;

  // One entry per play link on the portal, including the crossword collection.
  function game(slug, isNew, popularity, url, icon, title_ja, title_en, desc_ja, desc_en) {
    return { slug, isNew, popularity, url, icon, title_ja, title_en, desc_ja, desc_en };
  }
  const games = [
    game('balance-tower', true, 4, '/games/balance-tower/', '⚖️', 'おっとっと！タワー', 'OTTOTTO! TOWER', '重心を狙って、倒さず高く積もう！', 'Time your drops and keep the tower balanced!'),
    game('3-shoku-tsumire', true, 4, '/games/3-shoku-tsumire/', '🟩', '３色つみれ', 'Three-Color Tsumire', '同じ色を縦に3つ積もう。', 'Stack three of one color vertically.'),
    game('money-catch-gate', true, 9, '/games/money-catch-gate/', '💰', 'マネーキャッチ・ゲート', 'Money Catch Gate', '爆弾を避けてお金を集めよう。', 'Catch cash and dodge bombs.'),
    game('ot-jump', false, 4, '/ot-jump/', '🏃', 'ワンタップ・ジャンプ', 'One Tap Jump', 'ジャンプでマラソン完走に挑戦！', 'Jump your way through a marathon.'),
    game('keyopen', false, 9, '/games/keyopen/', '🔐', 'カギを開けろ', 'Unlock the Lock', '光の針を点で止めよう。', 'Stop the needle on the dot.'),
    game('crossword', true, 9, '/games/crossword/', '✏️', 'Pockeme クロスワード', 'Pockeme Crosswords', 'ことば、なぞなぞ、一般常識、日本の地理、四字熟語の5作品。', 'Explore wordplay, riddles, general knowledge, Japanese geography and idioms.'),
    game('achichi', false, 4, '/games/achichi/', '🌱', 'Achichi', 'Achichi', '小さな胚を育てて進化を見守ろう。', 'Raise a tiny creature and watch it evolve.'),
    game('dennou-kaisen', false, 4, '/dennou-kaisen/', '🚢', '電脳海戦', 'Cyber Naval Warfare', 'レーダーで敵を探して艦隊を指揮。', 'Track enemies and command your fleet.'),
    game('unchi-buriburi', false, 4, '/unchi-buriburi/', '💩', '絶叫！うんちブリブリ', 'Poop Panic!', '左右に揺れるうんちをよけよう！', 'Dodge the wobbling poop!'),
    game('grid-duel', false, 9, '/games/grid-duel/', '⚡', '光路 / GRID DUEL', 'GRID DUEL', '光の軌跡で相手の道をふさごう。', 'Trap your rival with a trail of light.'),
    game('cat-merge', false, 4, '/games/cat-merge/', '🐱', 'Cat-merge', 'Cat-merge', '同じ猫を合体させて新しい猫を発見！', 'Merge matching cats to discover new ones.'),
    game('merge-puzzle', false, 4, '/games/merge-puzzle/', '🔢', 'マージパズル', 'Merge Puzzle', '同じ数字を合わせて2048を目指そう。', 'Combine tiles to reach 2048.'),
    game('stack-shift', false, 9, '/games/stack-shift/', '🏗️', 'STACK SHIFT', 'STACK SHIFT', 'タイミングよく重ねて高い塔を作ろう。', 'Time each drop to build a taller tower.'),
    game('fruit-drop', false, 4, '/games/fruit-drop/', '🍉', '果実ドロップ', 'Fruit Drop', '同じ果物をぶつけて大きくしよう。', 'Drop matching fruit to grow bigger fruit.'),
    game('yoiyami-dungeon', false, 4, '/games/yoiyami-dungeon/', '🗡️', '宵闇の迷宮', 'Twilight Dungeon', '3×3の迷宮で次の一手を選ぼう。', 'Plan each move in a 3×3 dungeon.'),
    game('quick-reversi', false, 9, '/games/quick-reversi/', '⚪', 'クイックリバーシ', 'Pockeme Quick Reversi', '6×6の盤面で手軽に対局！', 'Flip discs in a quick 6×6 match.')
  ];

  const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  const aliases = { 'chishiki-biyori-3': 'crossword', 'chishiki-biyori-2': 'crossword', reversi: 'quick-reversi', yoiyami: 'yoiyami-dungeon' };
  const name = path.split('/').pop().replace(/-guide$/, '');
  const current = games.find(g => (path + '/').startsWith(g.url)) ||
    games.find(g => g.slug === (aliases[name] || name));
  if (!current) return;
  const pool = games.filter(g => g !== current);
  const picks = [];
  function draw(slot, candidates) {
    if (!candidates.length) return;
    const weight = g => slot === 'popular' ? g.popularity : 1;
    const total = candidates.reduce((sum, g) => sum + weight(g), 0);
    let ticket = Math.random() * total;
    for (const g of candidates) {
      ticket -= weight(g);
      if (ticket < 0) {
        picks.push({ game: g, slot });
        pool.splice(pool.indexOf(g), 1);
        return;
      }
    }
  }
  const releases = pool.filter(g => g.isNew);
  if (releases.length) draw('new', releases);
  else draw('popular', pool);
  draw('popular', pool);
  draw('random', pool);

  // Keep the crossword board centered in its original full-height first row.
  if (/^\/games\/chishiki-biyori-[23]$/.test(path) || /^\/games\/crossword\/vol[123](\/|$)/.test(path)) {
    const layout = document.createElement('style');
    layout.textContent = 'body.pockeme-rec-crossword{overflow-y:auto;grid-template-columns:minmax(0,1fr);grid-template-rows:100vh auto;grid-template-rows:100dvh auto}';
    document.head.append(layout);
    document.body.classList.add('pockeme-rec-crossword');
  }

  const shadow = root.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    :host{display:block;grid-column:1/-1;width:min(760px,calc(100% - 24px));min-width:0;margin:28px auto}
    .pockeme-rec-panel{background:#101c31;color:#f4f8ff;padding:18px 12px 6px;border-radius:20px;
      font:15px/1.5 system-ui,sans-serif;text-align:left;letter-spacing:normal;overflow-wrap:anywhere}
    .pockeme-rec-heading{font-size:18px;margin:0 4px 14px}
    .pockeme-rec-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .pockeme-rec-card{display:flex;flex-direction:column;gap:7px;padding:14px;background:#1c304b;
      color:inherit;text-decoration:none;border:1px solid #365170;border-radius:14px}
    .pockeme-rec-card:is(:hover,:focus-visible){background:#243e60;border-color:#65f0d2}
    .pockeme-rec-top{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:2px}
    .pockeme-rec-icon{font-size:28px}
    .pockeme-rec-badge-new,.pockeme-rec-badge-pop{margin-left:auto;padding:3px 7px;border-radius:10px;
      font:800 11px/1.4 system-ui,sans-serif;letter-spacing:.03em}
    .pockeme-rec-badge-new{background:#65f0d2;color:#102538}
    .pockeme-rec-badge-pop{background:#ffcd78;color:#482908}
    .pockeme-rec-desc{font-size:13px;color:#c5d4ea;margin-bottom:6px}
    .pockeme-rec-play{margin-top:auto;background:#65f0d2;color:#102538;text-align:center;border-radius:20px;padding:8px;font-weight:800}
    .pockeme-rec-home{display:block;text-align:center;padding:15px 0;color:#c2e6ff;font-size:14px}
    @media(max-width:620px){
      .pockeme-rec-list{grid-template-columns:repeat(3,44%);overflow-x:auto;scroll-snap-type:x proximity;padding:3px}
      .pockeme-rec-card{padding:10px;scroll-snap-align:start}
    }`;
  shadow.append(style);
  function add(parent, tag, part, text = '') {
    const el = document.createElement(tag);
    el.className = 'pockeme-rec-' + part;
    el.textContent = text;
    parent.append(el);
    return el;
  }
  const panel = add(shadow, 'section', 'panel');
  const heading = add(panel, 'h2', 'heading');
  const list = add(panel, 'div', 'list');
  const cards = picks.map(({ game: g, slot }) => {
    const link = add(list, 'a', 'card');
    link.href = g.url;
    link.addEventListener('click', () => {
      window.dataLayer?.push?.({
        event: 'select_recommend_game', from_game: current.slug, to_game: g.slug, slot_type: slot
      });
    });
    const top = add(link, 'div', 'top');
    add(top, 'span', 'icon', g.icon).setAttribute('aria-hidden', 'true');
    if (slot === 'new') add(top, 'span', 'badge-new', 'NEW');
    const popular = slot === 'popular' && add(top, 'span', 'badge-pop');
    const title = add(link, 'strong', 'title');
    const desc = add(link, 'span', 'desc');
    const play = add(link, 'span', 'play');
    return lang => {
      if (popular) popular.textContent = lang === 'en' ? 'POPULAR' : '人気';
      title.textContent = g['title_' + lang];
      desc.textContent = g['desc_' + lang];
      play.textContent = lang === 'en' ? 'PLAY ▶' : '遊ぶ ▶';
    };
  });
  const home = add(panel, 'a', 'home');
  home.href = '/';
  const key = 'pockeme_lang';
  function sync() {
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    const lang = /^en\b/i.test(saved || document.documentElement.lang) ? 'en' : 'ja';
    if (panel.lang === lang) return;
    panel.lang = lang;
    heading.textContent = lang === 'en' ? 'MORE GAMES TO PLAY' : '次に遊ぶおすすめゲーム';
    home.textContent = lang === 'en' ? '◀ Back to Top' : '◀ ゲーム一覧（トップ）へ戻る';
    cards.forEach(update => update(lang));
  }
  sync();
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) sync(); });
  window.addEventListener('pageshow', sync);
  document.addEventListener('click', e => {
    if (e.target.closest?.('button,[data-lang],[role="button"]')) setTimeout(sync, 0);
  }, true);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();

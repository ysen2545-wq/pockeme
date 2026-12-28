(() => {
  const key = 'pockeme_crossword_daily';
  const volumes = [
    ['crossword/vol1', 'カナ日和', 'Kana Days'],
    ['crossword/vol2', 'ひらめきパズル', 'Riddle Crosswords'],
    ['crossword/vol3', 'ちしき日和', 'Chishiki Biyori'],
    ['chishiki-biyori-2', 'ちしき日和2', 'Chishiki Biyori 2'],
    ['chishiki-biyori-3', 'ちしき日和3', 'Chishiki Biyori 3']
  ];
  // Fixed permutation of [volume, stage number or numeric JSON id].
  // Only the selected game needs to load the actual boards and clues.
  const rotation = [
    [1,3],[4,2],[2,1],[5,3],[3,2],[1,5],[2,4],[4,1],[1,2],[3,1],
    [5,2],[2,3],[1,1],[4,3],[2,5],[3,3],[1,4],[5,1],[2,2]
  ];
  const dayMs = 86400000;
  const jst = () => Date.now() + 9 * 3600000;
  const iso = day => new Date(day * dayMs).toISOString().slice(0,10);
  const today = () => Math.floor(jst() / dayMs);
  const card = document.querySelector('[data-daily]');
  const player = !card && new URLSearchParams(location.search).get('mode') === 'daily';
  if (!card && !player) return;

  let day, date, stamp, volume, number, path, timer, badge;
  const language = document.querySelector('header label select') && document.querySelector('#game-guide') || document.documentElement;
  const t = (ja,en) => language.lang === 'en' ? en : ja;
  let fallback = [];
  function record(clear = false) {
    let dates = fallback;
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(stored?.dates)) dates = stored.dates;
    } catch {}
    const set = new Set([...dates,...fallback]);
    if (clear) set.add(date);
    let streak = 0;
    const end = set.has(date) ? day : day - 1;
    while (set.has(iso(end - streak))) streak++;
    if (clear) {
      fallback = [...set].sort();
      try { localStorage.setItem(key, JSON.stringify({dates:fallback,streak})); } catch {}
    }
    return {done:set.has(date),streak};
  }
  function render() {
    if (badge) badge.textContent = t('今日の1問 ','Daily ') + stamp;
    if (!card) return;
    const {done,streak} = record();
    const hub = card.dataset.daily === 'hub';
    const series = volumes[volume-1];
    card.href = path;
    if (card.dataset.daily === 'link') return;
    card.replaceChildren();
    if (hub) {
      const tag = document.createElement('small');
      tag.textContent = 'Vol.' + volume + '　' + t(series[1],series[2]);
      card.append(tag);
    }
    const title = hub ? t('【'+stamp+'限定】今日の1問に挑戦！','Play today’s crossword ('+stamp+')')
                      : t('今日のクロスワード（'+stamp+'）','Daily Crossword ('+stamp+')');
    card.append(title + ' →');
    if (done) {
      const status = document.createElement('span');
      status.textContent = t('本日の問題クリア済み！（連続'+streak+'日達成中）','Cleared today! '+streak+'-day streak');
      card.append(status);
    }
  }
  function refresh() {
    if (player && day !== undefined && day !== today()) {
      location.reload();
      return;
    }
    day = today();
    date = iso(day);
    stamp = date.slice(5).replace('-','/');
    const offset = day - Date.UTC(2026,0,1) / dayMs;
    [volume,number] = rotation[((offset % rotation.length)+rotation.length)%rotation.length];
    path = '/games/' + volumes[volume-1][0] + '/?mode=daily';
    render();
    clearTimeout(timer);
    timer = setTimeout(refresh, Math.max(1,(day+1)*dayMs-jst()));
  }
  refresh();
  addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  addEventListener('storage',refresh);
  new MutationObserver(render).observe(language,{attributes:true,attributeFilter:['lang']});
  if (!player) return;
  if (location.pathname.replace(/index\.html$/,'') !== path.split('?')[0]) {
    location.replace(path);
    return;
  }

  const menu = document.querySelector('header select');
  badge = document.createElement('strong');
  badge.style.cssText = 'font-size:clamp(10px,3vw,14px);text-align:center;line-height:1.25';
  if (menu.id === 'choose') menu.before(badge);
  else menu.parentElement.replaceChildren(badge,menu);
  menu.style.display = 'none';
  menu.disabled = true;
  render();
  window.crosswordDaily = {
    metadata: {
      ja: ['今日の1問｜毎日更新の無料クロスワード・脳トレパズル - pockeme', '日本時間の午前0時に更新する無料クロスワード。全5作品19問から毎日1問が登場します。スマホのフリック入力や文字選択で、スキマ時間に手軽に脳トレ。登録不要で連続クリア記録に挑戦でき、結果はXでシェアできます。'],
      en: ['Daily Crossword – A Free Japanese Puzzle Every Day - pockeme', 'Play one of 19 Japanese crosswords each day. The puzzle changes at midnight in Japan. Build a streak and share your result on X.']
    },
    number, suffix: ':daily:' + date + ':', t,
    finish(container) {
      if (day !== today()) return refresh();
      const {streak} = record(true);
      const link = document.createElement('a');
      link.className = 'action';
      link.style.cssText = 'display:block;text-align:center;padding:12px;border-radius:14px;background:#132337;color:white;font-size:14px;text-decoration:none';
      link.textContent = t('Xで結果をシェア','Share results on X');
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.href = 'https://twitter.com/intent/tweet?' + new URLSearchParams({
        text:t('pockeme「今日のクロスワード（'+stamp+'）」をクリア！連続'+streak+'日達成中✨ #pockeme #クロスワード',
          'Cleared pockeme "Daily Crossword ('+stamp+')"! '+streak+'-day streak✨ #pockeme #Crossword'),
        url:location.origin + path
      });
      container.append(link);
    }
  };
})();

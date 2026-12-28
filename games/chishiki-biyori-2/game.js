'use strict';
const $ = selector => document.querySelector(selector);
const board = $('#board'), modal = $('dialog'), content = $('article');
const rows = ['アイウエオ','カキクケコ','サシスセソ','タチツテト','ナニヌネノ','ハヒフヘホ','マミムメモ','ヤユヨ','ラリルレロ','ワヲンー'];
const marks = {
  '゛':['ウカキクケコサシスセソタチツテトハヒフヘホ','ヴガギグゲゴザジズゼゾダヂヅデドバビブベボ'],
  '゜':['ハヒフヘホ','パピプペポ'],
  '小':['アイウエオツヤユヨワカケ','ァィゥェォッャュョヮヵヶ']
};
const alphabet = rows.join('') + Object.values(marks).flat().join('');
const directions = ['across','down'];

// Number starts in reading order. Both directions share the same start number.
function validate(p) {
  function requireData(ok, reason) {
    if (!ok) throw new Error(p.id + ' / ' + reason);
  }
  const n = p.size;
  requireData([p.id,p.title,p.theme,p.difficulty].every(x=>typeof x==='string' && x.trim()), 'metadata');
  requireData(Number.isInteger(n) && n>=2 && Array.isArray(p.grid) && p.grid.length===n &&
    p.grid.every(r=>typeof r==='string' && r.length===n && [...r].every(c=>c==='■'||alphabet.includes(c))), 'grid');
  const solution = p.grid.join('');
  const white = i => !!solution[i] && solution[i]!=='■';
  const words = [], numbers = {};
  let num = 0;
  for (let i=0;i<solution.length;i++) {
    if (!white(i)) continue;
    for (const dir of directions) {
      const step = dir==='across' ? 1 : n;
      const offset = dir==='across' ? i%n : Math.floor(i/n);
      if (offset && white(i-step)) continue;
      const cells = [];
      for (let j=0;j<n-offset && white(i+j*step);j++) cells.push(i+j*step);
      if (cells.length<2) continue;
      numbers[i] ??= ++num;
      const number = numbers[i];
      const pair = p[dir]?.[number];
      requireData(Array.isArray(pair) && pair[0]===cells.map(k=>solution[k]).join('') &&
        typeof pair[1]==='string' && pair[1].trim(), dir+' '+number);
      words.push({dir,number,cells,text:pair[1]});
    }
  }
  for (const d of directions) requireData(p[d] && Object.keys(p[d]).length===words.filter(w=>w.dir===d).length,d);
  requireData(words.length && [...solution].every((c,i)=>!white(i)||words.some(w=>w.cells.includes(i))), 'isolated cell');
  return {...p,solution,words,numbers};
}

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key,value) {
  try { localStorage.setItem(key,value); }
  catch { $('#status').textContent=t('保存できません','Saving unavailable'); }
}
const daily=window.crosswordDaily;
const prefix='chishiki_biyori_2_'+(daily?.suffix||'');
let english, puzzles, puzzle, state, word, pos, last, cells, checked;
const t = (ja,en) => english ? en : ja;
const clock = seconds => [Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,'0')).join(':');
const label = w => (w.dir==='across'?t('ヨコ','Across'):t('タテ','Down'))+' '+w.number;
function language(lang) {
  commitTap();
  english=lang==='en';
  document.documentElement.lang=t('ja','en');
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.ja ??= el.textContent;
    el.textContent=t(el.dataset.ja,el.dataset.en);
  });
  $('#ja').setAttribute('aria-pressed',!english);
  $('#en').setAttribute('aria-pressed',english);
  keyboard();
  instructions();
  if (puzzle) render();
}
for (const lang of ['ja','en']) $('#'+lang).onclick=()=>{
  save('pockeme_lang',lang);
  language(lang);
};
window.addEventListener('storage',e=>{if(e.key==='pockeme_lang') language(e.newValue);});

function add(parent,text,click,cls='') {
  const el=document.createElement(click?'button':'div');
  el.textContent=text;
  el.className=cls;
  if (click) el.onclick=click;
  parent.append(el);
  return el;
}
let nextTimer;
function show(title) {
  clearTimeout(nextTimer);
  $('h2').textContent=title;
  content.replaceChildren();
  modal.showModal();
  modal.scrollTop=0;
}
function openGuide(behavior) {
  $('#game-guide details').open=true;
  $('#game-guide').scrollIntoView({behavior,block:'start'});
}
$('#guide').onclick=e=>{
  e.stopPropagation();
  openGuide('smooth');
  $('#game-guide summary').focus({preventScroll:true});
};
$('#back-top').onclick=e=>{
  e.stopPropagation();
  window.scrollTo({top:0,behavior:'smooth'});
  $('#guide').focus({preventScroll:true});
};
function instructions() {
  $('#instructions').replaceChildren();
  for(const line of t([
    '白いマスを選び、カギを頼りにカタカナを入れます。交差するマスをもう一度押すと、タテとヨコが切り替わります。',
    'キーを左・上・右・下に払うと、イ・ウ・エ・オ段を入力できます。同じキーを続けて押しても文字が変わります。同じ行の文字を続けるときは少し待ちます。',
    '「ワ」はワ→ヲ→ン→ーの順です。「゛゜」でハ→バ→パ、「小」でツ→ッのように直前の文字を変えます。入力後は次の空きマスに進みます。',
    'PCでは日本語入力でかなを確定できます。矢印で移動、スペースで向きを変更、Backspaceで削除します。',
    'ヒントで1文字を表示。答え合わせでは間違いに赤い下線が付きます。すべて正解でクリア！ 進み具合はこのブラウザに保存されます。'
  ],[
    'Select a white square and enter katakana. Tap a crossing twice to switch between Across and Down. Clues and answers stay in Japanese.',
    'Flick left, up, right or down for the i, u, e or o vowel. Tap repeatedly to cycle. Pause briefly for another letter on the same key.',
    'ワ cycles through ワ, ヲ, ン, ー. Use ゛゜ for ハ → バ → パ and 小 for ツ → ッ. The cursor advances automatically.',
    'On desktop, commit kana with a Japanese IME. Use arrows to move, Space to switch direction and Backspace to erase.',
    'Hint reveals one letter. Check underlines errors in red. Complete every word correctly to win. Progress is saved in this browser.'
  ])) add($('#instructions'),line).style.marginBottom='12px';
}

function persist() {
  state.pos=pos;
  state.dir=word.dir;
  save(prefix+puzzle.id,JSON.stringify(state));
}
function solved() {
  return [...puzzle.solution].every((c,i)=>c==='■'||state.values[i]===c);
}
function start(p,reset=false) {
  cancelTap();
  clearTimeout(nextTimer);
  puzzle=p;
  const n=p.size;
  let old;
  try {old=JSON.parse(read(prefix+p.id));} catch {}
  state={values:Array(n*n).fill(''),seconds:0};
  if (!reset && Array.isArray(old?.values) && old.values.length===n*n &&
      old.values.every((c,i)=>c===''||(p.solution[i]!=='■' && typeof c==='string' && c.length===1 && alphabet.includes(c))) &&
      Number.isSafeInteger(old.seconds) && old.seconds>=0) state=old;
  state.done=solved();
  word=p.words.find(w=>w.dir===state.dir && w.cells.includes(state.pos))||p.words[0];
  pos=word.cells.includes(state.pos)?state.pos:word.cells[0];
  last=null;
  checked=false;
  board.replaceChildren();
  board.style.setProperty('--n',n);
  cells=[...p.solution].map((c,i)=>{
    if(c==='■') return add(board,'');
    const button=add(board,'',()=>select(i),'cell');
    const number=document.createElement('small');
    number.textContent=p.numbers[i]||'';
    button.append(number,document.createElement('b'));
    return button;
  });
  cells[n-1].classList.add('top-right');
  cells[n*(n-1)].classList.add('bottom-left');
  $('#choose').value=p.id;
  $('#play').hidden=false;
  save(prefix+'current',p.id);
  persist();
  render();
}
function render() {
  for(const option of $('#choose').options) {
    const p=puzzles[option.index];
    const record=read(prefix+'clear_'+p.id);
    option.textContent=puzzleLabel(p)+(record!==null && p!==puzzle?' ✓ '+clock(+record):'');
  }
  $('#level').textContent=english ? ({初級:'Easy','初級〜中級':'Easy–Medium',中級:'Medium',上級:'Hard'}[puzzle.difficulty]||puzzle.difficulty) : puzzle.difficulty;
  $('time').textContent=clock(state.seconds);
  $('#clue strong').textContent=label(word);
  $('#clue span').textContent=word.text;
  board.classList.toggle('down',word.dir==='down');
  cells.forEach((el,i)=>{
    if(puzzle.solution[i]==='■') return;
    el.lastElementChild.textContent=state.values[i];
    el.classList.toggle('word',pos!==i && word.cells.includes(i));
    el.classList.toggle('focus',pos===i);
    el.classList.toggle('bad',!!(checked && state.values[i] && state.values[i]!==puzzle.solution[i]));
    el.setAttribute('aria-label',[1+Math.floor(i/puzzle.size),1+i%puzzle.size,state.values[i]].join(', '));
  });
  $('#result').replaceChildren();
  if(state.done) add($('#result'),t('✓ クリア記録・シェア','✓ Results & share'),()=>finish(),'action');
}
setInterval(()=>{
  if(state && !state.done && !document.hidden && !modal.open) {
    $('time').textContent=clock(++state.seconds);
    persist();
  }
},1000);
function select(i,dir) {
  commitTap();
  if(modal.open) return;
  const options=puzzle.words.filter(w=>w.cells.includes(i));
  if (!options.length) return;
  word=options.find(w=>dir ? w.dir===dir : i===pos ? w!==word : w.dir===word.dir)||options[0];
  pos=i;
  last=null;
  render();
  persist();
  ime.focus({preventScroll:true});
}
$('#clue').onclick=()=>select(pos);
function changed() {
  if(state.done) return;
  checked=puzzle.words.every(w=>w.cells.every(i=>state.values[i]));
  state.done=solved();
  persist();
  render();
  if(state.done) {
    save(prefix+'clear_'+puzzle.id,String(state.seconds));
    finish(true);
  }
}
function clueOrder() {
  return directions.flatMap(dir=>puzzle.words.filter(w=>w.dir===dir));
}
function advance() {
  const empty=i=>!state.values[i];
  const idx=word.cells.indexOf(pos);
  const next=word.cells.slice(idx+1).find(empty)??word.cells.slice(0,idx).find(empty);
  if(next!==undefined) {
    pos=next;
    return;
  }
  const words=clueOrder();
  const start=words.indexOf(word);
  for(let offset=1;offset<words.length;offset++) {
    const candidate=words[(start+offset)%words.length];
    const first=candidate.cells.find(empty);
    if(first!==undefined) {
      word=candidate;
      pos=first;
      return;
    }
  }
}
// A multi-tap candidate is visible but does not count as a filled square yet.
let pending=null;
function cancelTap() {
  if(!pending) return;
  clearTimeout(pending.timer);
  pending=null;
}
function commitTap() {
  if(!pending) return;
  const {row,index}=pending;
  cancelTap();
  commitKana(row[index]);
}
window.addEventListener('pagehide',commitTap);
document.addEventListener('visibilitychange',()=>{if(document.hidden) commitTap();});
function commitKana(c) {
  if(!state || state.done || modal.open || c.length!==1 || !alphabet.includes(c)) return;
  state.values[pos]=c;
  last={pos,word};
  advance();
  changed();
}
function modifiedKana(current,mark) {
  if(!current) return current;
  const [base,modified]=marks[mark];
  let plain=current;
  for(const [a,b] of Object.values(marks)) if(b.includes(current)) plain=a[b.indexOf(current)];
  if(!base.includes(plain)) return current;
  return modified.includes(current)?plain:modified[base.indexOf(plain)];
}
function input(c) {
  if(!state || state.done || modal.open) return;
  if(pending && marks[c]) {
    const {row,index}=pending;
    cancelTap();
    return commitKana(modifiedKana(row[index],c));
  }
  if(c==='delete' && pending) {
    cancelTap();
    render();
    return;
  }
  commitTap();
  const values=state.values;
  if(c==='delete') {
    if(last) ({pos,word}=last);
    else if(!values[pos]) pos=word.cells[word.cells.indexOf(pos)-1]??pos;
    values[pos]='';
    last=null;
  } else if(marks[c]) {
    const i=last?.pos??pos;
    values[i]=modifiedKana(values[i],c);
  } else return commitKana(c);
  changed();
}
function navigate(delta) {
  const before=word;
  commitTap();
  if(modal.open || (delta===1 && word!==before)) return;
  const words=clueOrder();
  const w=words[(words.indexOf(word)+delta+words.length)%words.length];
  select(w.cells.find(i=>!state.values[i])??w.cells[0],w.dir);
}
$('#prev').onclick=()=>navigate(-1);
$('#next').onclick=()=>navigate(1);

function enter(row,index) {
  if(!state || state.done || modal.open) return;
  if(index!==0) return input(row[index]);
  if(pending?.row===row) {
    index=(pending.index+1)%row.length;
    cancelTap();
  } else commitTap();
  if(state.done) return;
  pending={row,index,timer:setTimeout(commitTap,750)};
  cells[pos].lastElementChild.textContent=row[index];
}
const preview=$('#preview');
let pointer=null;
// Handle keypad gestures with pointer events only, avoiding synthetic mouse clicks.
$('#keys').addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function bindKey(key,row) {
  const dirs=row==='ヤユヨ'?[0,-1,1,-1,2]:[0,1,2,3,4];
  let x,y;
  function direction(e) {
    const dx=e.clientX-x,dy=e.clientY-y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<13) return 0;
    return Math.abs(dx)>Math.abs(dy) ? (dx<0?1:3) : (dy<0?2:4);
  }
  key.onpointerdown=e=>{
    if(pointer!==null || e.button!==0 || state.done) return;
    pointer=e.pointerId;
    key.setPointerCapture(pointer);
    key.classList.add('held');
    x=e.clientX;
    y=e.clientY;
    const rect=key.getBoundingClientRect();
    preview.style.left=Math.max(0,Math.min(innerWidth-108,rect.left+rect.width/2-54))+'px';
    preview.style.top=Math.max(0,Math.min(innerHeight-108,rect.top+rect.height/2-54))+'px';
    dirs.forEach((index,d)=>{
      const el=add(preview,row[index]||'');
      el.style.gridArea=['2/2','2/1','1/2','2/3','3/2'][d];
    });
    key.onpointermove(e);
  };
  key.onpointermove=e=>{
    if(pointer!==e.pointerId) return;
    [...preview.children].forEach((el,i)=>el.classList.toggle('lit',direction(e)===i));
  };
  key.onpointerup=key.onpointercancel=key.onlostpointercapture=e=>{
    if(pointer!==e.pointerId) return;
    pointer=null;
    key.classList.remove('held');
    preview.replaceChildren();
    const index=dirs[direction(e)];
    if(e.type==='pointerup' && row[index]) enter(row,index);
  };
  key.onclick=e=>{if(e.detail===0) enter(row,0);};
}
function keyboard() {
  const keys=$('#keys');
  keys.replaceChildren();
  pointer=null;
  preview.replaceChildren();
  keys.oncontextmenu=e=>e.preventDefault();
  function actionKey(text,action,cls) {
    const key=add(keys,text,e=>{if(e.detail===0) action();},cls);
    key.onpointerdown=e=>{
      if(pointer!==null || e.button!==0) return;
      pointer=e.pointerId;
      key.setPointerCapture(pointer);
    };
    key.onpointerup=key.onpointercancel=key.onlostpointercapture=e=>{
      if(pointer!==e.pointerId) return;
      pointer=null;
      if(e.type==='pointerup' && key.contains(document.elementFromPoint(e.clientX,e.clientY))) action();
    };
    return key;
  }
  for(const row of rows.slice(0,9)) bindKey(add(keys,row[0],()=>{}),row);
  actionKey('゛゜',()=>{
    if(!state) return;
    const c=pending?pending.row[pending.index]:state.values[last?.pos??pos];
    input(c && 'バビブベボパピプペポ'.includes(c)?'゜':'゛');
  },'mod');
  bindKey(add(keys,'ワ',()=>{}),rows[9]);
  actionKey('小',()=>input('小'),'mod');
  for(const next of [false,true]) {
    const key=actionKey(next?t('次のカギ','Next clue'):t('削除','Delete'),
      next?()=>navigate(1):()=>input('delete'),next?'side forward':'side');
    const icon=document.createElement('b');
    icon.textContent=next?'→':'⌫';
    icon.setAttribute('aria-hidden','true');
    key.prepend(icon);
  }
}

// A native text field receives committed IME text without opening the mobile keyboard.
const ime=document.createElement('input');
ime.inputMode='none';
ime.autocomplete='off';
ime.id='ime';
ime.setAttribute('aria-label','かな / Kana');
document.body.append(ime);
function commit() {
  const text=ime.value.normalize('NFKC').replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
  ime.value='';
  for(const c of text) input(c);
}
ime.oninput=e=>{if(!e.isComposing) commit();};
ime.oncompositionend=()=>setTimeout(commit,0);
document.addEventListener('keydown',e=>{
  if(!state || modal.open || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
  const n=puzzle.size;
  const moves={ArrowLeft:-1,ArrowRight:1,ArrowDown:n,ArrowUp:-n};
  if(e.key in moves) {
    const step=moves[e.key];
    for(let i=pos+step;i>=0 && i<cells.length;i+=step) {
      if(Math.abs(step)===1 && Math.floor(i/n)!==Math.floor(pos/n)) break;
      if(puzzle.solution[i]!=='■') {select(i,Math.abs(step)===1?'across':'down'); break;}
    }
  } else if(e.key==='Backspace'||e.key==='Delete') input('delete');
  else if(e.key===' ' && (e.target===ime||e.target===document.body)) select(pos);
  else {
    if(e.key.length===1 || e.key==='Process') ime.focus({preventScroll:true});
    return;
  }
  e.preventDefault();
});
$('#hint').onclick=()=>{
  commitTap();
  input(puzzle.solution[pos]);
};
$('#check').onclick=()=>{
  commitTap();
  if(modal.open) return;
  if(state.done) return finish();
  checked=true;
  render();
  const errors=state.values.filter((c,i)=>c && c!==puzzle.solution[i]).length;
  const empty=[...puzzle.solution].filter((c,i)=>c!=='■'&&!state.values[i]).length;
  show($('#check').textContent);
  add(content,t('間違い '+errors+' マス ／ 空欄 '+empty+' マス',errors+' incorrect · '+empty+' empty'));
  add(content,t('続ける','Continue'),()=>modal.close(),'action');
};
$('#reset').onclick=()=>{
  commitTap();
  if(modal.open) return;
  show(t('最初からやり直しますか？','Restart puzzle?'));
  add(content,t('入力とタイマーをリセットします。クリア記録は残ります。','Entries and timer will reset. Your clear record stays.'));
  add(content,$('#reset').textContent,()=>{modal.close();start(puzzle,true);},'action');
  add(content,t('キャンセル','Cancel'),()=>modal.close());
};
$('#list').onclick=()=>{
  commitTap();
  if(modal.open) return;
  show($('#list').textContent);
  for(const dir of directions) {
    add(content,dir==='across'?t('ヨコ','Across'):t('タテ','Down'));
    for(const w of puzzle.words.filter(w=>w.dir===dir)) {
      add(content,w.number+'　'+w.text,()=>{
        modal.close();
        select(w.cells.find(i=>!state.values[i])??w.cells[0],dir);
      },'entry');
    }
  }
};
function puzzleLabel(p) {
  const number=puzzles.indexOf(p)+1;
  const title=p.title.replace(/\s+第1問$/,'');
  return t('第'+number+'問：','Puzzle '+number+' · ')+title;
}
function choose() {
  show(t('問題選択','Choose a puzzle'));
  for(const p of puzzles) {
    const record=read(prefix+'clear_'+p.id);
    add(content,puzzleLabel(p)+' · '+p.size+'×'+p.size+(record?'　✓ '+clock(+record):''),()=>{
      modal.close();
      start(p);
    });
  }
}
$('#choose').onchange=e=>{
  const next=puzzles.find(p=>p.id===e.target.value);
  commitTap();
  if(!modal.open) start(next);
};
function finish(autoAdvance=false) {
  const next=puzzles[puzzles.indexOf(puzzle)+1];
  show(daily?t('今日の1問クリア！','Daily crossword complete!'):next?t('全問正解！','Puzzle complete!'):t('全問クリア！','All puzzles complete!'));
  add(content,'✦ '+clock(state.seconds)+' ✦',null,'win');
  add(content,puzzle.title);
  if(daily) return daily.finish(content);
  if(next) {
    // Only the currently displayed result can advance, whether tapped or timed.
    const advanceOnce=()=>{
      if(!modal.open || !button.isConnected || button.disabled) return;
      button.disabled=true;
      modal.close();
      start(next);
    };
    const button=add(content,t('次の問題へ →','Next puzzle →'),advanceOnce,'action');
    if(autoAdvance) nextTimer=setTimeout(advanceOnce,1500);
  } else add(content,t('問題選択','Choose a puzzle'),choose,'action');
  const link=document.createElement('a');
  link.className='action';
  link.textContent=t('X でシェア','Share on X');
  link.href='https://twitter.com/intent/tweet?'+new URLSearchParams({
    text:t('ちしき日和2 ～日本の地理～','Chishiki Biyori 2 - Geography of Japan')+' '+puzzle.title+' ✓ '+clock(state.seconds)+' #Pockeme',
    url:$('link[rel=canonical]').href
  });
  link.target='_blank';
  link.rel='noopener noreferrer';
  content.append(link);
}
language(read('pockeme_lang') || (/^ja/i.test(navigator.language)?'ja':'en'));
async function init() {
  const response=await fetch('puzzles.json',{cache:'no-cache'});
  const data=await response.json();
  if(!data.length || new Set(data.map(p=>p.id)).size!==data.length) throw new Error('Puzzle IDs');
  puzzles=data.map(validate);
  for(const p of puzzles) $('#choose').add(new Option(p.title,p.id));
  start(daily ? puzzles.find(p=>Number(p.id)===daily.number)
              : puzzles.find(p=>p.id===read(prefix+'current'))||puzzles[0]);
  if(location.hash==='#game-guide') openGuide('auto');
}
init().catch(error=>{
  $('#status').textContent=t('問題データを確認してください。','Check puzzle data. ')+error.message;
});

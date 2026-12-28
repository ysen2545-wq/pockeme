'use strict';
const $ = selector => document.querySelector(selector);
const board = $('#board'), modal = $('dialog'), content = $('article');
const isKanji=c=>typeof c==='string' && /^\p{Script=Han}$/u.test(c);
const directions = ['across','down'];

// Number starts in reading order. Both directions share the same start number.
function validate(p) {
  function requireData(ok, reason) {
    if (!ok) throw new Error(p.id + ' / ' + reason);
  }
  const n = p.size;
  const proverb=p.mode==='proverb';
  const mixed=p.mode==='mixed';
  const variableLength=proverb || mixed;
  const accepts=variableLength ? c=>isKanji(c) || (typeof c==='string' && /^[ぁ-ゖ]$/u.test(c)) : isKanji;
  requireData([p.id,p.title,p.theme,p.difficulty].every(x=>typeof x==='string' && x.trim()), 'metadata');
  requireData(Number.isInteger(n) && n>=2 && Array.isArray(p.grid) && p.grid.length===n &&
    p.grid.every(r=>typeof r==='string' && [...r].length===n && [...r].every(c=>c==='■'||accepts(c))), 'grid');
  const solution = [...p.grid.join('')];
  const extras=p.extras??[];
  requireData(Array.isArray(extras) && extras.every(accepts), 'extras');
  const candidates=[...new Set([...solution.filter(accepts), ...extras])];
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
      requireData((variableLength ? cells.length<=5 : cells.length===4) && Array.isArray(pair) && pair[0]===cells.map(k=>solution[k]).join('') &&
        pair.length===(mixed ? 4 : 3) && pair.every(x=>typeof x==='string' && x.trim()), dir+' '+number);
      const [answer,prompt,clue,description]=pair;
      if(proverb) {
        const blanks=prompt.match(/〇+/g);
        requireData(blanks?.length===1 && blanks[0].length===cells.length, 'blanks '+number);
      }
      words.push({dir,number,cells,answer,meaning:description??clue,
        text:proverb ? prompt : clue,
        reading:proverb ? null : prompt,
        complete:proverb ? prompt.replace(/〇+/,answer) : answer});
    }
  }
  for (const d of directions) requireData(p[d] && Object.keys(p[d]).length===words.filter(w=>w.dir===d).length,d);
  requireData(words.length && [...solution].every((c,i)=>!white(i)||words.some(w=>w.cells.includes(i))), 'isolated cell');
  return {...p,solution,words,numbers,candidates,accepts,proverb,mixed};
}

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key,value) {
  try { localStorage.setItem(key,value); }
  catch { $('#status').textContent=t('保存できません','Saving unavailable'); }
}
const daily=window.crosswordDaily;
const prefix='chishiki_biyori_3_'+(daily?.suffix||'');
let english, puzzles, puzzle, state, word, pos, last, cells, checked;
const t = (ja,en) => english ? en : ja;
const clock = seconds => [Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,'0')).join(':');
const label = w => (w.dir==='across'?t('ヨコ','Across'):t('タテ','Down'))+' '+w.number;
function language(lang) {
  english=lang==='en';
  document.documentElement.lang=t('ja','en');
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.ja ??= el.textContent;
    el.textContent=t(el.dataset.ja,el.dataset.en);
  });
  $('#ja').setAttribute('aria-pressed',!english);
  $('#en').setAttribute('aria-pressed',english);
  if(puzzle) keyboard();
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

function show(title) {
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
  const proverb=puzzle?.proverb;
  $('#instructions').replaceChildren();
  for(const line of t([
    puzzle?.mixed ? '季節や年中行事のカギを読み、漢字とひらがなで2〜5文字の答えを入れます。交差するマスをもう一度押すと向きが変わります。' :
    proverb ? 'ことわざの〇に入る部分だけを、漢字とひらがなで入力します。〇一つにつき1文字です。交差するマスをもう一度押すと向きが変わります。' : '白いマスを選び、カギの意味に合う四字熟語を漢字で入れます。交差するマスをもう一度押すとタテとヨコが切り替わります。',
    '下の文字は何度でも使えます。使わない文字もあります。選んだカギを埋めると次の空きがあるカギに移ります。',
    'PCではマスをクリックして日本語入力で変換を確定します。矢印で移動、スペースで向きを変更、Backspaceで削除できます。',
    'ヒントは1文字を表示し、答え合わせは間違いを赤枠で示します。進み具合は自動保存されます。クリア後は答えと意味を復習できます。'
  ],[
    puzzle?.mixed ? 'Solve each seasonal clue with 2 to 5 kanji or hiragana. Tap a crossing again to switch direction.' :
    proverb ? 'Fill only the circles in each Japanese proverb. Enter one kanji or hiragana per circle. Tap a crossing again to switch direction.' : 'Choose a white square and use the Japanese clue to complete a four-kanji idiom. Tap a crossing again to switch direction.',
    'Tap any character as often as needed. Some are decoys. Finishing a clue moves you to the next unfinished clue.',
    'On a computer, click a square and confirm text with a Japanese IME. Use arrows to move, Space to switch direction and Backspace to delete.',
    'Hint reveals one character. Check marks mistakes in red. Progress saves automatically. Review answers and meanings after solving.'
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
  ime.value='';
  puzzle=p;
  choices=p.candidates.slice();
  for(let i=choices.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  keyboard();
  instructions();
  const n=p.size;
  let old;
  try {old=JSON.parse(read(prefix+p.id));} catch {}
  state={values:Array(n*n).fill(''),seconds:0};
  if (!reset && Array.isArray(old?.values) && old.values.length===n*n &&
      old.values.every((c,i)=>c===''||(p.solution[i]!=='■' && p.accepts(c))) &&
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
function reviewTitle() {
  if(puzzle.mixed) return t(puzzle.theme+'の復習','Review seasonal events');
  if(puzzle.proverb) return t('ことわざの復習','Review proverbs');
  return t('四字熟語の復習','Review idioms');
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
  if(state.done) add($('#result'),'✓ '+reviewTitle(),()=>finish(),'action');
}
setInterval(()=>{
  if(state && !state.done && !document.hidden && !modal.open) {
    $('time').textContent=clock(++state.seconds);
    persist();
  }
},1000);
function select(i,dir) {
  if(modal.open || composing) return;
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
    finish();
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
function input(c) {
  if(!state || state.done || modal.open || composing) return;
  if(c==='delete') {
    if(last) ({pos,word}=last);
    else if(!state.values[pos]) pos=word.cells[word.cells.indexOf(pos)-1]??pos;
    state.values[pos]='';
    last=null;
  } else {
    if(!puzzle.accepts(c)) return;
    state.values[pos]=c;
    last={pos,word};
    advance();
  }
  changed();
}
function navigate(delta) {
  if(modal.open || composing) return;
  const words=clueOrder();
  const w=words[(words.indexOf(word)+delta+words.length)%words.length];
  select(w.cells.find(i=>!state.values[i])??w.cells[0],w.dir);
}
$('#prev').onclick=()=>navigate(-1);
$('#next').onclick=()=>navigate(1);

let choices=[];
function keyboard() {
  const keys=$('#keys');
  keys.replaceChildren();
  for(const c of choices) add(keys,c,()=>input(c),'kanji');
  add(keys,t('⌫ 削除','⌫ Delete'),()=>input('delete'),'erase');
  add(keys,t('次のカギ →','Next clue →'),()=>navigate(1),'forward');
}

const ime=document.createElement('input');
ime.inputMode=matchMedia('(pointer:coarse)').matches?'none':'text';
ime.autocomplete='off';
ime.id='ime';
ime.setAttribute('aria-label','文字入力 / Character input');
document.body.append(ime);
let composing=false;
function commit() {
  if(composing) return;
  const text=ime.value;
  ime.value='';
  for(const c of text) input(c);
}
ime.addEventListener('compositionstart',()=>{
  composing=true;
  ime.classList.add('converting');
});
ime.addEventListener('compositionend',()=>{
  composing=false;
  ime.classList.remove('converting');
  // Safari and Chrome may deliver the final input on either side of compositionend.
  setTimeout(commit,0);
});
ime.oninput=e=>{if(!e.isComposing) commit();};
document.addEventListener('keydown',e=>{
  if(!state || modal.open || composing || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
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
  input(puzzle.solution[pos]);
};
$('#check').onclick=()=>{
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
  if(modal.open) return;
  show(t('最初からやり直しますか？','Restart puzzle?'));
  add(content,t('入力とタイマーをリセットします。クリア記録は残ります。','Entries and timer will reset. Your clear record stays.'));
  add(content,$('#reset').textContent,()=>{modal.close();start(puzzle,true);},'action');
  add(content,t('キャンセル','Cancel'),()=>modal.close());
};
$('#list').onclick=()=>{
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
  if(!modal.open) start(next);
};
function finish() {
  const next=puzzles[puzzles.indexOf(puzzle)+1];
  show(daily?t('今日の1問クリア！','Daily crossword complete!'):next?t('全問正解！','Puzzle complete!'):t('全問クリア！','All puzzles complete!'));
  add(content,'✦ '+clock(state.seconds)+' ✦',null,'win');
  add(content,reviewTitle(),null,'review-title');
  for(const w of clueOrder()) {
    const item=add(content,'',null,'review');
    item.lang='ja';
    if(puzzle.mixed) add(item,label(w)+'　'+w.text);
    if(puzzle.proverb) {
      add(item,w.text);
      add(item,t('空欄の正解：','Answer: ')+w.answer,null,'reading');
    }
    add(item,w.complete,null,'answer');
    if(w.reading) add(item,w.reading,null,'reading');
    add(item,w.meaning);
  }
  if(daily) return daily.finish(content);
  if(next) add(content,t('次の問題へ →','Next puzzle →'),()=>{
    modal.close();
    start(next);
  },'action');
  add(content,t('問題選択','Choose a puzzle'),choose,'action');
  const link=document.createElement('a');
  link.className='action';
  link.textContent=t('X でシェア','Share on X');
  link.href='https://twitter.com/intent/tweet?'+new URLSearchParams({
    text:t('ちしき日和3 ～四字熟語～','Chishiki Biyori 3 - Four-Character Idioms')+' '+puzzle.title+' ✓ '+clock(state.seconds)+' #Pockeme',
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

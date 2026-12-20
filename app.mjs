import {newGame,clone,movable,legalMove,move,deal,canDeal,hint,valid} from './engine.mjs';
const $=id=>document.getElementById(id);
const KEY='spider-studio:v1';
let game=newGame(),history=[],initial=clone(game),selected=null,suggestion=null,drag=null,winShown=false;
let storageOK=true;
try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved&&valid(saved.game)){game=saved.game;initial=valid(saved.initial)?saved.initial:clone(game);history=Array.isArray(saved.history)?saved.history.filter(valid).slice(-200):[];}
}catch{}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify({game,history,initial}));storageOK=true;}
  catch{storageOK=false;}
  $('save-status').textContent=storageOK?'Партия сохраняется автоматически':'Нет доступа к локальному сохранению';
}
function status(text){$('status').textContent=text;}
const rank=n=>({1:'A',11:'J',12:'Q',13:'K'}[n]||String(n));
const suitName=s=>({'♠':'пики','♥':'червы','♣':'трефы','♦':'бубны'}[s]);
const suitIcon=s=>'<i aria-hidden="true" class="suit-icon suit-'+({'♠':'spade','♥':'heart','♦':'diamond','♣':'club'}[s]||'spade')+'"></i>';
const red=s=>s==='♥'||s==='♦';
// Standard pip geometry, rendered independently of visual theme.
const pipLayouts={
  1:[[50,50]],2:[[50,20],[50,80]],3:[[50,20],[50,50],[50,80]],
  4:[[27,20],[73,20],[27,80],[73,80]],
  5:[[27,20],[73,20],[50,50],[27,80],[73,80]],
  6:[[27,20],[73,20],[27,50],[73,50],[27,80],[73,80]],
  7:[[27,20],[73,20],[50,35],[27,50],[73,50],[27,80],[73,80]],
  8:[[27,20],[73,20],[50,35],[27,50],[73,50],[50,65],[27,80],[73,80]],
  9:[[27,20],[73,20],[27,40],[73,40],[50,50],[27,60],[73,60],[27,80],[73,80]],
  10:[[27,20],[73,20],[50,30],[27,40],[73,40],[27,60],[73,60],[50,70],[27,80],[73,80]]
};
function cardElement(c,i,col,top){
  const el=document.createElement('button');
  el.type='button';el.className='card'+(!c.up?' back':red(c.suit)?' red':'');el.style.setProperty('--top',top+'px');
  el.style.zIndex=String(i+1);el.dataset.index=i;el.dataset.col=col;el.setAttribute('aria-label',c.up?rank(c.rank)+' '+suitName(c.suit):'Закрытая карта');
  if(!c.up){el.tabIndex=-1;return el;}
  const corner='<span class="corner">'+rank(c.rank)+'<b>'+suitIcon(c.suit)+'</b></span>';
  const center=c.rank>=11
    ? '<span aria-hidden="true" class="court court-'+rank(c.rank).toLowerCase()+'"><span>'+({11:'♞',12:'♛',13:'♚'}[c.rank])+'</span></span>'
    : '<span aria-hidden="true" class="pips '+(c.rank===1?'ace':'')+'">'+pipLayouts[c.rank].map(([x,y])=>[x,50+(y-50)*1.24]).map(([x,y])=>'<span class="pip" style="--x:'+x+'%;--y:'+y+'%;--rotate:'+(y>50?180:0)+'deg">'+suitIcon(c.suit)+'</span>').join('')+'</span>';
  el.innerHTML=corner+center+corner.replace('corner','corner bottom-corner');
  return el;
}
function clock(){const t=Math.floor(game.elapsed);$('time').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
function render(){
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mode)===game.difficulty)));
  $('moves').textContent=game.moves;$('score').textContent=game.score;clock();$('undo').disabled=!history.length;
  $('hint').disabled=game.completed.length===8;
  const stock=$('stock-cards');stock.replaceChildren();
  const remaining=game.stock.length/10;
  if(!remaining){const empty=document.createElement('div');empty.className='empty-stock';empty.textContent='♠';stock.append(empty);}
  else for(let i=remaining-1;i>=0;i--){const b=document.createElement('div');b.className='back';b.style.setProperty('--offset',i*2+'px');stock.append(b);}
  $('stock').disabled=!remaining||game.completed.length===8;
  $('stock-count').textContent=remaining;$('stock-label').textContent=remaining?'Осталось: '+remaining:'Колода пуста';
  $('stock').classList.toggle('hinted',!!suggestion?.deal);
  $('stock').style.outline=suggestion?.deal?'2px solid #e3eda4':'none';
  $('progress').textContent=game.completed.length+' / 8';
  $('foundation').replaceChildren(...Array.from({length:8},(_,i)=>{const a=document.createElement('div');const suit=game.completed[i];a.className='foundation-slot'+(suit?' done':'')+(red(suit)?' red':'');a.innerHTML=suit?'<span class="foundation-ace">A</span>'+suitIcon(suit):'☆';return a;}));
  const board=$('board');board.replaceChildren();
  const w=(board.clientWidth-9*parseFloat(getComputedStyle(board).columnGap))/10;
  const cardH=w/.66;const downGap=Math.max(5,Math.min(24,w*.155));const upGap=Math.max(9,Math.min(43,w*.31));
  let maxHeight=cardH;
  game.columns.forEach((c,col)=>{
    const column=document.createElement('div');column.className='column';column.dataset.col=col;
    const slot=document.createElement('button');slot.className='slot';slot.type='button';slot.setAttribute('aria-label','Столбец '+(col+1));slot.dataset.col=col;slot.textContent='♠';column.append(slot);
    let y=0;
    c.forEach((card,i)=>{const el=cardElement(card,i,col,y);if(selected?.col===col&&i>=selected.index)el.classList.add('selected');if(suggestion?.from===col&&i>=suggestion.index)el.classList.add('hint-source');column.append(el);if(i<c.length-1)y+=card.up?upGap:downGap;});
    if(suggestion?.to===col)column.classList.add('hint-target');
    maxHeight=Math.max(maxHeight,y+cardH);board.append(column);
  });
  board.style.minHeight=Math.max(innerWidth<=540?160:220,maxHeight+8)+'px';
  if(game.completed.length===8&&!winShown){winShown=true;setTimeout(()=>{if(game.completed.length===8)showWin();},200);}
}
function commit(operation){
  const before=clone(game);
  if(!operation())return false;
  history.push(before);if(history.length>200)history.shift();selected=null;suggestion=null;save();render();return true;
}
function tryMove(from,index,to){
  const completed=game.completed.length;
  if(!commit(()=>move(game,from,index,to)))return false;
  status(game.completed.length>completed?'Отлично! Полная масть собрана.':'Ход выполнен.');return true;
}
function doDeal(){
  if(!canDeal(game)){status(game.stock.length?'Перед раздачей заполните все пустые столбцы.':'Все карты уже розданы.');return;}
  commit(()=>deal(game));status('Новые карты розданы.');
}
function undo(){
  if(!history.length)return;
  const time=game.elapsed;game=history.pop();game.elapsed=time;winShown=false;selected=null;suggestion=null;save();render();status('Последний ход отменён.');
}
function doHint(){
  selected=null;suggestion=hint(game);render();
  if(suggestion?.deal)status('Подсказка: раздайте новые карты.');
  else if(suggestion)status('Подсказка: перенесите отмеченные карты в подсвеченный столбец.');
  else status('Полезных ходов не найдено. Попробуйте отменить ход или начните новую игру.');
}
function select(col,index){
  if(selected&&selected.col!==col){
    if(tryMove(selected.col,selected.index,col))return;
    if(index===undefined){status('В этот столбец нельзя переместить выбранные карты.');return;}
  }
  suggestion=null;
  if(index!==undefined&&movable(game,col,index)){
    if(selected?.col===col&&selected.index===index){selected=null;status('Выбор отменён.');}
    else{selected={col,index};status('Выберите столбец, куда переместить карты.');}
  }else if(index!==undefined){status('Можно перемещать только открытые убывающие карты одной масти.');}
  else {selected=null;status('Сначала выберите карты.');}
  render();
}
const board=$('board');
function targetInfo(el){
  const button=el.closest('.card,.slot');const c=el.closest('.column');
  if(!c)return null;
  return {col:Number(c.dataset.col),index:button?.classList.contains('card')?Number(button.dataset.index):undefined};
}
board.addEventListener('pointerdown',e=>{
  if(e.button!==0||game.completed.length===8||drag)return;
  const info=targetInfo(e.target);if(!info)return;
  drag={...info,x:e.clientX,y:e.clientY,id:e.pointerId,el:e.target.closest('.card'),active:false};
  board.setPointerCapture(e.pointerId);
});
function clearGhost(){
  drag?.ghost?.remove();document.querySelectorAll('.drag-source,.drop-target').forEach(el=>el.classList.remove('drag-source','drop-target'));
}
board.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;
  if(!d.active){
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6||d.index===undefined||!movable(game,d.col,d.index))return;
    d.active=true;selected=null;suggestion=null;
    document.querySelectorAll('.selected,.hint-source,.hint-target').forEach(el=>el.classList.remove('selected','hint-source','hint-target'));
    const rect=d.el.getBoundingClientRect();
    d.dx=d.x-rect.left;d.dy=d.y-rect.top;
    const ghost=document.createElement('div');ghost.className='drag-ghost';ghost.style.width=rect.width+'px';ghost.style.height=rect.height+'px';
    const nodes=[...board.querySelectorAll('.column[data-col="'+d.col+'"] .card')].slice(d.index);
    nodes.forEach((n,i)=>{const copy=n.cloneNode(true);copy.style.setProperty('--top',(n.getBoundingClientRect().top-rect.top)+'px');ghost.append(copy);n.classList.add('drag-source');});
    document.body.append(ghost);d.ghost=ghost;
  }
  d.ghost.style.left=(e.clientX-d.dx)+'px';d.ghost.style.top=(e.clientY-d.dy)+'px';
  const column=document.elementFromPoint(e.clientX,e.clientY)?.closest('.column');
  const target=column&&legalMove(game,d.col,d.index,Number(column.dataset.col))?column:null;
  document.querySelectorAll('.drop-target').forEach(el=>{if(el!==target)el.classList.remove('drop-target');});
  if(target)target.classList.add('drop-target');
});
board.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.column');
  clearGhost();drag=null;
  if(d.active){if(!target||!tryMove(d.col,d.index,Number(target.dataset.col))){status('Сюда нельзя переместить карты.');render();}}
  else select(d.col,d.index);
});
board.addEventListener('pointercancel',()=>{clearGhost();drag=null;render();});
// Keyboard-generated clicks; pointer interactions handled above.
board.addEventListener('click',e=>{if(e.detail!==0)return;const info=targetInfo(e.target);if(info)select(info.col,info.index);});
$('stock').onclick=doDeal;$('undo').onclick=undo;$('hint').onclick=doHint;
const dialog=$('dialog');
function modal(html){$('dialog-content').innerHTML=html;if(!dialog.open)dialog.showModal();}
function start(mode,restart=false){
  game=restart?clone(initial):newGame(mode);initial=clone(game);history=[];selected=null;suggestion=null;winShown=false;dialog.close();save();render();status('Новая партия. Удачи!');
}
function askNew(mode=game.difficulty){
  const label=mode===1?'1 масть':mode===2?'2 масти':'4 масти';
  modal('<h2>Новая игра</h2><p>Начать новую партию ('+label+')? Текущий расклад будет заменён.</p><div class="dialog-actions"><button class="quiet" id="cancel">Отмена</button><button class="primary" id="confirm">Начать</button></div>');
  $('cancel').onclick=()=>dialog.close();$('confirm').onclick=()=>start(mode);
}
$('new').onclick=()=>askNew();
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{const mode=Number(b.dataset.mode);if(mode!==game.difficulty)askNew(mode);});
$('rules').onclick=()=>{
  modal('<h2>Как играть</h2><p>Соберите восемь последовательностей одной масти, от короля до туза.</p><ul><li>Перемещайте открытую карту на карту на один ранг старше. Масть цели может отличаться.</li><li>Группу карт можно перемещать, если они одной масти и идут по убыванию.</li><li>В пустой столбец можно положить любую допустимую карту или группу.</li><li>Раздача добавляет одну карту в каждый из 10 столбцов, если все они заняты.</li><li>Полная последовательность автоматически убирается с поля.</li></ul><p>Перетаскивайте мышью или пальцем. Можно также нажать на карту, затем на столбец назначения.</p><div class="dialog-actions"><button class="quiet" id="restart">Повторить расклад</button><button class="primary" id="close">Понятно</button></div>');
  $('close').onclick=()=>dialog.close();$('restart').onclick=()=>{modal('<h2>Повторить расклад?</h2><p>Все ходы текущей партии будут сброшены.</p><div class="dialog-actions"><button class="quiet" id="cancel">Отмена</button><button class="primary" id="confirm">Повторить</button></div>');$('cancel').onclick=()=>dialog.close();$('confirm').onclick=()=>start(game.difficulty,true);};
};
function showWin(){
  modal('<h2>Победа!</h2><p>Все восемь мастей собраны. Отличная партия.</p><p>Ходов: '+game.moves+' · Очков: '+game.score+'</p><div class="dialog-actions"><button class="quiet" id="close">Закрыть</button><button class="primary" id="again">Новая игра</button></div>');
  $('close').onclick=()=>dialog.close();$('again').onclick=()=>start(game.difficulty);
}
document.addEventListener('keydown',e=>{if(dialog.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}if(e.key==='Escape'){selected=null;suggestion=null;render();}});
let lastTick=Date.now();
setInterval(()=>{const now=Date.now();if(!document.hidden&&!dialog.open&&game.completed.length<8&&game.moves>0){game.elapsed+=Math.min(2,(now-lastTick)/1000);clock();if(Math.floor(game.elapsed)%5===0)save();}lastTick=now;},1000);
document.addEventListener('visibilitychange',()=>{save();lastTick=Date.now();});
window.addEventListener('pagehide',save);
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!drag)render();},100);});
render();save();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

import {newGame,clone,movable,legalMove,move,deal,canDeal,hint,valid} from './engine.mjs';
import {TEN_PIPS,initialDealOrder,extraDealOrder,dealPresentation} from './presentation.mjs';
const $=id=>document.getElementById(id);
const KEY='spider-studio:adaptive-17:v1';
let game=newGame(),history=[],initial=clone(game),selected=null,suggestion=null,drag=null,winShown=false;
let storageOK=true,restored=false,dealing=null;
try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved&&valid(saved.game)){restored=true;game=saved.game;initial=valid(saved.initial)?saved.initial:clone(game);history=Array.isArray(saved.history)?saved.history.filter(valid).slice(-200):[];}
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
  10:TEN_PIPS
};
function cardElement(c,i,col,top){
  const el=document.createElement('button');
  el.type='button';el.className='card'+(!c.up?' back':red(c.suit)?' red':'');el.style.setProperty('--top',top+'px');
  el.style.zIndex=String(i+1);el.dataset.rank=c.rank;el.dataset.index=i;el.dataset.col=col;el.setAttribute('aria-label',c.up?rank(c.rank)+' '+suitName(c.suit):'Закрытая карта');
  if(!c.up){el.tabIndex=-1;return el;}
  const corner='<span class="corner">'+rank(c.rank)+'<b>'+suitIcon(c.suit)+'</b></span>';
  const center=c.rank>=11
    ? '<span aria-hidden="true" class="court court-'+rank(c.rank).toLowerCase()+'"><span>'+({11:'♞',12:'♛',13:'♚'}[c.rank])+'</span></span>'
    : '<span aria-hidden="true" class="pips '+(c.rank===1?'ace':'')+'">'+pipLayouts[c.rank].map(([x,y])=>[x,c.rank===10?y:50+(y-50)*1.24]).map(([x,y])=>'<span class="pip" style="--x:'+x+'%;--y:'+y+'%;--rotate:'+(y>50?180:0)+'deg">'+suitIcon(c.suit)+'</span>').join('')+'</span>';
  el.innerHTML=corner+center+corner.replace('corner','corner bottom-corner');
  return el;
}
function clock(){const t=Math.floor(game.elapsed);const value=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');const el=$('time');if(el.textContent!==value)el.textContent=value;}
function render(view=game){
  finishDealing(false);cancelDrag();
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mode)===view.difficulty)));
  $('moves').textContent=view.moves;$('score').textContent=view.score;clock();$('undo').disabled=!history.length;
  $('hint').disabled=view.completed.length===8;
  const stock=$('stock-cards');stock.replaceChildren();
  const remaining=view.stock.length/10;
  if(!remaining){const empty=document.createElement('div');empty.className='empty-stock';empty.textContent='♠';stock.append(empty);}
  else for(let i=remaining-1;i>=0;i--){const b=document.createElement('div');b.className='back';b.style.setProperty('--offset',i*2+'px');stock.append(b);}
  $('stock').disabled=!remaining||view.completed.length===8;
  $('stock-count').textContent=remaining;$('stock-label').textContent=remaining?'Осталось: '+remaining:'Колода пуста';
  $('stock').classList.toggle('hinted',!!suggestion?.deal);
  $('stock').style.outline=suggestion?.deal?'2px solid #e3eda4':'none';
  $('progress').textContent=view.completed.length+' / 8';
  $('foundation').replaceChildren(...Array.from({length:8},(_,i)=>{const a=document.createElement('div');const suit=view.completed[i];a.className='foundation-slot'+(suit?' done':'')+(red(suit)?' red':'');a.innerHTML=suit?'<span class="foundation-ace">A</span>'+suitIcon(suit):'☆';return a;}));
  const board=$('board');board.replaceChildren();
  const w=(board.clientWidth-9*parseFloat(getComputedStyle(board).columnGap))/10;
  const cardH=w/.66;let downGap=Math.max(5,Math.min(24,w*.155));let upGap=Math.max(9,Math.min(43,w*.31));
  const compact=matchMedia('(max-width:1100px),(max-height:700px)').matches;
  if(compact){
    const bottom=document.querySelector('.bottom');
    const room=innerHeight-board.getBoundingClientRect().top-scrollY-bottom.offsetHeight-22
      -parseFloat(getComputedStyle(document.body).paddingBottom)-cardH;
    upGap=Math.max(15,upGap);
    // Prefer compressing face-down cards before reducing playable strips.
    for(const column of view.columns){
      const down=column.filter(c=>!c.up).length;
      const up=Math.max(0,column.length-down-1);
      if(down)downGap=Math.max(3,Math.min(downGap,(room-up*upGap)/down));
      if(up)upGap=Math.max(12,Math.min(upGap,(room-down*downGap)/up));
    }
  }
  let maxHeight=cardH;
  view.columns.forEach((c,col)=>{
    const column=document.createElement('div');column.className='column';column.dataset.col=col;
    const slot=document.createElement('div');slot.className='slot';slot.setAttribute('role','button');slot.tabIndex=0;slot.setAttribute('aria-label','Столбец '+(col+1));slot.dataset.col=col;slot.textContent='♠';column.append(slot);
    let y=0;
    c.forEach((card,i)=>{const el=cardElement(card,i,col,y);if(selected?.col===col&&i>=selected.index)el.classList.add('selected');if(suggestion?.from===col&&i>=suggestion.index)el.classList.add('hint-source');column.append(el);if(i<c.length-1)y+=card.up?upGap:downGap;});
    if(suggestion?.to===col)column.classList.add('hint-target');
    maxHeight=Math.max(maxHeight,y+cardH);board.append(column);
  });
  board.style.minHeight=Math.max(compact?0:220,maxHeight+8)+'px';
  if(view.completed.length===8&&!winShown){winShown=true;setTimeout(()=>{if(game.completed.length===8)showWin();},200);}
}
function commit(operation,animateExtra=false){
  const before=clone(game);
  if(!operation())return false;
  history.push(before);if(history.length>200)history.shift();selected=null;suggestion=null;save();
  if(animateExtra){
    const view=dealPresentation(before,game);
    render(view);
    status('Раздача карт…');
    animateDealCards(extraDealOrder(before.columns),false,()=>{if(view!==game)render();status('Новые карты розданы.');});
  }else render();
  return true;
}
function tryMove(from,index,to){
  const completed=game.completed.length;
  if(!commit(()=>move(game,from,index,to)))return false;
  status(game.completed.length>completed?'Отлично! Полная масть собрана.':'Ход выполнен.');return true;
}
function doDeal(){
  if(dealing)return;
  if(!canDeal(game)){status(game.stock.length?'Перед раздачей заполните все пустые столбцы.':'Все карты уже розданы.');return;}
  commit(()=>deal(game),true);
}
function undo(){
  if(dealing||!history.length)return;
  const time=game.elapsed;game=history.pop();game.elapsed=time;winShown=false;selected=null;suggestion=null;save();render();status('Последний ход отменён.');
}
function doHint(){
  if(dealing)return;
  selected=null;suggestion=hint(game);render();
  if(suggestion?.deal)status('Подсказка: раздайте новые карты.');
  else if(suggestion)status('Подсказка: перенесите отмеченные карты в подсвеченный столбец.');
  else status('Полезных ходов не найдено. Попробуйте отменить ход или начните новую игру.');
}
function select(col,index){
  if(dealing)return;
  if(selected&&selected.col!==col){
    if(tryMove(selected.col,selected.index,col))return;
    status('Недопустимый ход. Выберите другой столбец.');return;
  }
  suggestion=null;
  if(index!==undefined&&movable(game,col,index)){
    if(selected?.col===col&&selected.index===index){selected=null;status('Выбор отменён.');}
    else{selected={col,index};const c=game.columns[col][index];status(rank(c.rank)+' '+suitName(c.suit)+' · Выберите столбец.');}
  }else if(index!==undefined){status('Можно перемещать только открытые убывающие карты одной масти.');}
  else {selected=null;status('Сначала выберите карты.');}
  render();
}
const board=$('board');
const dealLayer=$('deal-layer');
function finishDealing(showFinal=true){
  const batch=dealing;if(!batch)return;
  dealing=null;
  for(const entry of batch.entries){
    if(entry.animation){entry.animation.onfinish=null;entry.animation.cancel();}
    entry.node.classList.remove('deal-pending');entry.flight.remove();
  }
  dealLayer.replaceChildren();board.inert=false;board.removeAttribute('aria-busy');
  // Restore controls to the post-deal state rather than their old state.
  $('stock').disabled=!game.stock.length||game.completed.length===8;
  $('undo').disabled=!history.length;$('hint').disabled=game.completed.length===8;
  if(showFinal)batch.after?.();
}
function animateDealCards(order,opening,after=null){
  if(!order.length||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate){
    after?.();return;
  }
  const source=$('stock').getBoundingClientRect();
  const entries=order.map(({col,index})=>{
    const node=board.querySelector('.column[data-col="'+col+'"] .card[data-index="'+index+'"]');
    return node?{node,rect:node.getBoundingClientRect()}:null;
  }).filter(Boolean);
  if(entries.length!==order.length||!source.width||entries.some(e=>!e.rect.width)||document.hidden){
    after?.();return;
  }
  const batch=dealing={entries:[],after,remaining:entries.length};
  board.inert=true;board.setAttribute('aria-busy','true');
  $('stock').disabled=true;$('undo').disabled=true;$('hint').disabled=true;
  const step=opening?22:47,duration=opening?260:270;
  try{
    entries.forEach(({node,rect},i)=>{
      const flight=document.createElement('div');flight.className='deal-flight';
      flight.style.width=rect.width+'px';flight.style.height=rect.height+'px';
      const back=document.createElement('div');back.className='card back';
      back.style.setProperty('--top','0px');flight.append(back);
      const entry={node,flight,animation:null};batch.entries.push(entry);
      node.classList.add('deal-pending');dealLayer.append(flight);
      const sx=source.left+(source.width-rect.width)/2,sy=source.top+(source.height-rect.height)/2;
      const animation=flight.animate([
        {transform:'translate3d('+sx+'px,'+sy+'px,0)',opacity:1},
        {transform:'translate3d('+rect.left+'px,'+rect.top+'px,0)',opacity:1}
      ],{delay:i*step,duration,easing:'cubic-bezier(.23,.66,.28,1)',fill:'none'});
      entry.animation=animation;
      animation.onfinish=()=>{
        if(dealing!==batch)return;
        node.classList.remove('deal-pending');flight.remove();
        if(--batch.remaining===0)finishDealing();
      };
    });
  }catch{finishDealing();}
}
window.addEventListener('scroll',()=>{if(dealing)finishDealing();},{passive:true});
function targetInfo(el){
  const button=el.closest('.card,.slot');const c=el.closest('.column');
  if(!c)return null;
  return {col:Number(c.dataset.col),index:button?.classList.contains('card')?Number(button.dataset.index):undefined};
}
let returning=null;
function clearGhost(d=drag){
  d?.ghost?.remove();d?.nodes?.forEach(n=>n.classList.remove('drag-source'));
  d?.target?.classList.remove('drop-target');
}
function cancelDrag(){
  const d=drag;drag=null;clearGhost(d);
  if(d&&board.hasPointerCapture(d.id))board.releasePointerCapture(d.id);
  if(returning){returning.cancel();returning=null;}
}
function positionGhost(d,x,y){d.left=x-d.dx;d.top=y-d.dy-(d.touch?24:0);d.ghost.style.transform=`translate3d(${d.left}px,${d.top}px,0)`;}
board.addEventListener('pointerdown',e=>{
  if(e.button!==0||game.completed.length===8||drag||dealing)return;
  if(returning){returning.cancel();returning=null;}
  const info=targetInfo(e.target);if(!info)return;
  const el=e.target.closest('.card');
  const d=drag={...info,x:e.clientX,y:e.clientY,id:e.pointerId,el,active:false,touch:e.pointerType==='touch',threshold:e.pointerType==='touch'?9:3};
  board.setPointerCapture(e.pointerId);
  if(info.index===undefined||!movable(game,info.col,info.index))return;
  e.preventDefault();
  const rect=el.getBoundingClientRect();d.dx=e.clientX-rect.left;d.dy=e.clientY-rect.top;d.originX=rect.left;d.originY=rect.top;
  d.nodes=[...board.querySelectorAll('.column[data-col="'+d.col+'"] .card')].slice(d.index);
});
function beginDrag(d){
  const rect=d.el.getBoundingClientRect();
  const ghost=document.createElement('div');ghost.className='drag-ghost';ghost.style.width=rect.width+'px';ghost.style.height=rect.height+'px';
  d.nodes.forEach(n=>{const copy=n.cloneNode(true);copy.classList.remove('selected','hint-source','drag-source');copy.style.setProperty('--top',(n.getBoundingClientRect().top-rect.top)+'px');ghost.append(copy);});
  d.ghost=ghost;$('drag-layer').append(ghost);d.nodes.forEach(n=>n.classList.add('drag-source'));
}
function targetAt(d,x,y){
  if(d.touch){
    const box=board.getBoundingClientRect();
    if(x<box.left||x>box.right||y<box.top-12||y>box.bottom+12)return null;
    const gap=parseFloat(getComputedStyle(board).columnGap);
    const col=Math.min(9,Math.floor((x-box.left+gap/2)*10/(box.width+gap)));
    return legalMove(game,d.col,d.index,col)?board.children[col]:null;
  }
  const first=d.ghost.firstElementChild.getBoundingClientRect();
  const pad=Math.min(12,Math.max(8,first.width*.08));
  let best=null,bestScore=-Infinity;
  for(const column of board.querySelectorAll('.column')){
    const col=Number(column.dataset.col);
    if(!legalMove(game,d.col,d.index,col))continue;
    const r=column.lastElementChild.getBoundingClientRect();
    const ox=Math.min(first.right,r.right)-Math.max(first.left,r.left);
    const oy=Math.min(first.bottom,r.bottom)-Math.max(first.top,r.top);
    const overlap=Math.max(0,ox)*Math.max(0,oy)/(first.width*first.height);
    const near=ox>=-pad&&oy>=-pad&&(ox>=first.width*.08||oy>=first.height*.08);
    if(overlap<.05&&!near)continue;
    const distance=Math.hypot((first.left+first.right-r.left-r.right)/2,(first.top+first.bottom-r.top-r.bottom)/2);
    const score=overlap*4-distance/Math.max(first.width,first.height)*.1;
    if(score>bestScore){bestScore=score;best=column;}
  }
  return best;
}
board.addEventListener('pointermove',e=>{
  const d=drag;if(!d||d.id!==e.pointerId||!d.nodes)return;
  if(!d.active&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>=d.threshold){beginDrag(d);d.active=true;selected=null;suggestion=null;document.querySelectorAll('.selected,.hint-source,.hint-target').forEach(el=>el.classList.remove('selected','hint-source','hint-target'));}
  if(!d.active)return;
  positionGhost(d,e.clientX,e.clientY);
  const target=targetAt(d,e.clientX,e.clientY);
  if(target!==d.target){d.target?.classList.remove('drop-target');target?.classList.add('drop-target');d.target=target;}
});
board.addEventListener('pointerup',e=>{
  const d=drag;if(!d||d.id!==e.pointerId)return;drag=null;
  if(board.hasPointerCapture(d.id))board.releasePointerCapture(d.id);
  if(!d.active){clearGhost(d);select(d.col,d.index);return;}
  positionGhost(d,e.clientX,e.clientY);const target=targetAt(d,e.clientX,e.clientY);d.target?.classList.remove('drop-target');
  if(target){clearGhost(d);if(tryMove(d.col,d.index,Number(target.dataset.col)))return;}
  status('Сюда нельзя переместить карты.');
  if(!d.ghost?.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches){clearGhost(d);return;}
  const animation=d.ghost.animate([{transform:d.ghost.style.transform},{transform:`translate3d(${d.originX}px,${d.originY}px,0)`}],{duration:160,easing:'ease-out',fill:'forwards'});
  returning=animation;const finish=()=>{clearGhost(d);if(returning===animation)returning=null;};animation.onfinish=finish;animation.oncancel=finish;
});
board.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag();});
board.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancelDrag();});
window.addEventListener('blur',()=>{cancelDrag();finishDealing();});
// Keyboard-generated clicks; pointer interactions handled above.
board.addEventListener('keydown',e=>{if(e.target.classList.contains('slot')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(Number(e.target.dataset.col),undefined);}});
board.addEventListener('click',e=>{if(e.detail!==0)return;const info=targetInfo(e.target);if(info)select(info.col,info.index);});
$('stock').onclick=doDeal;$('undo').onclick=undo;$('hint').onclick=doHint;
const dialog=$('dialog');
function modal(html){finishDealing();$('dialog-content').innerHTML=html;if(!dialog.open)dialog.showModal();}
function start(mode,restart=false){
  finishDealing();
  game=restart?clone(initial):newGame(mode);initial=clone(game);history=[];selected=null;suggestion=null;winShown=false;dialog.close();save();render();status('Раздача карт…');animateDealCards(initialDealOrder(game.columns),true,()=>status('Новая партия. Удачи!'));
}
function askNew(mode=game.difficulty){
  const label=mode===1?'1 масть':mode===2?'2 масти':'4 масти';
  modal('<div class="new-game-dialog"><h2>Новая игра</h2><p class="new-game-mode">'+label+'</p><p>Текущий расклад будет заменён.</p><div class="dialog-actions"><button class="quiet" id="cancel">Отмена</button><button class="primary" id="confirm">Начать</button></div></div>');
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
document.addEventListener('keydown',e=>{if(dialog.open)return;if(dealing){if(e.key==='Escape')finishDealing();return;}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}if(e.key==='Escape'){cancelDrag();selected=null;suggestion=null;render();}});
let lastTick=Date.now();
setInterval(()=>{const now=Date.now();if(!document.hidden&&!dialog.open&&game.completed.length<8&&game.moves>0){game.elapsed+=Math.min(2,(now-lastTick)/1000);clock();if(Math.floor(game.elapsed)%5===0)save();}lastTick=now;},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishDealing();save();lastTick=Date.now();});
window.addEventListener('pagehide',save);
let resizeFrame;
window.addEventListener('resize',()=>{
  finishDealing();
  cancelDrag();
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>render());
});
render();save();if(!restored)animateDealCards(initialDealOrder(game.columns),true);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

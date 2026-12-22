import {newGame,clone,movable,legalMove,move,deal,canDeal,hint,valid} from './engine.mjs?v=21.0';
import {TEN_PIPS,initialDealOrder,extraDealOrder,dealPresentation,movePresentation,collectionOrder,stackScale,victoryFrames,logicalPoint,logicalRect,spreadStack,spreadIndex,mobileStackLayout,mobileFaceGeometry,victoryCardRect,isTabletScreen,mobileIndexSize} from './presentation.mjs?v=30.0';
const $=id=>document.getElementById(id);
const coarse=matchMedia('(pointer:coarse)');
const portrait=matchMedia('(orientation:portrait)');
let tablet=false;
function syncDeviceLayout(){
  tablet=isTabletScreen(coarse.matches,screen.width||innerWidth,screen.height||innerHeight);
  document.documentElement.classList.toggle('tablet-layout',tablet);
  document.documentElement.classList.toggle('phone-layout',coarse.matches&&!tablet);
}
syncDeviceLayout();
const isRotated=()=>coarse.matches&&!tablet&&portrait.matches;
const point=e=>logicalPoint(e.clientX,e.clientY,isRotated(),innerWidth);
const rect=el=>logicalRect(el.getBoundingClientRect(),isRotated(),innerWidth);

const KEY='spider-studio:v1';
let game=newGame(),history=[],initial=clone(game),selected=null,suggestion=null,drag=null,winShown=false;
let storageOK=true,restored=false,dealing=null;
try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved&&valid(saved.game)){restored=true;game=saved.game;initial=valid(saved.initial)?saved.initial:clone(game);history=Array.isArray(saved.history)?saved.history.filter(valid).slice(-200):[];}
}catch{}
const preferences=['show-stats','empty-deal'];
const settingsKey='spider-studio:preferences';
function syncSettings(){
  const stats=document.querySelector('.stats');
  stats.classList.toggle('muted',!$('show-stats').checked);
  stats.setAttribute('aria-hidden',String(!$('show-stats').checked));
}
try{
  const savedPrefs=JSON.parse(localStorage.getItem(settingsKey)||'{}');
  for(const id of preferences)$(id).checked=savedPrefs[id]!==false;
}catch{}
syncSettings();
for(const id of preferences)$(id).onchange=()=>{
  syncSettings();
  try{localStorage.setItem(settingsKey,JSON.stringify(Object.fromEntries(preferences.map(key=>[key,$(key).checked]))));}
  catch{status('Настройки действуют до закрытия страницы.');}
  if(suggestion?.deal){suggestion=null;render();}
};
function save(){
  try{localStorage.setItem(KEY,JSON.stringify({game,history,initial}));storageOK=true;}
  catch{storageOK=false;}
  $('save-status').textContent=storageOK?'Партия сохраняется автоматически':'Нет доступа к локальному сохранению';
}
let statusTimer;
function status(text,visible=true){
  const message=$('status');
  clearTimeout(statusTimer);
  message.style.transitionDuration=visible?'':'0s';
  message.textContent=matchMedia('(pointer:coarse)').matches?({'Можно перемещать только открытые убывающие карты одной масти.':'Только открытые карты одной масти по убыванию.','Перед раздачей заполните все пустые столбцы.':'Заполните пустые столбцы.','В этот столбец нельзя переместить выбранные карты.':'Сюда нельзя перенести карты.'}[text]||text):text;
  message.classList.toggle('show',visible);
  if(visible)statusTimer=setTimeout(()=>message.classList.remove('show'),text.length>40?4500:2600);
}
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
function cardElement(c,i,col,top,displayOnly=false){
  const el=document.createElement(displayOnly?'div':'button');
  if(!displayOnly)el.type='button';
  el.className='card'+(!c.up?' back':red(c.suit)?' red':'');el.style.setProperty('--top',top+'px');
  el.style.zIndex=String(i+1);el.dataset.rank=c.rank;el.dataset.index=i;el.dataset.col=col;el.setAttribute('aria-label',c.up?rank(c.rank)+' '+suitName(c.suit):'Закрытая карта');
  if(!c.up){el.tabIndex=-1;return el;}
  const corner='<span class="corner">'+rank(c.rank)+'<b>'+suitIcon(c.suit)+'</b></span>';
  const center=c.rank>=11
    ? '<span aria-hidden="true" class="court court-'+rank(c.rank).toLowerCase()+'"><span>'+({11:'♞',12:'♛',13:'♚'}[c.rank])+'</span></span>'
    : '<span aria-hidden="true" class="pips '+(c.rank===1?'ace':'')+'">'+pipLayouts[c.rank].map(([x,y])=>[x,c.rank===10?y:50+(y-50)*1.24]).map(([x,y])=>'<span class="pip" style="--x:'+x+'%;--y:'+y+'%;--rotate:'+(y>50?180:0)+'deg">'+suitIcon(c.suit)+'</span>').join('')+'</span>';
  el.innerHTML=corner+center+corner.replace('corner','corner bottom-corner');
  return el;
}
function applyMobileFaceGeometry(card,width,height){
  if(card.classList.contains('back'))return;
  const g=mobileFaceGeometry(width,height,Number(card.dataset.rank),tablet);
  card.style.setProperty('--mobile-rank-size',mobileIndexSize(width,tablet)+'px');
  card.style.setProperty('--pip-band',g.band+'px');
  card.style.setProperty('--pip-size',g.size+'px');
}
function clock(){const t=Math.floor(game.elapsed);const value=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');const el=$('time');if(el.textContent!==value)el.textContent=value;}
function render(view=game,{checkWin=true,foundationCompleted=view.completed}={}){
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
  $('progress').textContent=foundationCompleted.length+' / 8';
  const board=$('board');board.replaceChildren();
  const available=board.parentElement.clientHeight-parseFloat(getComputedStyle(board.parentElement).paddingBlockStart)-parseFloat(getComputedStyle(board.parentElement).paddingBlockEnd)-parseFloat(getComputedStyle(document.querySelector('.table-top')).marginBottom);
  const gap=parseFloat(getComputedStyle(board).columnGap);
  const mobileLandscape=coarse.matches;
  board.parentElement.style.setProperty('--play-width',mobileLandscape?'100%':Math.max(10,available*2.31+gap*9)+'px');
  const w=(board.clientWidth-9*parseFloat(getComputedStyle(board).columnGap))/10;
  const touch=matchMedia("(pointer:coarse)").matches;
  // Set the row before measuring the remaining space for the ten columns.
  const table=board.parentElement;
  if(tablet)table.style.setProperty('--tablet-card-height',w/.66+'px');
  else table.style.removeProperty('--tablet-card-height');
  $('foundation').replaceChildren(...Array.from({length:8},(_,i)=>{
    const a=document.createElement('div'),suit=foundationCompleted[i];
    a.className='foundation-slot'+(suit?' done':'')+(red(suit)?' red':'');
    if(tablet&&suit){
      const face=cardElement({up:true,rank:1,suit},0,i,0,true);
      face.setAttribute('aria-hidden','true');
      a.setAttribute('role','img');
      a.setAttribute('aria-label','Собрана масть — '+suitName(suit));
      applyMobileFaceGeometry(face,w,w/.66);
      a.append(face);
    }else a.innerHTML=suit?'<span class="foundation-ace">A</span>'+suitIcon(suit):'☆';
    return a;
  }));
  const cardH=w/.66;const downGap=Math.max(5,Math.min(24,w*.155));const upGap=Math.max(touch?20:9,Math.min(43,w*(touch ? .40 : .31)));
  const space=board.clientHeight-cardH-4;
  const emptyHeight=touch?mobileStackLayout([],w,board.clientHeight,tablet).height:null;
  view.columns.forEach((c,col)=>{
    const column=document.createElement('div');column.className='column';column.dataset.col=col;
    const slot=document.createElement('div');slot.className='slot';slot.setAttribute('role','button');slot.tabIndex=0;slot.setAttribute('aria-label','Столбец '+(col+1));slot.dataset.col=col;slot.textContent='♠';column.append(slot);
    const scale=stackScale(c,space,upGap,downGap);let y=0;
    const mobile=touch?mobileStackLayout(c,w,board.clientHeight,tablet):null;
    // An empty place always uses its final full-size geometry, not the current compressed stack.
    if(mobile)slot.style.setProperty('--mobile-card-h',emptyHeight+'px');
    c.forEach((card,i)=>{
      const el=cardElement(card,i,col,mobile?mobile.tops[i]:y);
      if(mobile){
        el.style.setProperty('--mobile-card-h',mobile.height+'px');
        applyMobileFaceGeometry(el,w,mobile.height);
        if(card.up&&i<c.length-1){
          el.classList.add('exposed-index');
          el.style.setProperty('--index-size',mobile.indexSizes[i]+'px');
        }
      }
      if(selected?.col===col&&i>=selected.index)el.classList.add('selected');
      if(suggestion?.from===col&&i>=suggestion.index)el.classList.add('hint-source');
      column.append(el);
      if(i<c.length-1)y+=(card.up?upGap:downGap)*scale;
    });
    if(suggestion?.to===col)column.classList.add('hint-target');
    board.append(column);
  });
  if(checkWin&&view.completed.length===8&&!winShown){
    winShown=true;
    if(restored&&history.length===0)queueMicrotask(()=>{if(game.completed.length===8&&!dialog.open)showWin();});
    else celebrate();
  }
}
function commit(operation,animateExtra=false,drop=null){
  const before=clone(game);
  if(!operation())return false;
  history.push(before);if(history.length>200)history.shift();selected=null;suggestion=null;save();
  if(animateExtra){
    const view=dealPresentation(before,game);
    render(view);
    status('Раздача карт…',false);
    animateDealCards(extraDealOrder(before.columns),false,()=>{status('Новые карты розданы.',false);if(view!==game)collect(view);});
  }else if(drop&&game.completed.length>before.completed.length){
    const view=movePresentation(before,game,drop);
    render(view);collect(view);
  }else render();
  return true;
}
function tryMove(from,index,to){
  const completed=game.completed.length;
  if(!commit(()=>move(game,from,index,to),false,{from,index,to}))return false;
  if(game.completed.length>completed)status('Отлично! Полная масть собрана.',false);
  else status('Ход выполнен.',false);
  return true;
}
function doDeal(){
  if(dealing)return;
  if(!canDeal(game,$('empty-deal').checked)){status(game.stock.length?'Перед раздачей заполните все пустые столбцы.':'Все карты уже розданы.');return;}
  commit(()=>deal(game,$('empty-deal').checked),true);
}
function undo(){
  if(dealing||!history.length)return;
  const time=game.elapsed;game=history.pop();game.elapsed=time;winShown=false;selected=null;suggestion=null;save();render();status('Последний ход отменён.');
}
function doHint(){
  if(dealing)return;
  selected=null;suggestion=hint(game,$('empty-deal').checked);render();
  if(suggestion?.deal)status('Подсказка: раздайте новые карты.');
  else if(suggestion)status('Подсказка: перенесите отмеченные карты в подсвеченный столбец.');
  else status('Полезных ходов не найдено. Попробуйте отменить ход или начните новую игру.');
}
function select(col,index){
  if(dealing)return;
  if(selected&&selected.col!==col){
    if(tryMove(selected.col,selected.index,col))return;
    if(index===undefined){status('В этот столбец нельзя переместить выбранные карты.');return;}
  }
  suggestion=null;
  if(index!==undefined&&movable(game,col,index)){
    if(selected?.col===col&&selected.index===index){selected=null;status('Выбор отменён.',false);}
    else{selected={col,index};status('Выберите столбец, куда переместить карты.',false);}
  }else if(index!==undefined){status('Можно перемещать только открытые убывающие карты одной масти.');}
  else {selected=null;status('Сначала выберите карты.');}
  render();
}
const board=$('board');
const dealLayer=$('deal-layer');
function motionOK(){return !document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!!Element.prototype.animate;}
function flyingCard(card,rect,kind){
  const flight=document.createElement('div');
  flight.className='deal-flight '+kind;
  flight.style.width=rect.width+'px';flight.style.height=rect.height+'px';
  card.tabIndex=-1;card.className='card'+(card.classList.contains('red')?' red':'');
  if(coarse.matches)applyMobileFaceGeometry(card,rect.width,rect.height);
  flight.append(card);dealLayer.append(flight);
  return flight;
}
function collect(view){
  const runs=collectionOrder(view,game);
  if(!runs.length||!motionOK()){render();return;}
  // Take all outgoing geometry from the temporary completed run before
  // replacing it. The field below is already in its final state throughout
  // the flight, including full-size empty places and newly revealed faces.
  const plans=runs.map(({col,start,slot})=>({
    target:rect($('foundation').children[slot]),
    cards:Array.from(board.children[col].querySelectorAll('.card')).slice(start,start+13).reverse()
      .map(node=>({copy:node.cloneNode(true),r:rect(node)}))
  }));
  render(game,{checkWin:false,foundationCompleted:view.completed});
  const batch=dealing={entries:[],after:()=>render(),remaining:runs.length*13};
  board.inert=true;board.setAttribute('aria-busy','true');
  $('stock').disabled=$('undo').disabled=$('hint').disabled=true;
  try{
    plans.forEach(({target:t,cards},n)=>cards.forEach(({copy,r},i)=>{
      const flight=flyingCard(copy,r,'collect');
      const entry={flight,node:copy};batch.entries.push(entry);
      flight.style.zIndex=String(13-i);
      const at=(x,y,k)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+')';
      const first=at(r.x,r.y,1);
      const scale=Math.min(1,t.width/r.width,t.height/r.height);
      const last=at(t.x+(t.width-r.width)/2,t.y+(t.height-r.height)/2,scale);
      entry.animation=flight.animate([{transform:first},{transform:last}],
        {duration:460,delay:35+n*185+i*37,easing:'cubic-bezier(.32,.13,.32,1)',fill:'both'});
      entry.animation.onfinish=()=>{if(dealing===batch&&!--batch.remaining)finishDealing();};
    }));
  }catch{finishDealing();}
}

let celebration=null;
function endCelebration(prompt=true){
  if(!celebration)return;
  clearTimeout(celebration.timer);celebration=null;
  document.body.classList.remove('celebrating');
  document.querySelectorAll('.emptied').forEach(el=>el.classList.remove('emptied'));
  dealLayer.replaceChildren();
  if(prompt&&game.completed.length===8&&!dialog.open)showWin();
}
function celebrate(){
  if(!motionOK()){showWin();return;}
  setMenu(false);status('Победа!',false);
  document.body.classList.add('celebrating');
  const state=celebration={count:0,timer:null};
  const slots=Array.from($('foundation').children);
  const tableBounds=rect(board);
  const sample=rect(board.querySelector('.column .slot'));
  const rects=slots.map(el=>coarse.matches?victoryCardRect(rect(el),sample,tableBounds):rect(el));
  function drop(){
    if(celebration!==state)return;
    const i=state.count++,j=i%8,rank=1+Math.floor(i/8),r=rects[j];
    const card=cardElement({up:true,suit:game.completed[j],rank},0,0,0);
    const flight=flyingCard(card,r,'fall');
    const frames=victoryFrames(r,document.body.clientHeight,i);
    const anim=flight.animate(frames,{duration:1920-310*(1-Math.exp(-i/25)),fill:'both'});
    if(rank===13)slots[j].classList.add('emptied');
    anim.onfinish=()=>{flight.remove();if(i===103&&celebration===state)endCelebration();};
    if(i<103)state.timer=setTimeout(drop,98+124*Math.exp(-i/17));
  }
  state.timer=setTimeout(drop,480);
}
document.addEventListener('click',e=>{
  if(!celebration)return;
  e.stopImmediatePropagation();e.preventDefault();endCelebration();
},true);
document.addEventListener('keydown',e=>{
  if(celebration&&['Escape','Enter',' '].includes(e.key)){
    e.stopImmediatePropagation();e.preventDefault();endCelebration();
  }
},true);

function finishDealing(showFinal=true){
  const batch=dealing;if(!batch)return;
  dealing=null;
  for(const entry of batch.entries){
    if(entry.animation){entry.animation.onfinish=null;entry.animation.cancel();}
    land(entry);
  }
  dealLayer.replaceChildren();board.inert=false;board.removeAttribute('aria-busy');
  // Restore controls to the post-deal state rather than their old state.
  $('stock').disabled=!game.stock.length||game.completed.length===8;
  $('undo').disabled=!history.length;$('hint').disabled=game.completed.length===8;
  if(showFinal)batch.after?.();
}
function land(entry){
  // Paint the face and retire the outline in the same rendering update.
  entry.node.classList.remove('deal-pending');
  entry.slot?.classList.remove('awaiting');
  entry.flight.remove();
}
function animateDealCards(order,opening,after=null){
  if(!order.length||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate){
    after?.();return;
  }
  const source=rect($('stock'));
  const entries=order.map(({col,index})=>{
    const node=board.querySelector('.column[data-col="'+col+'"] .card[data-index="'+index+'"]');
    return node?{node,rect:rect(node)}:null;
  }).filter(Boolean);
  if(entries.length!==order.length||!source.width||entries.some(e=>!e.rect.width)||document.hidden){
    after?.();return;
  }
  const batch=dealing={entries:[],after,remaining:entries.length};
  board.inert=true;board.setAttribute('aria-busy','true');
  $('stock').disabled=true;$('undo').disabled=true;$('hint').disabled=true;
  const step=opening?22:47,duration=opening?340:360;
  try{
    entries.forEach(({node,rect},i)=>{
      const flight=document.createElement('div');flight.className='deal-flight';
      flight.style.width=rect.width+'px';flight.style.height=rect.height+'px';
      const back=document.createElement('div');back.className='card back';
      back.style.setProperty('--top','0px');flight.append(back);
      const slot=!opening&&node.dataset.index==='0'?node.previousElementSibling:null;
      const entry={node,flight,slot,animation:null};batch.entries.push(entry);
      slot?.classList.add('awaiting');
      node.classList.add('deal-pending');dealLayer.append(flight);
      const sx=source.left+(source.width-rect.width)/2,sy=source.top+(source.height-rect.height)/2;
      const animation=flight.animate([
        {transform:'translate3d('+sx+'px,'+sy+'px,0)',opacity:1},
        {transform:'translate3d('+rect.left+'px,'+rect.top+'px,0)',opacity:1}
      ],{delay:i*step,duration,easing:'cubic-bezier(.29,.14,.33,1)',fill:'forwards'});
      entry.animation=animation;
      animation.onfinish=()=>{
        if(dealing!==batch)return;
        land(entry);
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
const returns=new WeakMap();
function clearSpread(d){
  if(!d?.spread)return;
  d.spread.cards.forEach((node,i)=>{
    node.style.setProperty('--top',d.spread.original[i]+'px');
    node.classList.remove('spread-focus','spread-muted');node.style.removeProperty('--spread-index-size');
  });
  d.column.classList.remove('spread-open');
  d.spread.badge?.remove();
  d.spread=null;
}
function clearCarry(d){
  if(!d)return;
  clearTimeout(d.hold);
  if(d.frame)cancelAnimationFrame(d.frame);
  d.ghost?.remove();
  d.target?.classList.remove('drop-target');
  clearSpread(d);
  for(const item of d.sourcePreview||[]){
    item.node.style.setProperty('--top',item.top);
    item.node.style.setProperty('--mobile-card-h',item.height);
  }
  d.sourcePreview=null;
  for(const node of d.nodes||[]){
    node.classList.remove('carried','mobile-carried');
    node.style.removeProperty('translate');
  }
  board.classList.remove('grabbing');
  document.body.classList.remove('carrying','mobile-dragging');
  d.column?.classList.remove('moving','exposed');
}
function cancelDrag(){
  const d=drag;drag=null;clearCarry(d);
  if(d&&board.hasPointerCapture(d.id))board.releasePointerCapture(d.id);
}
function prepareCarry(d,index){
  if(!movable(game,d.col,index))return false;
  d.index=index;
  d.nodes=Array.from(d.column.querySelectorAll('.card')).slice(index);
  for(const node of d.nodes)returns.get(node)?.cancel();
  d.positions=d.nodes.map(rect);d.rect=d.positions[0];
  d.targets=Array.from(board.children).filter(c=>legalMove(game,d.col,index,+c.dataset.col))
    .map(column=>({column,r:rect(column.lastElementChild)}));
  if(d.touch){
    d.ghost?.remove();
    const ghost=document.createElement('div');ghost.className='mobile-carry-layer';
    ghost.setAttribute('aria-hidden','true');ghost.inert=true;
    Object.assign(ghost.style,{left:d.rect.left+'px',top:d.rect.top+'px',width:d.rect.width+'px',
      height:(d.positions.at(-1).bottom-d.rect.top)+'px',visibility:'hidden'});
    d.nodes.forEach((node,i)=>{
      const copy=node.cloneNode(true);
      copy.classList.remove('carried','selected','hint-source','spread-focus','spread-muted','mobile-carried');
      copy.style.top=(d.positions[i].top-d.rect.top)+'px';
      if(d.spread)copy.style.setProperty('--index-size',node.style.getPropertyValue('--spread-index-size')||'18px');
      ghost.append(copy);
    });
    document.body.append(ghost);d.ghost=ghost;
  }else{
    d.column.classList.add('moving');board.classList.add('grabbing');
    for(const node of d.nodes)node.classList.add('carried');
  }
  return true;
}
function showSpread(d){
  if(drag!==d||d.active)return;
  const cards=Array.from(d.column.querySelectorAll('.card'));
  const first=game.columns[d.col].findIndex(c=>c.up);
  if(first<0||cards.length-first<2)return;
  d.ghost?.remove();d.ghost=null;d.nodes=null;
  d.column.classList.remove('moving','exposed');
  const bounds=rect(board),tableTop=rect(document.querySelector('.table-top'));
  const cardBounds=rect(cards.at(-1));
  const cardHeight=cardBounds.height;
  const original=cards.map(n=>parseFloat(n.style.getPropertyValue('--top')));
  const chosen=Math.max(first,Math.min(cards.length-1,d.index??cards.length-1));
  const badge=document.createElement('span');badge.className='spread-rank';badge.setAttribute('aria-hidden','true');
  d.column.append(badge);
  d.spread={cards,first,original,anchorIndex:chosen,focus:chosen,anchorY:d.y,anchorX:d.x,top:bounds.top,
    min:tablet?0:Math.min(0,tableTop.top-bounds.top+2),max:Math.max(0,board.clientHeight-cardHeight-2),cardHeight,cardWidth:cardBounds.width,badge};
  d.column.classList.add('spread-open');
  updateSpread(d,d.y,chosen);
}
function updateSpread(d,y,forced){
  const sp=d.spread;
  const focus=forced??spreadIndex(sp.anchorIndex-sp.first,sp.cards.length-sp.first,y,sp.anchorY,
    sp.top+sp.min,sp.top+sp.max+sp.cardHeight)+sp.first;
  sp.focus=focus;
  const positions=spreadStack(sp.cards.length-sp.first,focus-sp.first,y-sp.top-12,sp.min,sp.max,tablet?Math.min(48,Math.max(30,sp.cardWidth*.46)):30);
  sp.cards.forEach((node,i)=>{
    if(i<sp.first)node.style.setProperty('--top',Math.max(sp.min,Math.min(sp.original[i],positions[0]-(sp.first-i)*2))+'px');
    else {
      node.style.setProperty('--top',positions[i-sp.first]+'px');
      const room=positions[i-sp.first+1]-positions[i-sp.first];
      if(Number.isFinite(room))node.style.setProperty('--spread-index-size',Math.max(8,Math.min(tablet?mobileIndexSize(sp.cardWidth,true):20,room-2))+'px');
    }
    node.classList.toggle('spread-focus',i===focus);
    node.classList.toggle('spread-muted',i>=sp.first&&!movable(game,d.col,i));
  });
  const card=game.columns[d.col][focus];
  sp.badge.innerHTML=rank(card.rank)+suitIcon(card.suit);
  sp.badge.classList.toggle('red',red(card.suit));
  sp.badge.classList.toggle('invalid',!movable(game,d.col,focus));
  sp.badge.style.top=(positions[focus-sp.first]+1)+'px';
}
board.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||game.completed.length===8||dealing)return;
  if(drag&&drag.id===e.pointerId)cancelDrag();
  if(drag)return;
  const info=targetInfo(e.target);if(!info)return;
  const p=point(e);
  const d=drag={...info,x:p.x,y:p.y,id:e.pointerId,active:false,touch:e.pointerType==='touch',threshold:e.pointerType==='touch'?2:0,
    column:board.children[info.col]};
  board.setPointerCapture(e.pointerId);
  e.preventDefault();
  if(d.touch&&game.columns[d.col].filter(c=>c.up).length>1)
    d.hold=setTimeout(()=>showSpread(d),280);
  prepareCarry(d,info.index);
});
function targetAt(d,dx,dy){
  const {left,top,right,bottom,width,height}=d.rect;
  const first={left:left+dx,top:top+dy,right:right+dx,bottom:bottom+dy,width,height};
  const pad=Math.min(12,Math.max(8,first.width*.08));
  let best=null,bestScore=-Infinity;
  for(const {column,r} of d.targets){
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
function previewExposedBacks(d){
  // When the whole face-up tail is lifted, display only the remaining backs
  // in the exact geometry they will have after the legal move. On cancel,
  // clearCarry restores the original values before returning the dragged stack.
  const remainder=game.columns[d.col].slice(0,d.index);
  if(!remainder.length||remainder.some(card=>card.up))return;
  const w=d.rect.width;
  const layout=mobileStackLayout(remainder,w,board.clientHeight,tablet);
  const nodes=Array.from(d.column.querySelectorAll('.card')).slice(0,d.index);
  d.sourcePreview=nodes.map((node,i)=>{
    const original={node,top:node.style.getPropertyValue('--top'),height:node.style.getPropertyValue('--mobile-card-h')};
    node.style.setProperty('--top',layout.tops[i]+'px');
    node.style.setProperty('--mobile-card-h',layout.height+'px');
    return original;
  });
}
function carry(d,p){
  let dx=p.x-d.x,dy=p.y-d.y;
  if(d.spread){
    if(Math.abs(p.x-d.spread.anchorX)<18){
      updateSpread(d,p.y);return;
    }
    const index=d.spread.focus;
    if(!movable(game,d.col,index))return;
    // Keep the revealed stack at its exact displayed position as the drag begins.
    if(!prepareCarry(d,index))return;
    const handOffsetX=Math.max(0,Math.min(d.rect.width,d.spread.anchorX-d.rect.left));
    d.x=d.rect.left+handOffsetX;d.y=p.y;
    clearSpread(d);
    dx=p.x-d.x;dy=p.y-d.y;
  }
  if(!d.nodes)return;
  if(!d.active){
    if(!(dx||dy)||Math.hypot(dx,dy)<d.threshold)return;
    d.active=true;clearTimeout(d.hold);selected=null;suggestion=null;
    board.querySelectorAll('.selected,.hint-source,.hint-target').forEach(el=>el.classList.remove('selected','hint-source','hint-target'));
    d.column.classList.add('moving');board.classList.add('grabbing');
    if(d.index===0)d.column.classList.add('exposed');
    if(d.touch){
      document.body.classList.add('mobile-dragging');
      for(const node of d.nodes)node.classList.add('mobile-carried');
      previewExposedBacks(d);
      d.ghost.style.visibility='visible';
    }else{
      document.body.classList.add('carrying');
    }
  }
  if(dx===d.lastX&&dy===d.lastY)return;
  d.lastX=dx;d.lastY=dy;
  if(d.ghost)d.ghost.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
  else for(const node of d.nodes)node.style.translate=dx+'px '+dy+'px';
  const target=targetAt(d,dx,dy);
  if(target!==d.target){d.target?.classList.remove('drop-target');target?.classList.add('drop-target');d.target=target;}
}
function trackPointer(e){
  const d=drag;
  if(!d||d.id!==e.pointerId)return;
  if(e.pointerType==='mouse'&&!(e.buttons&1)){cancelDrag();return;}
  if(d.touch){
    // Use one event stream. Chromium already coalesces touch pointermove events.
    const p=point(e);
    d.latest=p;
    if(!d.spread&&Math.hypot(p.x-d.x,p.y-d.y)>=d.threshold)clearTimeout(d.hold);
    if(d.spread){if(!d.frame)d.frame=requestAnimationFrame(()=>{d.frame=0;if(drag===d)carry(d,d.latest);});}
    else carry(d,p);
  }else{
    if(e.type==='pointerrawupdate')d.rawTime=e.timeStamp;
    else if(e.timeStamp<=d.rawTime)return;
    carry(d,point(e));
  }
}
board.addEventListener('pointermove',trackPointer,{passive:true});
if('onpointerrawupdate' in window)board.addEventListener('pointerrawupdate',e=>{if(e.pointerType!=='touch')trackPointer(e);},{passive:true});
board.addEventListener('contextmenu',e=>e.preventDefault());
board.addEventListener('dragstart',e=>e.preventDefault());
function settle(nodes,positions,dx,dy){
  if(!motionOK())return;
  // Read every destination before making writes, avoiding alternating layout/paint.
  const ends=nodes.map(rect);
  nodes.forEach((node,i)=>{
    const x=positions[i].left+dx-ends[i].left,y=positions[i].top+dy-ends[i].top;
    const dh=positions[i].height-ends[i].height;
    if(Math.abs(x)+Math.abs(y)+Math.abs(dh)<.4)return;
    const first={translate:x+'px '+y+'px'},last={translate:'0px 0px'};
    if(Math.abs(dh)>.4){first.height=positions[i].height+'px';last.height=ends[i].height+'px';}
    returns.set(node,node.animate([first,last],{duration:125,easing:'cubic-bezier(.15,.65,.3,1)'}));
  });
}
board.addEventListener('pointerup',e=>{
  const d=drag;if(!d||d.id!==e.pointerId)return;
  const p=point(e);
  if(d.spread&&Math.abs(p.x-d.spread.anchorX)<18){
    updateSpread(d,p.y);const index=d.spread.focus;const col=d.col;cancelDrag();
    if(movable(game,col,index)){selected=null;select(col,index);status('Выберите столбец для переноса.');}
    else status('Только открытые карты одной масти по убыванию.');
    return;
  }
  carry(d,p);
  const destination=d.target?Number(d.target.dataset.col):null;
  const start=destination===null?0:game.columns[destination].length;
  const dx=d.lastX??0,dy=d.lastY??0;
  const positions=d.positions;
  cancelDrag();
  if(!d.active){select(d.col,d.index);return;}
  if(d.target&&tryMove(d.col,d.index,destination)){
    if(d.touch&&!dealing&&positions){
      const nodes=Array.from(board.children[destination].querySelectorAll('.card')).slice(start,start+positions.length);
      if(nodes.length===positions.length)settle(nodes,positions,dx,dy);
    }
    return;
  }
  if(positions&&d.nodes)settle(d.nodes,positions,dx,dy);
  status('Сюда нельзя переместить карты.');
});
board.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag();});
board.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancelDrag();});
window.addEventListener('blur',()=>{cancelDrag();finishDealing();});
// Keyboard-generated clicks; pointer interactions handled above.
board.addEventListener('keydown',e=>{if(e.target.classList.contains('slot')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(Number(e.target.dataset.col),undefined);}});
board.addEventListener('click',e=>{if(e.detail!==0)return;const info=targetInfo(e.target);if(info)select(info.col,info.index);});
const menu=$('game-menu'),trigger=$('menu-trigger'),actions=$('menu-list');
function setMenu(open,restoreFocus=false){
  actions.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
  if(open)$('status').classList.remove('show');
  if(restoreFocus)trigger.focus({preventScroll:true});
}
trigger.onclick=()=>setMenu(actions.hidden);
actions.addEventListener('click',e=>{
  if(e.target.closest('button'))setMenu(false,true);
},true);
document.addEventListener('pointerdown',e=>{
  if(!actions.hidden&&!menu.contains(e.target))setMenu(false);
});
document.addEventListener('focusin',e=>{
  if(!actions.hidden&&!menu.contains(e.target))setMenu(false);
});
$('stock').onclick=doDeal;$('undo').onclick=undo;$('hint').onclick=doHint;
const dialog=$('dialog');
function modal(html){if(dealing){finishDealing(false);render();}endCelebration(false);$('dialog-content').innerHTML=html;if(!dialog.open)dialog.showModal();}
function start(mode,restart=false){
  endCelebration(false);finishDealing(false);
  game=restart?clone(initial):newGame(mode);initial=clone(game);history=[];selected=null;suggestion=null;winShown=false;dialog.close();save();render();status('Раздача карт…',false);animateDealCards(initialDealOrder(game.columns),true,()=>status('Новая партия. Удачи!',false));
}
function askNew(mode=game.difficulty){
  const label=mode===1?'1 масть':mode===2?'2 масти':'4 масти';
  modal('<div class="new-game-dialog"><h2>Новая игра</h2><p class="new-game-mode">'+label+'</p><p>Текущий расклад будет заменён.</p><div class="dialog-actions"><button class="quiet" id="cancel">Отмена</button><button class="primary" id="confirm">Начать</button></div></div>');
  $('cancel').onclick=()=>dialog.close();$('confirm').onclick=()=>start(mode);
}
$('new').onclick=()=>{
  if(!matchMedia('(pointer:coarse)').matches){askNew();return;}
  modal('<h2>Новая игра</h2><p>Текущий расклад будет заменён.</p><div class="mobile-modes"><button class="primary" data-start="1">1 масть</button><button class="primary" data-start="2">2 масти</button><button class="primary" data-start="4">4 масти</button></div><div class="dialog-actions"><button class="quiet" id="cancel">Отмена</button></div>');
  $('cancel').onclick=()=>dialog.close();dialog.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>start(Number(b.dataset.start)));
};
const mobileQuery=matchMedia('(pointer:coarse)');
const statsNode=document.querySelector('.stats'), gamebar=document.querySelector('.gamebar');
const topActions=document.querySelector('.top-actions'), header=document.querySelector('.topbar');
const tableTopNode=document.querySelector('.table-top');
function mobileLayout(){
  if(mobileQuery.matches){tableTopNode.append(statsNode,topActions);}
  else{header.append(topActions);gamebar.append(statsNode);}
}
mobileLayout();mobileQuery.addEventListener('change',()=>{syncDeviceLayout();mobileLayout();render();});
const fullscreenButton=$('fullscreen-toggle');
function syncFullscreen(){
  const active=!!document.fullscreenElement;
  const label=active?'Выйти из полноэкранного режима':'На весь экран';
  fullscreenButton.setAttribute('aria-label',label);
  fullscreenButton.title=label;
  fullscreenButton.setAttribute('aria-pressed',String(active));
  $('mobile-fullscreen').textContent=label;
}
async function fullScreen(){
  try{
    if(document.fullscreenElement){
      screen.orientation?.unlock?.();
      await document.exitFullscreen();
      return;
    }
    if(!document.documentElement.requestFullscreen)throw new Error('Fullscreen unavailable');
    await document.documentElement.requestFullscreen({navigationUI:'hide'});
    if(!tablet){try{await screen.orientation?.lock?.('landscape');}catch{}}
  }catch{status('Полный экран недоступен. Откройте игру в Chrome.');}
}
fullscreenButton.onclick=fullScreen;
$('mobile-fullscreen').onclick=fullScreen;
document.addEventListener('fullscreenchange',()=>{syncFullscreen();cancelDrag();if(!dealing)render();});
syncFullscreen();

document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{const mode=Number(b.dataset.mode);if(mode!==game.difficulty)askNew(mode);});
$('rules').onclick=()=>{
  modal('<h2>Как играть</h2><p>Соберите восемь последовательностей одной масти, от короля до туза.</p><ul><li>Перемещайте открытую карту на карту на один ранг старше. Масть цели может отличаться.</li><li>Группу карт можно перемещать, если они одной масти и идут по убыванию.</li><li>В пустой столбец можно положить любую допустимую карту или группу.</li><li>Раздача добавляет по карте в каждый из 10 столбцов. В меню можно запретить раздачу при пустых столбцах.</li><li>Полная последовательность автоматически убирается с поля.</li></ul><p>Перетаскивайте мышью или пальцем. Можно также нажать на карту, затем на столбец назначения.</p><div class="dialog-actions"><button class="quiet" id="restart">Повторить расклад</button><button class="primary" id="close">Понятно</button></div>');
  $('close').onclick=()=>dialog.close();$('restart').onclick=()=>{modal('<h2>Повторить расклад?</h2><p>Все ходы текущей партии будут сброшены.</p><div class="dialog-actions"><button class="quiet" id="cancel">Отмена</button><button class="primary" id="confirm">Повторить</button></div>');$('cancel').onclick=()=>dialog.close();$('confirm').onclick=()=>start(game.difficulty,true);};
};
function showWin(){
  modal('<h2>Победа!</h2><p>Все восемь мастей собраны. Отличная партия.</p><p>Ходов: '+game.moves+' · Очков: '+game.score+'</p><div class="dialog-actions"><button class="quiet" id="close">Закрыть</button><button class="primary" id="again">Новая игра</button></div>');
  $('close').onclick=()=>dialog.close();$('again').onclick=()=>start(game.difficulty);
}
document.addEventListener('keydown',e=>{if(dialog.open||celebration)return;
  if(!actions.hidden){
    if(e.key==='Escape'){e.preventDefault();setMenu(false,true);}
    return;
  }
  if(dealing){if(e.key==='Escape')finishDealing();return;}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}if(e.key==='Escape'){cancelDrag();selected=null;suggestion=null;render();}});
let lastTick=Date.now();
setInterval(()=>{const now=Date.now();if(!document.hidden&&!dialog.open&&game.completed.length<8&&game.moves>0){game.elapsed+=Math.min(2,(now-lastTick)/1000);clock();if(Math.floor(game.elapsed)%5===0)save();}lastTick=now;},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();finishDealing();endCelebration();}save();lastTick=Date.now();});
window.addEventListener('pagehide',save);
let resizeTimer;let viewportSize=innerWidth+'x'+innerHeight;window.addEventListener('resize',()=>{const size=innerWidth+'x'+innerHeight;if(size===viewportSize)return;viewportSize=size;syncDeviceLayout();cancelDrag();endCelebration();if(dealing)finishDealing(false);clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!drag)render();},60);});
document.fonts.ready.then(()=>{if(!dealing&&!celebration&&!drag)render();});
render();save();if(!restored)animateDealCards(initialDealOrder(game.columns),true);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

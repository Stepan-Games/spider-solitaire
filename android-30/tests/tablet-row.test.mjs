import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as display from '../presentation.mjs';
import {newGame} from '../engine.mjs';

// Exercise the real render function with simulated layout measurements.
// CSS painting and physical touch interaction require a device check.
const source=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
const renderer=source.slice(source.indexOf('const rank='),source.indexOf('function commit('));
function element(tag){
  const el={tag,style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},
    children:[],dataset:{},setAttribute(k,v){this[k]=v},append(...nodes){this.children.push(...nodes)},
    replaceChildren(...nodes){this.children=nodes}};
  el.classList={contains:k=>(el.className||'').split(' ').includes(k),add:k=>el.className+=' '+k,toggle(){}};
  return el;
}
function draw(width,height,tablet,completed,remaining){
  const elements={},$=id=>elements[id]??=element('div');
  const board=$('board'),table=board.parentElement=element('section');
  const gap=tablet?Math.max(4,Math.min(12,width*.0065)):2;
  const padding=tablet?Math.max(5,Math.min(14,width*.008)):3;
  table.clientHeight=height-8;
  board.clientWidth=Math.round(width-8-2*padding);
  Object.defineProperty(board,'clientHeight',{get(){
    return Math.floor(table.clientHeight-padding*2-(tablet?50+parseFloat(table.style['--tablet-card-height'])+Math.max(8,width*.01)+24:53));
  }});
  const game=newGame();game.completed=completed;game.stock.length=remaining;
  runInNewContext(renderer+'\nrender(game,{checkWin:false});',{
    ...display,game,tablet,$,history:[],coarse:{matches:true},matchMedia:()=>({matches:true}),
    selected:null,suggestion:null,finishDealing(){},cancelDrag(){},
    document:{createElement:element,querySelectorAll:()=>[],querySelector:()=>element('div')},
    getComputedStyle:()=>({columnGap:gap+'px',paddingBlockStart:'0px',paddingBlockEnd:'0px',marginBottom:'8px'})
  });
  return {board,table,$,w:(board.clientWidth-9*gap)/10};
}
test('tablet stock and eight foundations use tableau height across rotation and browser chrome changes',()=>{
  for(const [width,height] of [[1170,646],[766,1050],[1024,565],[670,920],[1280,800],[800,1280],[2048,1130],[1340,1838]]){
    for(const n of [0,1,4,8]){
      const {board,table,$,w}=draw(width,height,true,['♥','♣','♦','♠','♥','♣','♦','♠'].slice(0,n),n?0:50);
      const h=parseFloat(table.style['--tablet-card-height']);
      assert.equal(h,w/.66);
      assert.equal(board.children.length,10);
      assert.equal($('foundation').children.length,8);
      assert.equal($('stock-cards').children[0].className,n?'empty-stock':'back');
      for(const col of board.children){
        const card=col.children.at(-1);
        assert.equal(parseFloat(card.style['--mobile-card-h']),h);
        assert(parseFloat(card.style['--top'])+h<=board.clientHeight);
      }
      $('foundation').children.forEach((slot,i)=>{
        if(i>=n){assert.equal(slot.innerHTML,'☆');return}
        const ace=slot.children[0];
        assert.equal(ace.tag,'div');
        assert.equal(ace.dataset.rank,1);
        assert.equal(ace.classList.contains('red'),i%2===0);
        assert.match(ace.innerHTML,/bottom-corner/);
        assert.match(ace.innerHTML,/pips ace/);
      });
    }
  }
});
test('phones retain compact counters and no tablet height override',()=>{
  const {table,$}=draw(800,360,false,['♠'],40);
  assert.equal(table.style['--tablet-card-height'],undefined);
  assert.match($('foundation').children[0].innerHTML,/foundation-ace/);
});

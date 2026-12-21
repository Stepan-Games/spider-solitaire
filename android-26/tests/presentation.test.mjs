import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,clone,deal,valid} from '../engine.mjs';
import {TEN_PIPS,initialDealOrder,extraDealOrder,dealPresentation} from '../presentation.mjs';

test('initial deal covers 54 cards exactly once in row-by-row order',()=>{
  const game=newGame();
  const order=initialDealOrder(game.columns);
  assert.equal(order.length,54);
  assert.equal(new Set(order.map(({col,index})=>col+':'+index)).size,54);
  assert.deepEqual(order.slice(0,10),Array.from({length:10},(_,col)=>({col,index:0})));
  assert.deepEqual(order.slice(-4),Array.from({length:4},(_,col)=>({col,index:5})));
  for(const {col,index} of order)assert(game.columns[col][index]);
});
test('normal stock deal maps every new card to the intended destination',()=>{
  const before=newGame(2);const after=clone(before);assert(deal(after));
  const order=extraDealOrder(before.columns);assert.equal(order.length,10);
  const view=dealPresentation(before,after);assert.equal(view,after);
  order.forEach(({col,index},i)=>assert.equal(view.columns[col][index].id,before.stock.at(-1-i).id));
  assert(valid(after));
});
test('stock deal completing a run retains a temporary view, not mutated game state',()=>{
  const before=newGame(1,()=>.5);
  const all=[...before.columns.flat(),...before.stock];
  const run=Array.from({length:13},(_,i)=>all.find(c=>c.rank===13-i));
  const other=all.filter(c=>!run.some(r=>r.id===c.id));
  const play=other.slice(0,42);
  before.columns=[run.slice(0,12).map(c=>({...c,up:true})),
    ...Array.from({length:9},(_,i)=>play.slice(Math.floor(42*i/9),Math.floor(42*(i+1)/9)))];
  before.stock=[...other.slice(42),run[12]];
  assert(valid(before));
  const savedBefore=clone(before),after=clone(before);
  assert(deal(after));assert.equal(after.completed.length,1);assert(valid(after));
  const savedAfter=clone(after);
  const view=dealPresentation(before,after);
  assert.equal(view.completed.length,0);assert.equal(view.columns[0].length,13);
  assert.equal(view.columns[0].at(-1).id,run[12].id);assert(valid(view));
  assert.deepEqual(before,savedBefore);assert.deepEqual(after,savedAfter);
  extraDealOrder(before.columns).forEach(({col,index},i)=>assert.equal(view.columns[col][index].id,before.stock.at(-1-i).id));
});
test('ten has 10 symmetric pips and conservative corner clearance across screen sizes',()=>{
  assert.equal(TEN_PIPS.length,10);
  for(const [x,y] of TEN_PIPS)assert(TEN_PIPS.some(([a,b])=>a===100-x&&b===100-y));
  // The ten uses the full height of the card. Protect both corner indices
  // with horizontal spacing, including the small suit under the two digits.
  const pipWidth=21.5, indexSize=17, inset=3.5, digitWidth=.497;
  const textRight=inset+2*digitWidth*indexSize;
  const suitRight=inset+6.8+indexSize*.58*.8/2;
  for(const [x,y] of TEN_PIPS){
    const dx=Math.max(0,Math.min(x,100-x)-textRight);
    const dy=Math.max(0,Math.min(y,100-y)/.66-(3/.66+indexSize*.95));
    assert(Math.hypot(dx,dy)>pipWidth/2);
    assert(Math.min(x,100-x)-pipWidth/2>suitRight);
    assert(Math.min(y,100-y)>pipWidth*.66/2);
  }
  assert.equal(new Set(TEN_PIPS.map(p=>p.join(','))).size,10);
  assert.deepEqual(TEN_PIPS.filter(([x])=>x===30).map(([,y])=>y),[17,38,62,83]);
});

import {movePresentation,collectionOrder,stackScale} from '../presentation.mjs';
import {move} from '../engine.mjs';
test('winning drop preserves the last 13 cards for flight and does not change either snapshot',()=>{
  const before=newGame(1);
  const all=[...before.columns.flat(),...before.stock];
  before.stock=[];before.completed=Array(7).fill('♠');
  before.columns=Array.from({length:10},()=>[]);
  before.columns[0]=Array.from({length:13},(_,i)=>({...all.find(c=>c.rank===13-i),up:true}));
  before.columns[1]=[before.columns[0].pop()];
  const after=clone(before);assert(move(after,1,0,0));assert.equal(after.completed.length,8);
  const snapshots=clone([before,after]);
  const view=movePresentation(before,after,{from:1,index:0,to:0});
  assert(valid(view));assert.equal(view.columns[0].length,13);
  assert.deepEqual(collectionOrder(view,after),[{col:0,start:0,slot:7}]);
  assert.deepEqual([before,after],snapshots);
});
test('stack spacing fits a fixed viewport, including the last full card',()=>{
 for(let n=1;n<=104;n++){
  const cards=Array.from({length:n},(_,i)=>({up:i>=3}));
  const k=stackScale(cards,210,39,19);
  assert(k>0&&k<=1);
  assert(cards.slice(0,-1).reduce((y,c)=>y+k*(c.up?39:19),0)<=210.001);
 }
});

import {victoryFrames} from '../presentation.mjs';
test('each of 104 cards has one contact with the floor, gentle rebound and fade',()=>{
 const r={x:200,y:120,width:100,height:150};
 for(let i=0;i<104;i++){
  const frames=victoryFrames(r,800,i);
  const clearance=frames.map(({transform})=>{
    const [,x,y,a]=transform.match(/translate3d\(([^p]+)px,([^p]+)px,0\) rotate\(([^d]+)deg\)/).map(Number);
    const angle=a*Math.PI/180;
    return 800-y-(150*(1+Math.cos(angle))+100*Math.abs(Math.sin(angle)))/2;
  });
  assert.equal(clearance.filter((gap,n)=>Math.abs(gap)<.01&&frames[n].opacity>0).length,1);
  assert(clearance[51]>0&&clearance[51]<60);assert.equal(frames.at(-1).opacity,0);
 }
});

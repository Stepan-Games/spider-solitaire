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
  // CSS uses 21% pip width, .66 card aspect ratio, max 24cqw index size,
  // .95 line-height, 3% top / 3.5% left, and EB Garamond Medium .497em digits.
  // Rectangles use worst-case advances (not optimistic ink bounds).
  const topPipEdge=Math.min(...TEN_PIPS.map(([,y])=>y-21*.66/2));
  const indexTextBottom=3+.95*24*.66;
  assert(topPipEdge>indexTextBottom);
  const leftPipEdge=Math.min(...TEN_PIPS.map(([x])=>x-21/2));
  const cornerSuitRight=3.5+(.497+.58*.8/2)*24;
  assert(leftPipEdge>cornerSuitRight);
});

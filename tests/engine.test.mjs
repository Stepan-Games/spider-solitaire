import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,valid,clone,deal,move,legalMove,movable,complete,hint} from '../engine.mjs';
test('104 cards and correct modes',()=>{for(const difficulty of [1,2,4]){const g=newGame(difficulty);assert(valid(g));assert.equal(g.stock.length,50);assert.deepEqual(g.columns.map(c=>c.length),[6,6,6,6,5,5,5,5,5,5]);assert.equal(new Set([...g.columns.flat(),...g.stock].map(c=>c.suit)).size,difficulty);assert(g.columns.every(c=>c.filter(x=>x.up).length===1));}});
test('stock deal and empty column block',()=>{const g=newGame();assert(deal(g));assert.equal(g.stock.length,40);assert.equal(g.moves,1);g.columns[0]=[];const before=clone(g);assert.equal(deal(g,false),false);assert.deepEqual(g,before);});
const card=(rank,suit='♠',up=true)=>({rank,suit,up});
test('only suited descending stack moves, mixed suit landing allowed',()=>{const g={columns:[[card(10,'♠',false),card(8),card(7)],[card(9,'♥')],[]],moves:0,score:500,completed:[]};assert(movable(g,0,1));assert(!movable(g,0,0));assert(legalMove(g,0,1,1));assert(move(g,0,1,1));assert(g.columns[0][0].up);assert(!movable(g,1,0));assert(move(g,1,1,2));assert.equal(g.moves,2);});
test('completed run removed and next card exposed',()=>{const g={columns:[[card(2,'♥',false),...Array.from({length:13},(_,i)=>card(13-i))]],completed:[],score:499};complete(g);assert.equal(g.completed[0],'♠');assert.equal(g.columns[0].length,1);assert(g.columns[0][0].up);assert.equal(g.score,599);});
test('hints are legal and simulated play preserves card accounting',()=>{for(const d of [1,2,4])for(let n=0;n<20;n++){const g=newGame(d);for(let i=0;i<100;i++){const h=hint(g);if(!h)break;assert(h.deal?deal(g):move(g,h.from,h.index,h.to));assert(valid(g));}}});

test('empty-column dealing is on by default and optional without mutating a blocked deal',()=>{
  const game=newGame(4);
  game.columns[1].unshift(...game.columns[0].splice(0));
  const before=clone(game);
  assert.equal(deal(game,false),false);assert.deepEqual(game,before);
  assert(deal(game));assert(valid(game));
  assert.equal(game.columns[0].length,1);assert(game.columns[0][0].up);
  assert.equal(game.stock.length,40);assert.equal(game.moves,1);
});

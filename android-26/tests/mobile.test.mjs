import test from 'node:test';
import assert from 'node:assert/strict';
import {logicalPoint,logicalRect,spreadStack,spreadIndex} from '../presentation.mjs';
test('portrait coordinate rotation maps both points and rectangle dimensions',()=>{
  assert.deepEqual(logicalPoint(300,120,true,360),{x:120,y:60});
  assert.deepEqual(logicalPoint(300,120,false,360),{x:300,y:120});
  const r={left:200,right:300,top:120,bottom:190,width:100,height:70};
  assert.deepEqual(logicalRect(r,true,360),{x:120,y:60,left:120,top:60,width:70,height:100,right:190,bottom:160});
  assert.equal(logicalRect(r,false,360),r);
});
test('fan opens around first, middle or last selected card, inside vertical limits',()=>{
  for(const n of [2,3,7,12,30])for(let focus=0;focus<n;focus++)for(const desired of [-50,0,50,100,200]){
    const pos=spreadStack(n,focus,desired,-32,145,30);
    assert.equal(pos.length,n);
    assert(pos.every(x=>Number.isFinite(x)&&x>=-32-1e-8&&x<=145+1e-8));
    assert(pos.every((x,i)=>i===0||x>pos[i-1]));
  }
  assert.deepEqual(spreadStack(3,1,50,0,100,30),[20,50,80]);
});
test('scrubbing reaches every open card in either direction',()=>{
  for(let n=2;n<=30;n++)for(let anchor=0;anchor<n;anchor++){
    const anchorY=110,min=0,max=260;
    assert.equal(spreadIndex(anchor,n,anchorY,anchorY,min,max),anchor);
    assert.equal(spreadIndex(anchor,n,min,anchorY,min,max),0);
    assert.equal(spreadIndex(anchor,n,max,anchorY,min,max),n-1);
    const visited=new Set(Array.from({length:261},(_,y)=>spreadIndex(anchor,n,y,anchorY,min,max)));
    assert.equal(visited.size,n);
  }
});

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

import {mobileStackLayout} from '../presentation.mjs';
test('mobile column always fits the actual board including the last card',()=>{
  for(const height of [110,150,180,210,250,320,350])for(const w of [42,60,74,90])for(const hidden of [0,3,7,15])for(const open of [1,3,8,12,30]){
    const col=[...Array.from({length:hidden},()=>({up:false})),...Array.from({length:open},()=>({up:true}))];
    const layout=mobileStackLayout(col,w,height);
    assert(layout.tops.every(Number.isFinite));
    assert(layout.tops.at(-1)+layout.height<=height-3+1e-8);
    assert(layout.tops.every((y,i)=>i===0||y>=layout.tops[i-1]));
    assert(layout.height<=w/.66+1e-8);
  }
});
test('hidden backs compress before readable open rank strips and retain full natural height when room permits',()=>{
  const col=[...Array.from({length:5},()=>({up:false})),...Array.from({length:10},()=>({up:true}))];
  const compact=mobileStackLayout(col,70,202);
  assert(compact.closedGap<compact.openGap);
  assert(compact.openGap>=14);
  assert(compact.indexSizes[5]>=12);
  const roomy=mobileStackLayout(col,70,340);
  assert.equal(roomy.height,70/.66);
  assert(roomy.indexSizes[5]>=17);
});

import {mobileFaceGeometry,victoryCardRect,victoryFrames} from '../presentation.mjs';
test('the backing-place geometry is independent of the compressed column being collected',()=>{
  const col=Array.from({length:13},()=>({up:true}));
  const width=80, height=300;
  const compressed=mobileStackLayout(col,width,height);
  const empty=mobileStackLayout([],width,height);
  assert(compressed.height<empty.height);
  assert.equal(empty.height,width/.66);
});
test('all closed backs uncovered during a drag use exactly the same geometry after the final back is revealed',()=>{
  for(const height of [150,200,300,340])for(let n=1;n<8;n++){
    const backs=Array.from({length:n},()=>({up:false}));
    const after=backs.map((c,i)=>({...c,up:i===n-1}));
    assert.deepEqual(mobileStackLayout(backs,76,height),mobileStackLayout(after,76,height));
  }
});
test('central suit art stays outside both rank bands on compressed and natural cards',()=>{
  for(const w of [42,60,74,90])for(const h of [32,45,65,90,w/.66])for(let rank=1;rank<=10;rank++){
    const g=mobileFaceGeometry(w,h,rank);
    assert(g.size>=0);
    if(g.size>0){
      const idx=Math.max(13,Math.min(26,w*.25));
      assert(g.band>=idx+4-1e-8);
      // The outermost suit centers at .128 (normal) and .17 (ten)
      // remain inside the illustration area, including the radius.
      const edge=rank===1?.5:rank===10?.17:.128;
      assert(g.size/2<=edge*g.innerHeight+1e-8);
      assert(g.size<=g.innerWidth);
      if(rank===10)assert(g.size<=g.innerHeight*.20+1e-8);
    }
  }
});
test('victory cards retain portrait playing-card dimensions even from a short wide foundation slot',()=>{
  const board={left:4,right:804,top:40,bottom:342,width:800,height:302};
  const source={left:92,top:4,width:58,height:28};
  const r=victoryCardRect(source,{width:78,height:118.18},board);
  assert(Math.abs(r.width/r.height-.66)<1e-10);
  assert.equal(r.width,78);assert(r.height>source.height*4);
  assert.equal(r.y,source.top);
  assert(r.left>=board.left&&r.right<=board.right);
  assert.equal(victoryFrames(r,346,0).length,61);
});

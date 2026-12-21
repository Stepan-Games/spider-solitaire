// Independent, deterministic game rules. No browser APIs.
export const SUITS = ['♠','♥','♣','♦'];
export const clone = obj => JSON.parse(JSON.stringify(obj));
export function newGame(difficulty=1, random=Math.random){
  if (![1,2,4].includes(difficulty)) throw new Error('Invalid difficulty');
  const deck=[];
  for(let copy=0;copy<8/difficulty;copy++) for(let s=0;s<difficulty;s++) for(let rank=1;rank<=13;rank++) deck.push({id:deck.length,rank,suit:SUITS[s],up:false});
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  const columns=Array.from({length:10},(_,i)=>deck.splice(0,i<4?6:5));
  columns.forEach(c=>c[c.length-1].up=true);
  return {version:1,difficulty,columns,stock:deck,completed:[],moves:0,score:500,elapsed:0};
}
export function movable(g,col,index){
  const c=g.columns[col];
  return !!c && Number.isInteger(index) && index>=0 && index<c.length && c[index].up && c.slice(index).every((x,i,a)=>x.up&&(!i||(a[i-1].rank===x.rank+1&&a[i-1].suit===x.suit)));
}
export function legalMove(g,col,index,to){
  if(col===to||!g.columns[to]||!movable(g,col,index))return false;
  const target=g.columns[to].at(-1);
  return !target || target.rank===g.columns[col][index].rank+1;
}
function reveal(c){if(c.length)c.at(-1).up=true;}
export function complete(g){
  for(const c of g.columns){
    while(c.length>=13){
      const run=c.slice(-13);
      if(!run.every((x,i)=>x.up&&x.rank===13-i&&x.suit===run[0].suit))break;
      g.completed.push(run[0].suit);c.splice(-13);g.score+=100;reveal(c);
    }
  }
}
export function move(g,col,index,to){
  if(!legalMove(g,col,index,to))return false;
  g.columns[to].push(...g.columns[col].splice(index));reveal(g.columns[col]);g.moves++;g.score--;complete(g);return true;
}
export function canDeal(g,allowEmpty=true){return g.stock.length>=10&&(allowEmpty||g.columns.every(c=>c.length>0));}
export function deal(g,allowEmpty=true){
  if(!canDeal(g,allowEmpty))return false;
  for(const c of g.columns){const x=g.stock.pop();x.up=true;c.push(x);}
  g.score--;g.moves++;complete(g);return true;
}
export function hint(g,allowEmpty=true){
  const possible=[];
  for(let from=0;from<10;from++){
    const c=g.columns[from];
    for(let index=0;index<c.length;index++){
      if(!movable(g,from,index))continue;
      for(let to=0;to<10;to++){
        if(!legalMove(g,from,index,to))continue;
        const t=g.columns[to].at(-1);
        // Prefer joining same suits and revealing a hidden card, avoid empty-column churn.
        if(!t&&index===0)continue;
        const reveals=index>0&&!c[index-1].up;
        const breaks=index>0&&c[index-1].up&&c[index-1].suit===c[index].suit&&c[index-1].rank===c[index].rank+1;
        possible.push({from,index,to,weight:(t?.suit===c[index].suit?8:0)+(reveals?12:0)+(t?2:0)-(breaks?5:0)+(c.length-index)/20});
      }
    }
  }
  possible.sort((a,b)=>b.weight-a.weight);
  return possible[0]??(canDeal(g,allowEmpty)?{deal:true}:null);
}
export function valid(g){
  if(!g||g.version!==1||![1,2,4].includes(g.difficulty)||!Array.isArray(g.columns)||g.columns.length!==10||!g.columns.every(Array.isArray)||!Array.isArray(g.stock)||!Array.isArray(g.completed)||g.completed.length>8||g.stock.length%10||g.stock.length>50||!Number.isFinite(g.score)||!Number.isInteger(g.moves)||!Number.isFinite(g.elapsed))return false;
  const cards=[...g.columns.flat(),...g.stock];
  return cards.length+g.completed.length*13===104&&new Set(cards.map(c=>c.id)).size===cards.length&&cards.every(c=>Number.isInteger(c.rank)&&c.rank>=1&&c.rank<=13&&SUITS.slice(0,g.difficulty).includes(c.suit)&&typeof c.up==='boolean');
}

import type {Bi} from './session.ts';
/** Everything here can also be bought for the real cake. Something on the birthday cake: a picture, a 'candle' or 'foal:<child id>'. It stands on x/y; the painting measures 400 × 372. */
export interface CakeItem{id:number;what:string;x:number;y:number;}
export const TOPPINGS:readonly {icon:string;name:Bi}[]=[{icon:'🫐',name:['Blaubeeren','蓝莓']},{icon:'🍎',name:['Apfelstück','小苹果块']},{icon:'🍌',name:['Banane','香蕉']},{icon:'pear',name:['Birne','梨子']},{icon:'cranberry',name:['Getrocknete Cranberrys','蔓越莓干']},{icon:'raisin',name:['Rosinen','葡萄干']},{icon:'leaf',name:['Blättchen','小叶子']},{icon:'bow',name:['Schleifchen','小蝴蝶结']},{icon:'crystal',name:['Zuckerkristall','小水晶']}];
/** The upper edge of the cake above each point: things let go in the air fall down to it. */
const edge=(x:number)=>x>=140&&x<=260?90:x>=100&&x<=300?152:230;
/** Where something comes to rest, or null when it was put back beside the cake. */
export function settle(i:CakeItem):CakeItem|null{
 if(i.y>395||i.x<-25||i.x>425||i.y<-60)return null;
 const x=Math.max(56,Math.min(344,i.x));return {...i,x,y:Math.max(edge(x),Math.min(336,i.y))};
}
const CANDLES=[186,214,158,242,200,172,228,149,251,179] as const;
const FOALS=[[158,240],[242,240],[118,158],[282,158],[76,240],[324,240],[200,326],[112,324],[288,324],[200,160]] as const;
/** The first eleven stay clear of the little unicorns, so nothing lands behind one. */
const SPOTS=[[176,134],[224,134],[200,210],[78,288],[322,288],[112,318],[288,318],[146,290],[254,290],[80,322],[320,322],[128,204],[272,204],[158,208],[242,208]] as const;
/** A tapped thing finds a free place by itself. */
export function place(all:readonly CakeItem[],i:CakeItem):CakeItem{
 const spots:readonly (readonly [number,number])[]=i.what==='candle'?CANDLES.map(x=>[x,94] as const):i.what.startsWith('foal:')?FOALS:SPOTS;
 const room=(x:number,y:number)=>Math.min(...all.map(o=>Math.hypot(o.x-x,o.y-y)),999);
 const [x,y]=spots.find(p=>room(p[0],p[1])>(i.what==='candle'?5:26))??spots.reduce((a,b)=>room(b[0],b[1])>room(a[0],a[1])?b:a);
 return {...i,x,y};
}
/** Whoever forgets the candles still gets one for every year. */
export function withCandles(all:CakeItem[],count:number):CakeItem[]{
 if(all.some(i=>i.what==='candle'))return all;
 let next=all;for(let n=0;n<count;n++)next=[...next,{id:1+n+Math.max(0,...all.map(i=>i.id)),what:'candle',x:count===1?200:158+n*84/(count-1),y:94}];
 return next;
}
export function restoreCake(v:unknown):CakeItem[]{
 if(!Array.isArray(v))return [];const seen=new Set<number>();
 return v.filter((i):i is CakeItem=>!!i&&Number.isSafeInteger(i.id)&&!seen.has(i.id)&&!!seen.add(i.id)&&typeof i.what==='string'&&(i.what==='candle'||/^foal:[\w-]{1,64}$/.test(i.what)||TOPPINGS.some(t=>t.icon===i.what))&&Number.isFinite(i.x)&&Number.isFinite(i.y)).map(({id,what,x,y})=>({id,what,x,y})).flatMap(i=>settle(i)??[]).slice(0,40);
}

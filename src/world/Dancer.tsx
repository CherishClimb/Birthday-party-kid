import {useEffect,useId,useRef,useState} from 'react';
import type {Move} from '../game/movements';
import {poseAt,type Pose} from '../game/poses';

type Point=readonly [number,number];
function joint(a:Point,b:Point,side:number,reach:number):Point{
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy)),h=Math.sqrt(Math.max(0,reach*reach-(d/2)**2));
 return [(a[0]+b[0])/2-side*dy/d*h,(a[1]+b[1])/2+side*dx/d*h];
}
const period=(move:Move)=>move==='roll'?5.4:move==='kneel'?4.4:move==='slow'?5:move==='frog'?2.6:move==='squat'?3:1.8;
const FRONT:Move[]=['blow','clap','lead','hug','stir','monkey','elephant'];
/** A limb that narrows from shoulder to wrist, like a brush stroke. */
function stroke(a:Point,k:Point,b:Point,w1:number,w2:number){
 const L:string[]=[],R:string[]=[];
 for(let i=0;i<=14;i++){const t=i/14,u=1-t,x=u*u*a[0]+2*u*t*k[0]+t*t*b[0],y=u*u*a[1]+2*u*t*k[1]+t*t*b[1],dx=2*u*(k[0]-a[0])+2*t*(b[0]-k[0]),dy=2*u*(k[1]-a[1])+2*t*(b[1]-k[1]),d=Math.max(.1,Math.hypot(dx,dy)),w=w1+(w2-w1)*t;
  L.push(`${(x-dy/d*w).toFixed(1)} ${(y+dx/d*w).toFixed(1)}`);R.unshift(`${(x+dy/d*w).toFixed(1)} ${(y-dx/d*w).toFixed(1)}`);}
 return `M${L.join('L')}L${R.join('L')}Z`;
}
/** Hair, dress and dress shadow of each size; two of a kind never look the same. */
const LOOKS={2:[['#c98a5c','#fff1f0','#f29bb0'],['#8a5a48','#fff6e2','#f0bf7a']],4:[['#d9a578','#fff9ea','#f3b6a0'],['#a8664a','#fbeefa','#cfa6d8']],6:[['#7a4c40','#eef4ff','#8fb0d8'],['#c08552','#f1f6e8','#9dbb86']],adult:[['#6d4438','#fdeef3','#c9799a'],['#9a6148','#f4ecfb','#a88cc8']]} as const;
/** Small children have big heads. */
const HEAD={2:1.42,4:1.17,6:1.02,adult:.86} as const;

const lerp=(a:number,b:number,k:number)=>a+(b-a)*k;
/** Glides from one movement into the next instead of snapping. */
function blend(a:Pose,b:Pose,k:number):Pose{
 const n=(key:'x'|'y'|'rotate'|'sx'|'sy')=>lerp(a[key],b[key],k),q=(key:'lh'|'rh'|'lk'|'rk'|'lf'|'rf'):Point=>[lerp(a[key][0],b[key][0],k),lerp(a[key][1],b[key][1],k)];
 return {x:n('x'),y:n('y'),rotate:n('rotate'),sx:n('sx'),sy:n('sy'),lh:q('lh'),rh:q('rh'),lk:q('lk'),rk:q('rk'),lf:q('lf'),rf:q('rf')};
}
/** Moves with both feet on the ground, where the knees keep the beat. */
const GROUNDED:Move[]=['reach','star','hug','clap','lead','stir','wings','noodle','slow','wiggle','sidebend','heart','arch','highfive','robot','monkey','elephant','blow'];
/** One of the figures that show what to do: two, four or six years old, or a grown-up. `delay` makes a mirror image. */
export function Dancer({move,active=true,paused=false,reduced=false,age=4,variant=0,tempo=.5,delay=0,still=false,seated=false}:{move:Move;active?:boolean;paused?:boolean;reduced?:boolean;age?:2|4|6|'adult';variant?:number;tempo?:number;delay?:number;still?:boolean;seated?:boolean}){
 const [ticks,setClock]=useState(0),of=useRef(move),clock=Math.max(0,(of.current===move?ticks:0)-delay);const elapsed=useRef(0),last=useRef(0),drawn=useRef(0),id=useId().replace(/[^a-zA-Z0-9]/g,'');
 useEffect(()=>{elapsed.current=0;setClock(0);last.current=0;},[move]);
 useEffect(()=>{
  if(!active||paused||reduced)return;
  let raf=0;const loop=(now:number)=>{if(last.current)elapsed.current+=Math.min(.06,(now-last.current)/1000);last.current=now;if(now-drawn.current>30){drawn.current=now;setClock(elapsed.current);}raf=requestAnimationFrame(loop);};
  raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);last.current=0;};
 },[active,paused,reduced,move]);
 // A lap is a whole number of beats, so arms and knees land on the music.
 const lap=Math.max(2,Math.round(period(move)/tempo/2)*2)*tempo;
 const target=poseAt(move,reduced||!active?.35:(clock%lap)/lap);
 if(GROUNDED.includes(move)&&active&&!reduced){const dip=7*Math.abs(Math.sin(clock*Math.PI/tempo/2));target.y+=dip;target.lf=[target.lf[0],target.lf[1]-dip];target.rf=[target.rf[0],target.rf[1]-dip];target.lk=[target.lk[0]-dip*.7,target.lk[1]-dip*.5];target.rk=[target.rk[0]+dip*.7,target.rk[1]-dip*.5];}
 const from=useRef<Pose|null>(null),shown=useRef<Pose>(target);
 if(of.current!==move){of.current=move;from.current=shown.current;}
 const k=Math.min(1,clock/.45),p=from.current&&!reduced&&k<1?blend(from.current,target,k*k*(3-2*k)):target;shown.current={...p};
 if(seated){p.y=0;p.lk=[172,306];p.rk=[228,306];p.lf=[172,352];p.rf=[228,352];}
 const front=FRONT.includes(move),frozen=move==='freeze',s=Math.sin(clock*2.6),c=Math.cos(clock*2.1),sway=(frozen?0:1)*(4*s)-p.rotate*.7;
 const lh=p.lh,rh=p.rh,ls:Point=[181,207],rs:Point=[219,207];
 const arm=(a:Point,b:Point,side:number)=><g><path d={stroke(a,joint(a,b,side,Math.max(50,Math.hypot(b[0]-a[0],b[1]-a[1])/2+1)),b,8.5,4.6)}/><circle cx={b[0]} cy={b[1]} r="5.4"/></g>;
 const hem=(x:number)=>x+sway*.7,[hair,pale,deep]=LOOKS[age][variant%2]!,small=age===2,big=age===6,grown=age==='adult';
 const leg=(a:Point,k:Point,f:Point,side:number)=><g><path d={stroke(a,[2*k[0]-(a[0]+f[0])/2,2*k[1]-(a[1]+f[1])/2],f,11,5.6)}/><path d={`M${f[0]-side*6} ${f[1]-5}Q${f[0]+side*4} ${f[1]-7} ${f[0]+side*17} ${f[1]+5}Q${f[0]+side*18} ${f[1]+9} ${f[0]+side*8} ${f[1]+9}L${f[0]-side*6} ${f[1]+8}Z`} fill={deep}/></g>;
 const arms=<g fill={`url(#${id}a)`}>{arm(ls,lh,1)}{arm(rs,rh,-1)}</g>;
 return <svg className={`dancer action-${move}`} data-move={move} viewBox="60 60 280 330" data-age={age} aria-hidden="true">
  <defs>
   <linearGradient id={`${id}a`} x2="0" y2="1"><stop stopColor="#ffeedd"/><stop offset="1" stopColor="#fbd9c4"/></linearGradient>
   <linearGradient id={`${id}d`} x2=".4" y2="1"><stop stopColor="#fffaf0"/><stop offset=".45" stopColor={pale}/><stop offset="1" stopColor={deep}/></linearGradient>
   <linearGradient id={`${id}h`} x2="1" y2="1"><stop stopColor={hair} stopOpacity=".82"/><stop offset="1" stopColor={hair}/></linearGradient>
   <radialGradient id={`${id}g`}><stop stopColor="#fff4d8" stopOpacity=".7"/><stop offset="1" stopColor="#fff4d8" stopOpacity="0"/></radialGradient>
  </defs>
  <ellipse cx="200" cy="372" rx="150" ry="20" fill={`url(#${id}g)`}/><ellipse cx={200+p.x} cy="371" rx={62*(1+Math.min(0,p.y)/130)} ry={8.5*(1+Math.min(0,p.y)/130)} fill="#5a2c50" opacity={.42*(1+Math.min(0,p.y)/90)}/>
  <g transform={`translate(${p.x} ${p.y}) translate(200 250) rotate(${p.rotate}) scale(${p.sx} ${p.sy}) translate(-200 -250)`}>
   {/* long hair, always a little behind the movement; the others wear theirs short, in bunches or in a bun */}
   {age===4&&<g fill={`url(#${id}h)`}><path d={`M200 128C168 126 162 158 168 182 172 206 ${148+sway} 222 ${140+sway*1.6} ${262+3*c} ${164+sway} ${250+2*s} 176 238 182 224 ${188+sway*.4} 238 ${196+sway*.6} 246 200 252 ${206+sway*.6} 246 ${212+sway*.4} 238 218 224 224 238 ${238+sway} ${252-2*s} ${260+sway*1.6} ${260-3*c} ${252+sway} 222 228 206 232 182 238 158 232 126 200 128Z`}/><path d={`M172 170Q${146+sway} 196 ${128+sway*2} ${226+4*s} ${150+sway} 224 176 200ZM228 170Q${254+sway} 196 ${274+sway*2} ${222-4*s} ${250+sway} 222 224 200Z`} opacity=".75"/></g>}
   <g fill={`url(#${id}a)`}>{leg([190,286],p.lk,p.lf,-1)}{leg([210,286],p.rk,p.rf,1)}</g>
   {big&&<g fill={deep}><path d={stroke([191,280],[(191+p.lk[0])/2-3,(280+p.lk[1])/2],[p.lk[0],p.lk[1]-4],14,12)}/><path d={stroke([209,280],[(209+p.rk[0])/2+3,(280+p.rk[1])/2],[p.rk[0],p.rk[1]-4],14,12)}/></g>}
   {!front&&arms}
   {big?<><path d={`M185 198Q200 206 215 198L225 207Q220 236 ${224+sway*.2} 284 Q200 292 ${176+sway*.2} 284 180 236 175 207Z`} fill={`url(#${id}d)`}/><path d="M200 226l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z" fill="#fff6d8" opacity=".9"/></>:<><path d={`M186 198Q200 206 214 198L222 206Q214 232 218 244 ${236+sway*.3} 270 ${hem(252)} ${304+3*s} ${hem(236)} ${313-2*c} ${hem(224)} 306 ${hem(212)} ${316+2*s} ${hem(200)} 308 ${hem(188)} ${316-2*s} ${hem(176)} 306 ${hem(164)} ${313+2*c} ${hem(148)} ${304-3*s} ${164+sway*.3} 270 182 244 186 232 178 206Z`} fill={`url(#${id}d)`}/>
       <path d={`M190 246Q${184+sway*.3} 274 ${hem(178)} 300M206 246Q${212+sway*.3} 276 ${hem(214)} 306M218 248Q${230+sway*.3} 274 ${hem(238)} 300`} fill="none" stroke="#fff" strokeWidth="1.8" opacity=".75" strokeLinecap="round"/></>}
   <path d="M194 186h12v16q-6 5-12 0Z" fill="#fbdcc8"/>
   <g transform={`translate(200 192) scale(${HEAD[age]}) translate(-200 -192)`}>
    {small&&<g fill={`url(#${id}h)`}><path d="M200 126C168 124 160 158 166 184 176 194 224 194 234 184 240 158 232 124 200 126Z"/><circle cx={166-sway*.3} cy="146" r="11"/><circle cx={234-sway*.3} cy="146" r="11"/></g>}
    {grown&&<g fill={`url(#${id}h)`}><circle cx="200" cy="118" r="15"/><path d="M200 126C172 124 166 156 171 182 180 190 220 190 229 182 234 156 228 124 200 126Z"/></g>}
    {big&&<path d={`M200 124C168 122 164 152 169 172L231 172C236 152 232 122 200 124ZM196 127Q${204+sway*.4} 108 ${216+sway*.5} 114 208 118 209 128Z`} fill={`url(#${id}h)`}/>}
    <path d="M200 134c17 0 25 13 24 29-1 16-12 29-24 29s-23-13-24-29c-1-16 7-29 24-29Z" fill="#ffeadb"/>
    {big?<path d="M200 128c-24 0-31 16-28 34 7-4 12-12 14-20 8 6 28 7 38 2 1 8 3 13 4 18 4-20-4-34-28-34Z" fill={`url(#${id}h)`}/>:<path d="M200 129c-22 0-30 18-27 40 8-6 20-14 25-26 6 12 20 20 29 26 3-22-5-40-27-40Z" fill={`url(#${id}h)`}/>}
    {still?<><g fill="#fff"><circle cx="190" cy="165" r="6.6"/><circle cx="210" cy="165" r="6.6"/></g><g fill="#6b3a4e"><circle cx="190" cy="165" r="3.6"/><circle cx="210" cy="165" r="3.6"/><ellipse cx="200" cy="181" rx="3.4" ry="4.4"/></g></>
     :<g fill="none" stroke="#8a4a5e" strokeLinecap="round"><path d="M185 166q5-5 10 0M205 166q5-5 10 0" strokeWidth="2.2"/><path d="M193 177q7 8 14 0" strokeWidth="2.1"/></g>}
    <g fill="#ee9c9f" opacity=".6"><ellipse cx="183" cy="174" rx="5.4" ry="3.6"/><ellipse cx="217" cy="174" rx="5.4" ry="3.6"/></g>
    {age===4&&[-24,-13,0,13,24].map((x,i)=><circle key={x} cx={200+x} cy={134+Math.abs(x)*.42} r={i===2?4.6:3.4} fill={i%2?'#ffd890':'#fff'}/>)}
    {small&&<path d="M200 130l-11-7v14ZM200 130l11-7v14Z" fill={deep} stroke="#fff6ea" strokeWidth="1"/>}
   </g>
   {front&&arms}
   {move==='heart'&&<path transform={`translate(200 98) scale(${1+.07*Math.sin(clock*7)})`} d="M0 18C-30-2-24-24-10-24-3-24 0-17 0-14 0-17 3-24 10-24 24-24 30-2 0 18Z" fill="#f3a3b4" stroke="#fff4e4" strokeWidth="2.4"/>}
  </g>
 </svg>;
}

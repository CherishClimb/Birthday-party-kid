import {useEffect,useMemo,useRef,useState} from 'react';
import type {Bi} from '../game/session';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {camera} from './World';
import {hero} from './Hero';
import {landOf,type LandId} from './lands';
import {magic} from './magic';
import {Spirit} from './Spirit';

const CRUISE=.62,GRAVITY=150,JUMP=92,REST=30;
interface Flyer{at:number;height:number;kind:'star'|'heart'|'gem';}
const PETALS={star:'🌼',heart:'🌸',gem:'🍓'} as const;

/** The gallop between two games. Nothing can go wrong here: every blossom is a bonus, every tap is a jump.
 * Blossoms hang above her path: one jump reaches the low ones, a second jump in the air the high ones,
 * and little ones may tap a blossom directly. */
export function RunScene({destination,frozen,short,reduced,first,stopName,stopStory,onLand,onLandmark,onStar,onArrive,onSkip}:{
 destination:LandId;frozen:boolean;short:boolean;reduced:boolean;first:boolean;stopName:Bi;stopStory:Bi;
 onLand:(id:LandId)=>void;onLandmark:(state:'leaving'|'away'|'coming'|'here')=>void;onStar:()=>void;onArrive:()=>void;onSkip:()=>void;
}){
 const {l,t}=useLang();
 const total=reduced?1.6:short?9:14;
 const flyers=useMemo<Flyer[]>(()=>reduced?[]:Array.from({length:short?7:12},(_,i)=>({at:1.05+i*.62,height:i<2?48:[56,48,70,52,64][i%5]!,kind:(['star','star','heart','star','gem'] as const)[i%5]!})),[short,reduced]);
 const [arrived,setArrived]=useState(false),[caught,setCaught]=useState(0);
 const els=useRef<(HTMLButtonElement|null)[]>([]);
 const run=useRef({time:0,dist:0,y:0,vy:0,air:0,got:new Set<number>(),land:false,coming:false,done:false,trail:0});
 const latest=useRef({frozen,onLand,onLandmark,onStar,onArrive});latest.current={frozen,onLand,onLandmark,onStar,onArrive};
 const jump=()=>{const r=run.current;if(r.done||latest.current.frozen||r.air>=2)return;r.vy=JUMP;r.air++;sfx.jump();};
 const collect=(i:number)=>{
  const r=run.current,el=els.current[i];if(!el||r.got.has(i)||latest.current.frozen)return;
  r.got.add(i);const b=el.getBoundingClientRect();
  magic.burst(b.left+b.width/2,b.top+b.height/2,16,flyers[i]!.kind==='heart'?'heart':'star');
  sfx.star(r.got.size-1);el.classList.add('got');setCaught(r.got.size);latest.current.onStar();
 };
 useEffect(()=>{
  latest.current.onLandmark('leaving');
  let raf=0,last=0;
  const frame=(now:number)=>{
   const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
   const r=run.current,L=latest.current;
   if(L.frozen){camera.target=0;raf=requestAnimationFrame(frame);return;}
   if(!r.done){
    r.time+=dt;camera.target=r.time>total-1?0:CRUISE;r.dist+=reduced?0:camera.speed*dt;
    if(!r.land&&r.time>total*.28){r.land=true;L.onLand(destination);L.onLandmark('away');}
    if(!r.coming&&r.time>total-1.9){r.coming=true;L.onLandmark('coming');}
    if(r.time>=total){
     r.done=true;camera.target=0;L.onLandmark('here');sfx.arrive();
     if(destination==='finale')L.onArrive();else{setArrived(true);hero.cheer(false);}
    }
   }
   if(r.done){r.y+=(REST-r.y)*Math.min(1,dt*2.4);r.vy=0;} // she rises to look at what waits there
   else{r.vy-=GRAVITY*dt;r.y+=r.vy*dt;if(r.y<=0){r.y=0;r.vy=0;r.air=0;}}
   hero.lift(r.y,r.vy&&r.y>0?Math.max(-14,Math.min(12,-r.vy*.16)):0);
   const c=hero.center(),vh=innerHeight/100;
   if(!r.done&&!reduced&&(r.trail+=dt)>.045){r.trail=0;magic.trail(c.x-c.size*.95,c.y+c.size*.1);}
   flyers.forEach((f,i)=>{
    const el=els.current[i];if(!el||r.got.has(i))return;
    const x=c.x+(f.at-r.dist)*100*vh,y=innerHeight-(f.height+Math.sin(r.time*3+i)*1.4)*vh;
    el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
    el.style.visibility=x<-120||x>innerWidth+160?'hidden':'visible';
    if(!r.done&&Math.abs(x-c.x)<19*vh&&Math.abs(y-c.y)<14*vh)collect(i);
   });
   raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  const key=(e:KeyboardEvent)=>{if((e.code==='Space'||e.code==='ArrowUp')&&!(e.target instanceof HTMLElement&&e.target.closest('button,input,select,a,dialog'))){e.preventDefault();jump();}};
  addEventListener('keydown',key);
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key);camera.target=0;hero.lift(0);};
 },[]);
 return <main className="run-scene" onPointerDown={jump}>
  <h1 className="sr-only">{l('Das Einhorn fliegt zum nächsten Abenteuer','独角兽飞向下一个冒险')}</h1>
  <div className="flyers">{flyers.map((f,i)=><button type="button" tabIndex={-1} key={i} ref={el=>{els.current[i]=el;}} className="flyer" aria-label={l('Blüte fangen','接住花瓣')} onPointerDown={e=>{e.stopPropagation();collect(i);jump();}}><Spirit icon={PETALS[f.kind]}/></button>)}</div>
  {!arrived&&<p className={`run-hint ${caught>2?'fade':''}`}>{first||caught<3?l('Tippen: springen und Blüten fangen! Noch mal tippen: höher!','点一点，跳起来接花！再点一下，跳得更高！'):l('Juhu!','好棒！')}</p>}
  {arrived&&<section className="arrive-card card" onPointerDown={e=>e.stopPropagation()}>
   <span className="ribbon">{t(landOf(destination).name)}</span>
   <h2>{t(stopName)}</h2><p>{t(stopStory)}</p>
   <button type="button" className="btn big" autoFocus onClick={onArrive}>{l('Los geht’s!','开始玩！')}</button>
   <button type="button" className="link" onClick={onSkip}>{l('Heute überspringen','今天先跳过这一关')}</button>
  </section>}
 </main>;
}

import {memo,useEffect,useRef,useState} from 'react';
import {art} from '../art';
import type {Fx} from '../game/content';
import {landOf,type Land,type LandId} from './lands';
import {Landmark} from './Landmark';

/** Shared camera: `target` is the wished-for speed in screen heights per second. */
export const camera={target:0,speed:0,x:0};
/** The storybook page currently on screen, if there is one. */
const PAGES={stump:{horn:[.607,.365],head:[.49,.3]},berries:{horn:[.49,.33],head:[.61,.36]}} as const;
let enchanted=0;
export const plate={
 el:null as HTMLElement|null,
 /** Picture coordinates (0–1) to screen pixels. */
 point(u:number,v:number){const r=plate.el?.getBoundingClientRect();return r?{x:r.left+r.width*u,y:r.top+r.height*v}:null;},
 horn(){const p=PAGES[plate.el?.dataset.page as keyof typeof PAGES]?.horn;return p?plate.point(p[0],p[1]):null;},
 head(){const p=PAGES[plate.el?.dataset.page as keyof typeof PAGES]?.head;return p?plate.point(p[0],p[1]):null;},
 enchant(fx:Fx|null){const el=plate.el;clearTimeout(enchanted);if(!el)return;delete el.dataset.fx;if(!fx)return;void el.offsetWidth;el.dataset.fx=fx;enchanted=window.setTimeout(()=>{delete el.dataset.fx;},6000);},
};
/** Tile width over height, speed, height in vh and distance from the bottom edge in vh. */
const LAYERS=[{name:'clouds',ratio:1540/490,speed:.07,height:56,bottom:20,wind:.006},{name:'firs',ratio:1236/282,speed:.3,height:40,bottom:9,wind:0},{name:'near',ratio:1236/352,speed:.85,height:44,bottom:-10,wind:0}] as const;

const Scenery=memo(function Scenery({land,page}:{land:Land;page:boolean}){
 return <div className={`scenery tone-${land.tone} ${land.forest?'':'aloft'} at-${land.id}`}>
  <div className="sky" style={{backgroundImage:`url(${art(`sky-${land.tone}`)})`}}/>
  <div className="glints">{Array.from({length:11},(_,i)=><i key={i} style={{left:`${(i*37+7)%100}%`,top:`${(i*23+5)%50}%`,animationDelay:`${-(i%9)*.7}s`,scale:`${.4+(i%4)*.3}`}}/>)}</div>
  {LAYERS.filter(x=>land.forest||x.name==='clouds').map(x=><div key={x.name} className={`strip strip-${x.name}`} data-speed={x.speed} data-ratio={x.ratio} data-wind={x.wind} style={{height:`${x.height}vh`,bottom:`${land.forest?x.bottom:x.bottom-26}vh`,backgroundImage:`url(${art(`${x.name}-${land.tone}`)})`,width:`calc(100vw + ${x.height*x.ratio}vh)`}}/>)}
  {!land.forest&&<div className="strip strip-clouds low" data-speed=".4" data-ratio={1540/490} data-wind=".012" style={{height:'64vh',bottom:'-22vh',backgroundImage:`url(${art(`clouds-${land.tone}`)})`,width:`calc(100vw + ${64*1540/490}vh)`}}/>}
  <div className="mist"/>
  {land.plate&&page&&<div className={`plate plate-${land.plate}`} data-page={land.plate} ref={el=>{plate.el=el;}}><img src={art(land.plate)} alt="" draggable={false}/></div>}
 </div>;
});

export function World({land,landmark,reduced,page}:{land:LandId;landmark:'leaving'|'away'|'coming'|'here';reduced:boolean;page:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const [stack,setStack]=useState<LandId[]>([land]);
 useEffect(()=>{
  setStack(old=>old[old.length-1]===land?old:[old[old.length-1]!,land]);
  const id=window.setTimeout(()=>setStack([land]),2600);
  return()=>clearTimeout(id);
 },[land]);
 useEffect(()=>{
  let raf=0,last=0,wind=performance.now()/1000;
  const strips=[...root.current!.querySelectorAll<HTMLElement>('.strip')].map(el=>({el,tile:parseFloat(el.style.height)*Number(el.dataset.ratio),speed:Number(el.dataset.speed)*100,wind:Number(el.dataset.wind)*100}));
  const frame=(now:number)=>{
   const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
   camera.speed+=(camera.target-camera.speed)*Math.min(1,dt*2.6);
   if(Math.abs(camera.speed)<.002&&!camera.target)camera.speed=0;
   if(!reduced){camera.x+=camera.speed*dt;wind+=dt;}
   for(const x of strips)x.el.style.transform=`translate3d(${-((camera.x*x.speed+wind*x.wind)%x.tile)}vh,0,0)`;
   raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  return()=>cancelAnimationFrame(raf);
 },[reduced,stack]);
 return <div className="world" ref={root} aria-hidden="true">
  {stack.map((id,i)=><div key={id} className={`scenery-slot ${i?'incoming':''}`}><Scenery land={landOf(id)} page={page&&id===land}/></div>)}
  {land!=='home'&&<div className={`landmark landmark-${landmark} mark-${land}`} key={`mark-${land}`}><Landmark land={land}/></div>}
 </div>;
}

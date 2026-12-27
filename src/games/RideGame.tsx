import {useEffect,useRef,useState} from 'react';
import {completeActivity} from '../game/session';
import {RIDE_ROLES,destinations,type Pose} from '../game/content';
import {GameShell,Roles,Say,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {camera} from '../world/World';
import {hero} from '../world/Hero';
import type {LandId} from '../world/lands';
import {Spirit} from '../world/Spirit';
import {magic,rain} from '../world/magic';

/** How she moves in each scene: height in vh, tilt in degrees, speed of the world, and how much she sways. */
const FLIGHT:Record<Pose,{y:number;tilt:number;speed:number;sway:number}>={gallop:{y:0,tilt:0,speed:.7,sway:0},up:{y:15,tilt:-9,speed:.9,sway:3},dodge:{y:7,tilt:0,speed:.75,sway:9},drift:{y:10,tilt:0,speed:.22,sway:4},sneak:{y:-2,tilt:4,speed:.12,sway:1},still:{y:6,tilt:0,speed:0,sway:0},party:{y:4,tilt:0,speed:.35,sway:6}};

/** Everyone climbs on: the pilot picks a world, then body and imagination do the flying. */
export function RideGame({s,setS,people,frozen,reduced,onLand,onLandmark,onFlying}:GameProps&{reduced:boolean;onLand:(id:LandId)=>void;onLandmark:(state:'leaving'|'coming'|'here')=>void;onFlying:(on:boolean)=>void}){
 const {l,t}=useLang();
 const [where,setWhere]=useState<number|null>(null),[beat,setBeat]=useState(0),[left,setLeft]=useState(0),[seen,setSeen]=useState<number[]>([]);
 const trip=where===null?null:destinations[where]!,scene=trip?.scenes[beat]??null,landed=!!trip&&!scene;
 const live=useRef({pose:'gallop' as Pose,on:false,frozen,loops:0});live.current={...live.current,pose:scene?.pose??'gallop',on:!!scene,frozen};
 const fly=(i:number)=>{setWhere(i);setBeat(0);setLeft(destinations[i]!.scenes[0]!.seconds);onLand(destinations[i]!.id);onLandmark('leaving');onFlying(true);sfx.arrive();};
 useEffect(()=>{
  if(!scene||frozen)return;
  const id=window.setTimeout(()=>{
   if(left>1){setLeft(left-1);return;}
   const next=trip!.scenes[beat+1];setBeat(beat+1);setLeft(next?.seconds??0);
   if(!next)return;
   if(next.pose==='party'){rain(next.icon,16);magic.confetti(110);hero.cheer();}else sfx.magic();
  },1000);
  return()=>clearTimeout(id);
 },[left,beat,frozen,where]);
 useEffect(()=>{if(!landed)return;setSeen(old=>[...new Set([...old,where!])]);onFlying(false);onLand('ride');onLandmark('coming');hero.cheer();},[landed]);
 useEffect(()=>{
  let raf=0,last=0,time=0,y=0,tilt=0,turn=0;
  const frame=(now:number)=>{
   const dt=last?Math.min(.05,(now-last)/1000):0;last=now;const L=live.current,f=FLIGHT[L.pose];
   if(!L.frozen){
    time+=dt;camera.target=L.on?f.speed:0;
    const ty=L.on?f.y+Math.sin(time*2.4)*f.sway:0,tt=L.on?f.tilt+Math.cos(time*2.4)*f.sway*.9:0,k=Math.min(1,dt*2.6);
    y+=(ty-y)*k;tilt+=(tt-tilt)*k;turn+=(L.loops*360-turn)*Math.min(1,dt*4);
    if(!reduced)hero.lift(y,tilt-turn);
    if(L.on&&!reduced&&Math.random()<dt*16){const c=hero.center();magic.trail(c.x-c.size*.9,c.y);}
   }else camera.target=0;
   raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(raf);camera.target=0;hero.lift(0);onFlying(false);};
 },[]);
 const loop=()=>{live.current.loops++;sfx.jump();const c=hero.center();magic.burst(c.x,c.y,18);};
 if(!trip)return <GameShell title={l('Wohin fliegen wir?','我们飞去哪里？')} className="ride-game"
  say={<><Say text={['Alle aufsteigen! Der Pilot wählt das Ziel.','大家骑上独角兽！机长来选目的地。']}/><Roles roles={RIDE_ROLES} people={people}/></>}>
  <div className="worlds">{destinations.map((d,i)=><button type="button" key={d.id} className={`world-pick pick-${d.id}`} onClick={()=>fly(i)}><span aria-hidden="true"><Spirit icon={d.icon}/></span><b>{t(d.name)}</b>{seen.includes(i)&&<i>✓</i>}</button>)}</div>
 </GameShell>;
 if(scene)return <><button type="button" className="sky-tap" aria-label={l('Eine Schleife fliegen','绕个圈飞一飞')} onClick={loop}/><GameShell title={t(trip.name)} step={beat} steps={trip.scenes.length} className="ride-game flying" say={<Say text={scene.text}/>}>
  <span className={`meet meet-${scene.pose}`} key={`${where}-${beat}`} aria-hidden="true"><Spirit icon={scene.icon}/></span>
 </GameShell></>;
 return <GameShell title={l('Gelandet!','平安降落！')} className="ride-game"
  say={<><Say text={trip.question} small={['Erfindet eine kleine Geschichte dazu.','一起编一个小故事吧。']}/><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,'ride')}/></>}
  actions={<><button type="button" className="btn soft" onClick={()=>setWhere(null)}>{l('Noch ein Flug!','再飞一次！')}</button><button type="button" className="btn big" onClick={()=>setS(old=>completeActivity(old,'ride'))}>{l('Weiter fliegen','继续飞')} →</button></>}>
  <div className="souvenir" aria-hidden="true"><Spirit icon={trip.scenes[trip.scenes.length-1]!.icon}/></div>
 </GameShell>;
}

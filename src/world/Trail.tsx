import {useEffect,useState} from 'react';
import {challengeInfo} from '../game/challenges';
import type {Session} from '../game/session';
import {useLang} from '../app/lang';
import {Avatar} from './Unicorn';
import {Spirit} from './Spirit';

/** The golden thread at the top: where she started, where she is and where the birthday castle waits. */
export function Trail({s,travel}:{s:Session;travel:number}){
 const {l,t}=useLang();
 const stops=[{icon:'🌸',name:l('Start','出发')},...s.playlist.map(id=>{const c=challengeInfo(id);return {icon:c.icon,name:t(c.name)};}),{icon:'🏰',name:l('Geburtstagsschloss','生日城堡')}];
 const last=stops.length-1;
 const here=s.screen==='finale'?last:s.screen==='run'?s.runTo+1:s.currentChallenge?s.playlist.indexOf(s.currentChallenge)+1:0;
 // During a run she starts at the previous stop and glides to the next one.
 const [shown,setShown]=useState(s.screen==='run'?here-1:here);
 useEffect(()=>{const id=requestAnimationFrame(()=>requestAnimationFrame(()=>setShown(here)));return()=>cancelAnimationFrame(id);},[here]);
 const at=shown/last*100;
 return <nav className="trail" aria-label={l(`Station ${here} von ${last}`,`第 ${here} 站，共 ${last} 站`)}>
  <span className="trail-road"><i style={{width:`${at}%`,transitionDuration:`${travel}s`}}/></span>
  {stops.map((stop,i)=>{const id=s.playlist[i-1];const done=i===0||(id?s.completed.includes(id):s.screen==='finale');return <span key={i} className={`trail-stop ${done?'done':''} ${i===here?'here':''}`} style={{left:`${i/last*100}%`}} title={stop.name}><Spirit icon={stop.icon}/></span>;})}
  <span className="trail-hero" style={{left:`${at}%`,transitionDuration:`${travel}s`}}><Avatar color={3} happy={s.screen==='finale'}/></span>
 </nav>;
}

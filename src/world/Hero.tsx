import {useEffect,useRef,useState} from 'react';
import type {Fx} from '../game/content';
import {sfx} from '../audio/sfx';
import {magic} from './magic';
import {PaintedUnicorn} from './PaintedUnicorn';
import {plate} from './World';

/** One and the same unicorn flies and celebrates on every screen; screens talk to her through `hero`. */
export type HeroPlace='home'|'run'|'fly'|'game'|'offstage'|'finale';
export const hero={
 body:null as HTMLElement|null,
 cheer:(_loud?:boolean)=>{},
 /** Berry magic: changes the whole storybook page for a few seconds. */
 enchant(fx:Fx|null){plate.enchant(fx);},
 center(){const p=plate.head();if(p)return {...p,size:innerHeight*.4};const r=hero.body?.getBoundingClientRect();return r?{x:r.left+r.width*.58,y:r.top+r.height*.5,size:r.height}:{x:innerWidth/4,y:innerHeight*.4,size:200};},
 horn(){const p=plate.horn();if(p)return p;const r=hero.body?.getBoundingClientRect();return r&&r.right>0?{x:r.left+r.width*.91,y:r.top+r.height*.23}:{x:innerWidth/2,y:innerHeight*.3};},
 /** Height in vh above her usual path, written every frame by the run. */
 lift(vh:number,tilt=0){if(hero.body)hero.body.style.transform=`translateY(${-vh}vh) rotate(${tilt}deg)`;},
};
export function Hero({place,running,crown,still,label}:{place:HeroPlace;running:boolean;crown:boolean;still:boolean;label:string}){
 const [cheering,setCheering]=useState(false);const timer=useRef(0);
 const glad=(ms:number)=>{setCheering(true);clearTimeout(timer.current);timer.current=window.setTimeout(()=>setCheering(false),ms);};
 useEffect(()=>{
  hero.cheer=(loud=true)=>{glad(1900);const h=hero.horn();magic.burst(h.x,h.y,26);if(loud)sfx.cheer();};
  return()=>clearTimeout(timer.current);
 },[]);
 return <div className={`hero hero-${place} ${cheering?'glad':''}`}>
  <div className="hero-body" ref={el=>{hero.body=el;}}>
   <button type="button" className="hero-touch" aria-label={label} tabIndex={place==='run'||place==='fly'||place==='offstage'?-1:0} onClick={()=>{if(running)return;const h=hero.horn();magic.burst(h.x,h.y,20,'heart');sfx.magic();glad(1500);}}>
    <PaintedUnicorn running={running||cheering} crown={crown} still={still}/>
   </button>
  </div>
 </div>;
}

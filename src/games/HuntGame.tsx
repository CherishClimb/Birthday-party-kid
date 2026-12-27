import {useEffect,type CSSProperties} from 'react';
import {completeActivity} from '../game/session';
import {EXAMPLES,treasures} from '../game/content';
import {GameShell,Go,Shout,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {Spirit,picture} from '../world/Spirit';
import {hero} from '../world/Hero';

/** The screen glows in one colour, everyone runs off to find it. Tap: its band lights up, an animal says hello, next colour. */
export function HuntGame({s,setS,people,frozen,muted}:GameProps&{muted:boolean}){
 const {l}=useLang();
 const last=treasures.length-1,index=Math.min(s.activityIndex,last),color=treasures[index]!,found=s.revealed?index+1:index,all=s.revealed&&index===last;
 useEffect(()=>{if(!s.revealed||index===last||frozen)return;const id=window.setTimeout(()=>setS(old=>({...old,activityIndex:old.activityIndex+1,revealed:false})),2800);return()=>clearTimeout(id);},[s.revealed,index,frozen]);
 const find=()=>{if(frozen||s.revealed)return;setS(old=>({...old,revealed:true}));sfx.arrive();hero.cheer(index===last);};
 const paint={'--paint':color.color} as CSSProperties;
 return <GameShell title={l('Die Farbensuche','彩虹找颜色')} step={index} steps={treasures.length} className="hunt-game"
  say={all?<><Shout text={['Geschafft!','彩虹亮啦！']}/><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,'rainbow')}/></>
   :<Shout text={s.revealed?['Gefunden!','找到啦！']:[`${color.name[0]}!`,`${color.name[1]}！`]} muted={muted} quiet={s.revealed}/>}
  actions={all?<Go icon="next" label={l('Über den Regenbogen!','飞过彩虹！')} onClick={()=>setS(old=>completeActivity(old,'hunt'))}/>
   :<span className="paint-go" style={paint}><Go icon="check" label={l(`${color.name[0]} gefunden!`,`找到${color.name[1]}啦！`)} onClick={find}/></span>}>
  <div className="rainbow-toy">
   <svg viewBox="0 0 640 330" role="img" aria-label={l(`${found} von 7 Farben gefunden`,`已找到 ${found} / 7 种颜色`)}>
    <defs><filter id="wash" x="-6%" y="-10%" width="112%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="13" xChannelSelector="R" yChannelSelector="G" result="w"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 2.05" result="m"/><feComposite in="w" in2="m" operator="in"/><feGaussianBlur stdDeviation=".7"/></filter><linearGradient id="fade" x2="0" y2="1"><stop offset=".62" stopColor="#fff"/><stop offset="1" stopColor="#000"/></linearGradient><mask id="ends"><rect x="-20" y="-20" width="680" height="350" fill="url(#fade)"/></mask></defs>
    <g filter="url(#wash)" mask="url(#ends)">{treasures.map((c,i)=>{const r=296-i*27;const d=`M${320-r} 320A${r} ${r} 0 0 1 ${320+r} 320`;return <g key={c.name[0]} fill="none" strokeWidth="29"><path d={d} stroke="#fff6ea" opacity=".3"/>{i<found&&<path d={d} stroke={c.color} pathLength="1" className={`band ${i===index?'fresh':''}`}/>}</g>;})}</g>
   </svg>
  </div>
  <button type="button" className={`orb ${s.revealed?'found':''}`} key={index} style={paint} tabIndex={-1} aria-hidden="true" onClick={find}>
   {s.revealed?<em><Spirit icon={color.animal}/></em>:<>{EXAMPLES.map((x,i)=><i key={x} style={{'--shape':`url(${picture(x)})`,'--i':i} as CSSProperties}/>)}<svg className="lens" viewBox="0 0 60 60"><circle cx="24" cy="24" r="17" fill="#fffaf066" stroke="#fff6e4" strokeWidth="5"/><path d="M37 37 54 54" stroke="#fff6e4" strokeWidth="8" strokeLinecap="round"/></svg></>}</button>
 </GameShell>;
}

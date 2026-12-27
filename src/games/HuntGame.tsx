import {useEffect,useState,type CSSProperties} from 'react';
import {completeActivity} from '../game/session';
import {HUNT_ROLES,treasures} from '../game/content';
import {ActOut,GameShell,Roles,Say,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {Spirit} from '../world/Spirit';
import {hero} from '../world/Hero';

/** Find a colour → its band lights up and an animal hatches → everybody moves like it. */
export function HuntGame({s,setS,people,frozen}:GameProps){
 const {l}=useLang();
 const last=treasures.length-1,index=Math.min(s.activityIndex,last),color=treasures[index]!,found=s.revealed?index+1:index;
 const [acted,setActed]=useState(false);useEffect(()=>setActed(false),[index]);
 const acting=s.revealed&&!acted;
 const next=()=>setS(old=>old.activityIndex>=last?completeActivity(old,'hunt'):{...old,activityIndex:old.activityIndex+1,revealed:false});
 return <GameShell title={l('Die Regenbogentiere','彩虹小动物')} step={index} steps={treasures.length} className="hunt-game"
  say={!s.revealed?<><Say text={color.prompt}/><Roles roles={HUNT_ROLES} people={people}/></>
   :acting?<><Say text={color.act.text}/><Roles roles={color.act.roles} people={people}/></>
   :<>{index===last&&<Say text={['Der ganze Regenbogen leuchtet!','整条彩虹都亮起来啦！']}/>}<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`rainbow-${index}`)}/></>}
  actions={s.revealed
   ?<button type="button" className={`btn big ${acting?'soft':''}`} onClick={next}>{index===last?l('Über den Regenbogen!','飞过彩虹！'):l('Nächste Farbe','下一个颜色')} →</button>
   :<button type="button" className="btn big" onClick={()=>{setS(old=>({...old,revealed:true}));setActed(false);hero.cheer();}}>{l(`${color.name[0]} gefunden!`,`找到${color.name[1]}啦！`)}</button>}>
  <div className="rainbow-toy">
   <svg viewBox="0 0 640 330" role="img" aria-label={l(`${found} von 7 Farben gefunden`,`已找到 ${found} / 7 种颜色`)}>
    <defs><filter id="wash" x="-6%" y="-10%" width="112%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="13" xChannelSelector="R" yChannelSelector="G" result="w"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 2.05" result="m"/><feComposite in="w" in2="m" operator="in"/><feGaussianBlur stdDeviation=".7"/></filter><linearGradient id="fade" x2="0" y2="1"><stop offset=".62" stopColor="#fff"/><stop offset="1" stopColor="#000"/></linearGradient><mask id="ends"><rect x="-20" y="-20" width="680" height="350" fill="url(#fade)"/></mask></defs>
    <g filter="url(#wash)" mask="url(#ends)">{treasures.map((c,i)=>{const r=296-i*27;const d=`M${320-r} 320A${r} ${r} 0 0 1 ${320+r} 320`;return <g key={c.name[0]} fill="none" strokeWidth="29"><path d={d} stroke="#fff6ea" opacity=".3"/>{i===index&&!s.revealed&&<path d={d} stroke={c.color} className="band-hint" strokeDasharray="4 34" strokeLinecap="round" strokeWidth="12"/>}{i<found&&<path d={d} stroke={c.color} pathLength="1" className={`band ${i===index?'fresh':''}`}/>}</g>;})}</g>
   </svg>
   {acting?<ActOut key={index} act={color.act} frozen={frozen} onDone={()=>setActed(true)}/>
    :<span className={`paint-drop ${s.revealed?'found':''}`} key={index} style={{'--paint':color.color} as CSSProperties} aria-hidden="true">{s.revealed?<em><Spirit icon={color.act.icon}/></em>:<b/>}</span>}
  </div>
 </GameShell>;
}

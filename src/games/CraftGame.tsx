import {completeActivity,type Bi} from '../game/session';
import {GameShell,Go,Shout,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {art} from '../art';
import {Spirit,SvgSpirit} from '../world/Spirit';
import {hero} from '../world/Hero';

const STEPS:readonly Bi[]=[['Wir basteln!','做皇冠！'],['Glitzer drauf!','贴宝石！'],['Aufsetzen!','戴上！']];
const GEMS=['💎','💖','⭐','🌸','🌼','🦋'];
const SPOTS:readonly (readonly [number,number])[]=[[200,176],[124,190],[276,190],[84,170],[316,170],[162,214],[238,214],[200,226],[110,222],[290,222],[200,130],[60,118]];
export function CraftGame({s,setS,people,frozen}:GameProps){
 const {l}=useLang();const index=Math.min(s.activityIndex,STEPS.length-1),step=STEPS[index]!;
 const next=()=>{if(index===1)hero.cheer();setS(old=>old.activityIndex>=STEPS.length-1?completeActivity(old,'craft'):{...old,activityIndex:old.activityIndex+1});};
 return <GameShell title={l('Die Kronenwerkstatt','魔法皇冠工坊')} step={index} steps={STEPS.length} className="craft-game"
  say={<><Shout text={step}/>{index===2&&<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,'crown')}/>}</>}
  actions={<>{index===0&&<a className="btn soft" href={`${import.meta.env.BASE_URL}Unicorn-Crown-Craft-Kit.pdf`} target="_blank" rel="noreferrer">{l('Vorlage drucken','打印皇冠模板')}</a>}<Go icon={index===0?'play':index===1?'check':'next'} label={l('Weiter','继续')} onClick={next}/></>}>
  <div className={`crown-toy step-${index}`}>
   <svg viewBox="0 0 400 280" role="img" aria-label={l('Unsere Zauberkrone','我们的魔法皇冠')}>
    <image href={art('crown')} width="400" height="280"/>
    {s.crownGems.map((g,i)=>{const [x,y]=SPOTS[i%SPOTS.length]!;return <SvgSpirit key={i} icon={g} x={x} y={y} size={34}/>;})}
   </svg>
   {index===1&&<div className="tray">{GEMS.map(g=><button type="button" key={g} className="tray-item" disabled={s.crownGems.length>=SPOTS.length} aria-label={g} onClick={()=>{sfx.star(s.crownGems.length);setS(old=>({...old,crownGems:[...old.crownGems,g]}));}}><Spirit icon={g}/></button>)}</div>}
  </div>
 </GameShell>;
}

import {useEffect,type CSSProperties} from 'react';
import {activeCue,advance,cueIndex,cueRemaining,danceCues,dances,nextStep,type Bi,type Formation} from '../game/session';
import {movementInfo,moveNames} from '../game/movements';
import {GameShell,Roles,Say,StarGivers,recordKey,type GameProps} from '../app/parts';
import {personName} from '../app/settings';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {Avatar} from '../world/Unicorn';
import {Dancer} from '../world/Dancer';
import {Spirit} from '../world/Spirit';
import {magic,rain} from '../world/magic';

const FORMATIONS:Record<Formation,{name:Bi}>={spotlight:{name:['Einer zeigt vor','一个人做，大家看']},pairs:{name:['Zu zweit','两人一组']},line:{name:['Hintereinander','排成一队']},circle:{name:['Alle im Kreis','围成圆圈']}};
export function DanceGame({s,setS,people,seated,reduced,frozen}:GameProps&{seated:boolean;reduced:boolean}){
 const {l,t,zh}=useLang();
 const dance=dances[s.order[s.index]??0]!,cues=danceCues(s),cue=activeCue(s),beat=cueIndex(s),left=cueRemaining(s);
 const dancing=s.phase==='dance',posing=s.phase==='settle',spells=dance.id==='leaders';
 const move=s.phase==='settle'||s.phase==='bloom'?dance.finish:cue.move,shown=movementInfo(move,4,seated).move;
 // The six-year-olds take turns with the wand.
 const wizards=people.filter(p=>p.kind==='child'&&p.age===6),wizard=wizards.length?wizards[Math.max(0,beat)%wizards.length]:people.find(p=>p.leader&&p.kind==='child');
 const freeze=dancing&&cue.move==='freeze';
 useEffect(()=>{
  if(frozen||!(dancing||posing))return;
  const id=window.setInterval(()=>setS(old=>old.screen==='play'&&!old.paused?(old.left<=1?advance(old):{...old,left:old.left-1}):old),1000);
  return()=>clearInterval(id);
 },[dancing,posing,frozen,s.index,setS]);
 useEffect(()=>{
  if(!dancing)return;
  if(spells||cue.icon==='💥')sfx.magic();else sfx.star(beat);
  if(!freeze)magic.burst(innerWidth/2,innerHeight*.38,spells||cue.icon==='💥'?46:14,cue.move==='heart'||cue.move==='hug'?'heart':'star',1.5);
 },[beat,dancing]);
 useEffect(()=>{if(s.phase==='bloom'){sfx.cheer();magic.confetti(90);rain(dance.id==='birthday'?'⭐':'💖',14);}},[s.phase]);
 const go=()=>setS(advance);
 const teacher=(color?:number)=><Dancer move={shown} active={!posing} paused={frozen} reduced={reduced} seated={seated} color={color} label={color===undefined?l(`Das Sternenmädchen zeigt: ${moveNames[shown][0]}`,`星光女孩示范：${moveNames[shown][1]}`):undefined}/>;
 return <GameShell title={t(dance.title)} step={dancing?beat:undefined} steps={dancing?cues.length:undefined} className={`dance-game dance-${s.phase} ${freeze?'is-frozen':''}`}
  say={s.phase==='demo'?<><Say text={dance.move}/><Roles roles={dance.roles} people={people}/></>:dancing?<Say text={cue.text}/>:posing?<Say text={['Große Schlusspose!','最后摆一个造型！']}/>
   :<><Say text={['Bravo! Was für ein Tanz!','太棒啦！跳得真好看！']}/><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`dance-${dance.id}`)}/></>}
  actions={s.phase==='demo'?<button type="button" className="btn big" onClick={go}>{l('Musik an, los!','音乐响起，开始跳！')}</button>
   :s.phase==='bloom'?<><button type="button" className="btn soft" onClick={()=>setS(old=>({...old,phase:'demo',left:0}))}>{l('Noch mal','再跳一次')}</button><button type="button" className="btn big" onClick={go}>{s.index<s.order.length-1?l('Nächster Tanz','下一支舞'):s.adventure?l('Weiter fliegen','继续飞'):l('Fertig','完成')} →</button></>
   :dancing&&spells?<button type="button" className="btn big zap" onClick={()=>setS(nextStep)}>{wizard&&<Avatar color={wizard.color} happy/>}{wizard?l(`${personName(wizard,people,false)} zaubert!`,`${personName(wizard,people,zh)}，变！`):l('Zaubern!','变！')}</button>:undefined}>
  <div className="disco" aria-hidden="true"><i/><i/><i/></div>
  <div className="dancers">
   {dance.id==='partners'&&<div className="dancer-slot mirror">{teacher(1)}</div>}
   <div className="dancer-slot">{teacher()}</div>
   {dance.id==='birthday'&&<><div className="dancer-slot back left">{teacher(2)}</div><div className="dancer-slot back right">{teacher(3)}</div></>}
  </div>
  {dancing&&cue.icon&&<span className="spell" key={beat} aria-hidden="true"><Spirit icon={cue.icon}/></span>}
  {dancing&&<div className="cue-info"><div className="count" style={{'--p':left/cue.duration} as CSSProperties} aria-hidden="true"><b>{left}</b></div>{cue.formation&&<span className="chip">{t(FORMATIONS[cue.formation].name)}</span>}</div>}
 </GameShell>;
}

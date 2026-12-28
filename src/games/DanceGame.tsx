import {useEffect,useState,type CSSProperties} from 'react';
import {FREEZE,SPELLS,activeCue,advance,cueIndex,cueRemaining,danceCues,dances} from '../game/session';
import type {Move} from '../game/movements';
import {CountAlong,GameShell,Go,Shout,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {BEAT,type Track} from '../audio/band';
import {sfx} from '../audio/sfx';
import {Figures,Pairs} from '../world/Figures';
import {Spirit} from '../world/Spirit';
import {magic,rain} from '../world/magic';

export type Mood={track:Track;level:number}|null;
/** Before the music starts, the figures play the rule once in a loop, so nobody has to explain it. */
const DEMO:readonly {move:Move;seconds:number}[]=[{move:'wings',seconds:3.4},{move:'wings',seconds:2.4},{move:'frog',seconds:3.4},{move:'frog',seconds:2.4}];
const MIRROR_DEMO:readonly {move:Move;seconds:number}[]=[{move:'wings',seconds:3.6},{move:'giant',seconds:3.6}];

/** Freeze dance (music off = nobody moves) and mirror dance (the glowing one leads, the other copies). */
export function DanceGame({s,setS,people,seated,reduced,frozen,muted,onMood}:GameProps&{seated:boolean;reduced:boolean;muted:boolean;onMood:(m:Mood)=>void}){
 const {l,t}=useLang();
 const dance=dances[s.order[s.index]??0]!,cues=danceCues(s),cue=activeCue(s),beat=cueIndex(s),left=cueRemaining(s);
 const ice=dance.id==='leaders',demo=s.phase==='demo',dancing=s.phase==='dance',posing=s.phase==='settle';
 const [scene,setScene]=useState(0),script=ice?DEMO:MIRROR_DEMO,shown=script[scene%script.length]!;
 useEffect(()=>setScene(0),[s.index,s.phase]);
 useEffect(()=>{if(!demo||frozen)return;const id=setTimeout(()=>setScene(n=>n+1),shown.seconds*1000);return()=>clearTimeout(id);},[demo,frozen,scene,s.index]);
 const stopped=ice&&(demo?scene%2===1:dancing&&cue.move==='freeze');
 // Frozen means frozen: everybody keeps the pose they were in when the music stopped.
 const move:Move=demo?shown.move:posing||s.phase==='bloom'?dance.finish:cue.move==='freeze'?cues[beat-1]?.move??'star':cue.move;
 const leftLeads=demo?scene%2===0:beat<cues.length/2,tempo=BEAT[ice?'freeze':'mirror'];
 useEffect(()=>{onMood(demo?{track:ice?'freeze':'mirror',level:stopped?0:.6}:null);},[demo,stopped,ice]);
 useEffect(()=>()=>onMood(null),[]);
 useEffect(()=>{
  if(frozen||!(dancing||posing))return;
  const id=window.setInterval(()=>setS(old=>old.screen==='play'&&!old.paused?(old.left<=1?advance(old):{...old,left:old.left-1}):old),1000);
  return()=>clearInterval(id);
 },[dancing,posing,frozen,s.index,setS]);
 useEffect(()=>{if(dancing&&!stopped)magic.burst(innerWidth/2,innerHeight*.38,ice?36:16,cue.move==='hug'?'heart':'star',1.5);},[beat,dancing]);
 useEffect(()=>{if(s.phase==='bloom'){sfx.cheer();magic.confetti(90);rain('💖',14);}},[s.phase]);
 const go=()=>setS(advance);
 const icon=demo?(ice?(stopped?'❄️':'🎵'):'🪞'):dancing?cue.icon:null;
 return <GameShell title={t(dance.title)} step={dancing?beat:undefined} steps={dancing?cues.length:undefined} className={`dance-game dance-${dance.id} phase-${s.phase} ${stopped?'is-frozen':''}`}
  say={demo?<Shout text={ice?(stopped?FREEZE:SPELLS[shown.move]!).text:['Macht alles nach, wie ein Spiegel!','像镜子一样跟着做！']} muted={muted} quiet={scene>1}/>
   :dancing?<Shout text={cue.text} muted={muted}/>
   :posing?<Shout text={ice?['Macht eine lustige Pose!','摆一个搞笑的姿势！']:['Noch eine dicke Umarmung!','再抱一次，抱紧紧！']} muted={muted}/>
   :<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`dance-${dance.id}`)}/>}
  actions={demo?<Go label={l('Musik an, los!','音乐响起，开始跳！')} onClick={go}/>
   :s.phase==='bloom'?<><Go soft icon="again" label={l('Noch mal','再跳一次')} onClick={()=>setS(old=>({...old,phase:'demo',left:0}))}/><Go icon="next" label={l('Weiter','继续')} onClick={go}/></>:undefined}>
  <div className="disco" aria-hidden="true"><i/><i/><i/></div>
  {ice?<Figures move={move} tempo={tempo} paused={frozen||stopped} still={stopped} reduced={reduced} seated={seated}/>
   :<Pairs move={move} tempo={tempo} paused={frozen} reduced={reduced} seated={seated} left={leftLeads}/>}
  {stopped&&<div className="ice" aria-hidden="true"/>}
  {icon&&<span className="spell" key={`${s.phase}-${demo?scene:beat}`} aria-hidden="true"><Spirit icon={icon}/></span>}
  {dancing&&cue.times&&<CountAlong key={beat} times={cue.times} icon={cue.icon} tempo={tempo} frozen={frozen}/>}
  {stopped&&dancing&&<div className="cue-info"><div className="count" style={{'--p':left/cue.duration} as CSSProperties} aria-hidden="true"><b>{left}</b></div></div>}
 </GameShell>;
}

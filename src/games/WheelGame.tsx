import {useEffect,useMemo,useRef,type CSSProperties} from 'react';
import {completeActivity,newPet} from '../game/session';
import {spinWheel} from '../game/content';
import {drawTask,wheelTasks} from '../game/birthdayWheel';
import {CountAlong,GameShell,Go,Shout,StarGivers,Tap,recordKey,type GameProps} from '../app/parts';
import {personName} from '../app/settings';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {BEAT} from '../audio/band';
import {Figures,Pairs} from '../world/Figures';
import {Foal} from '../world/Foal';
import {hero} from '../world/Hero';
import {magic,rain} from '../world/magic';
import {Spirit,SvgSpirit} from '../world/Spirit';
import {Avatar,RAINBOW} from '../world/Unicorn';
import type {Mood} from './DanceGame';
const point=(deg:number,r:number)=>[200+r*Math.cos(deg*Math.PI/180),200+r*Math.sin(deg*Math.PI/180)] as const;
const wedge=(i:number)=>{const a=point(i*30-90,186),b=point((i+1)*30-90,186);return `M200 200L${a[0]} ${a[1]}A186 186 0 0 1 ${b[0]} ${b[1]}Z`;};
/** The birthday wheel: a child is up, turns it, and the screen shows what everybody does for the birthday child. */
export function WheelGame({s,setS,people,short,frozen,muted,reduced,seated,birthdayId,onMood}:GameProps&{short:boolean;muted:boolean;reduced:boolean;seated:boolean;birthdayId:string;onMood:(m:Mood)=>void}){
 const {l,zh}=useLang(),w=s.wheel,kids=useMemo(()=>people.filter(p=>p.kind==='child'),[people]),used=useRef<number[]>([]);
 const max=short?3:Math.max(5,kids.length),owner=kids.find(p=>p.id===w.owner)??kids[0],task=w.task===null||w.spinning?null:wheelTasks[w.task]!;
 useEffect(()=>{
  if(!w.spinning||frozen)return;
  const id=window.setInterval(()=>setS(old=>old.wheel.spinning?{...old,wheel:old.wheel.left<=1?{...old.wheel,spinning:false,left:0}:{...old.wheel,left:old.wheel.left-1}}:old),1000);
  return()=>clearInterval(id);
 },[w.spinning,frozen,setS]);
 useEffect(()=>{
  if(!task)return;hero.cheer();magic.confetti(70);rain(task.icon==='🎁'?'🎁':'💖',10);
  onMood(task.quiet?{track:'mirror',level:0}:{track:'mirror',level:task.show==='gift'?.3:.7});return()=>onMood(null);
 },[!!task]);
 const spin=()=>{
  if(frozen||w.spinning||task)return;const next=drawTask(used.current);used.current.push(next);sfx.magic();
  setS(old=>spinWheel({...old,wheel:{...old.wheel,owner:owner?.id??null}},(next+.5)/12));
 };
 const pass=()=>setS(old=>({...old,wheel:{...old.wheel,task:null,done:false,owner:owner?kids[(kids.indexOf(owner)+1)%kids.length]!.id:null}}));
 const finished=w.turn>=max,mine=!!owner&&owner.id===birthdayId;
 /** The unicorn of whoever turned the wheel dances with the birthday child's; the painted ones look at each other. */
 const pets=()=>{
  const guest=mine?kids.find(p=>p.id!==birthdayId&&s.herd[p.id]):owner;
  const a=s.herd[guest?.id??'']??newPet(2),b=s.herd[birthdayId]??{...newPet(1),mane:'rose'};
  const plain=(p:typeof a,side:0|1,charm=p.charm)=>({...p,charm,look:p.look-p.look%2+side,size:0,shape:'' as const});
  return [plain(a,0),plain(b,1,task?.show==='crown'?'👑':b.charm)] as const;
 };
 return <GameShell title={l('Das große Zauberrad','魔法大转盘')} step={Math.min(max-1,w.spinning?w.turn-1:w.turn)} steps={max} className={`wheel-game ${task?w.done?'landed starry':'landed':''}`}
  say={w.spinning?<Shout text={['Dreh dich …','转呀转……']}/>:task
   ?<><Shout text={mine&&task.self?task.self:task.text} muted={muted}/>{w.done&&<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`wheel-${w.turn}`)}/>}</>
   :<><Shout text={['Wer dreht?','谁来转？']} muted={muted} quiet={w.turn>0}/>{kids.length>0&&<div className="queue" role="group" aria-label={l('Wer dreht?','谁来转？')}>{kids.map(p=><button type="button" key={p.id} aria-label={personName(p,people,zh)} aria-pressed={p===owner} className={p===owner?'now':''} onClick={()=>setS(old=>({...old,wheel:{...old.wheel,owner:p.id}}))}><Avatar id={p.id} color={p.color}/></button>)}</div>}</>}
  actions={!w.spinning&&<>{!task&&!finished&&<Go icon="again" label={l('Drehen!','转起来！')} onClick={spin}/>}
   {task&&!w.done&&<Go icon="check" label={l('Geschafft!','完成啦！')} onClick={()=>{sfx.cheer();setS(old=>({...old,wheel:{...old.wheel,done:true}}));}}/>}
   {task&&w.done&&!finished&&<Go icon="again" label={l('Das nächste Kind!','下一位小朋友！')} onClick={pass}/>}
   {(task?w.done:w.turn>0)&&<Go soft={!finished} icon="next" label={l('Weiter fliegen','继续飞')} onClick={()=>setS(old=>completeActivity(old,'wheel'))}/>}</>}>
  <div className="wheel-toy" onClick={spin}><span className="wheel-pin" aria-hidden="true"/>
   <svg className={`wheel ${w.spinning?'spinning':''}`} key={w.turn} viewBox="0 0 400 400" style={{'--from':`${w.from}deg`,'--to':`${w.angle}deg`,transform:`rotate(${w.angle}deg)`} as CSSProperties} role="img" aria-label={l('Zauberrad','魔法大转盘')}>
    <circle cx="200" cy="200" r="197" fill="#ecca8a" stroke="#a87237" strokeWidth="2"/>
    {wheelTasks.map((x,i)=>{const a=point(i*30-75,140);return <g key={i}><path d={wedge(i)} fill={RAINBOW[i%6]} stroke="#fff6ea" strokeWidth="2.5" fillOpacity=".92"/><g transform={`rotate(${i*30+15} ${a[0]} ${a[1]})`}><SvgSpirit icon={x.icon} x={a[0]} y={a[1]} size={52}/></g></g>;})}
    {Array.from({length:12},(_,i)=>{const a=point(i*30-90,191);return <circle key={i} cx={a[0]} cy={a[1]} r="4.5" fill="#fffaf0" stroke="#b98a92"/>;})}
    <circle cx="200" cy="200" r="42" fill="#fff9f0" stroke="#e0b264" strokeWidth="5"/><path d="M200 222c-34-22-26-42-12-42 8 0 12 7 12 11 0-4 4-11 12-11 14 0 22 20-12 42Z" fill="#d9738f"/>
   </svg>{!task&&!w.spinning&&!w.turn&&<Tap/>}</div>
  {task&&<div className={`wheel-show show-${task.show}`} key={w.turn}>
   {task.show==='figures'||task.show==='pairs'?<><span className="spell"><Spirit icon={task.icon}/></span>{task.show==='pairs'?<Pairs left move={task.move!} tempo={BEAT.mirror} paused={frozen} reduced={reduced} seated={seated}/>:<Figures move={task.move!} tempo={BEAT.mirror} paused={frozen} reduced={reduced} seated={seated}/>}{task.times&&<CountAlong times={task.times} icon={task.icon} tempo={BEAT.mirror} frozen={frozen}/>}</>
    :task.show==='gift'?<span className="present"><Spirit icon="🎁"/></span>
    :<div className="duet">{pets().map((p,i)=><span key={i}><Foal pet={p}/></span>)}</div>}
  </div>}
 </GameShell>;
}

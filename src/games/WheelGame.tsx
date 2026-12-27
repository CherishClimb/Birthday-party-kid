import {useEffect,type CSSProperties} from 'react';
import {completeActivity} from '../game/session';
import {spinWheel} from '../game/content';
import {wheelTasksFor} from '../game/birthdayWheel';
import {GameShell,Go,Shout,StarGivers,recordKey,type GameProps} from '../app/parts';
import {personName} from '../app/settings';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {hero} from '../world/Hero';
import {Spirit,SvgSpirit} from '../world/Spirit';
import {RAINBOW} from '../world/Unicorn';

const point=(deg:number,r:number)=>[200+r*Math.cos(deg*Math.PI/180),200+r*Math.sin(deg*Math.PI/180)] as const;
const wedge=(i:number)=>{const a=point(i*30-90,186),b=point((i+1)*30-90,186);return `M200 200L${a[0]} ${a[1]}A186 186 0 0 1 ${b[0]} ${b[1]}Z`;};
export function WheelGame({s,setS,people,short,frozen}:GameProps&{short:boolean}){
 const {l,t,zh}=useLang();const max=short?3:5,w=s.wheel,tasks=wheelTasksFor(w.age),task=w.task===null||w.spinning?null:tasks[w.task]!;
 useEffect(()=>{
  if(!w.spinning||frozen)return;
  const id=window.setInterval(()=>setS(old=>old.wheel.spinning?{...old,wheel:old.wheel.left<=1?{...old.wheel,spinning:false,left:0}:{...old.wheel,left:old.wheel.left-1}}:old),1000);
  return()=>clearInterval(id);
 },[w.spinning,frozen,setS]);
 useEffect(()=>{if(task&&!w.done)hero.cheer();},[!!task]);
 const spin=()=>{sfx.magic();setS(old=>{
  const i=people.findIndex(p=>p.id===old.wheel.owner),next=old.wheel.task!==null&&i>=0?people[(i+1)%people.length]:undefined;
  return spinWheel(next?{...old,wheel:{...old.wheel,owner:next.id,age:next.age}}:old);
 });};
 const finished=w.turn>=max;
 return <GameShell title={l('Das große Zauberrad','魔法大转盘')} step={Math.max(0,w.turn-(task?0:1))} steps={max} className="wheel-game"
  say={w.spinning?<Shout text={['Dreh dich …','转呀转……']}/>:task
   ?<><Shout text={task.label}/><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`wheel-${w.turn}`)}/></>
   :<Shout text={['Wer dreht?','谁来转？']}/>}
  actions={!w.spinning&&<>{people.length>0&&!task&&<select className="who" aria-label={l('Wer dreht?','谁来转？')} value={w.owner??''} onChange={e=>{const p=people.find(x=>x.id===e.target.value);setS(old=>({...old,wheel:{...old.wheel,owner:p?.id??null,age:p?.age??4,task:null}}));}}><option value="">{l('Alle zusammen','大家一起')}</option>{people.map((p,i)=><option key={p.id} value={p.id}>{personName(p,people,zh)}</option>)}</select>}
   {!finished&&<Go soft={!!task} icon="again" label={task?l('Noch einmal!','再转一次！'):l('Drehen!','转起来！')} onClick={spin}/>}
   {task&&<Go icon="next" label={l('Weiter fliegen','继续飞')} onClick={()=>setS(old=>completeActivity(old,'wheel'))}/>}</>}>
  {task&&<span className="wheel-prize" key={w.turn} aria-hidden="true"><Spirit icon={task.icon}/></span>}
  <div className="wheel-toy"><span className="wheel-pin" aria-hidden="true"/>
   <svg className={`wheel ${w.spinning?'spinning':''}`} key={w.turn} viewBox="0 0 400 400" style={{'--from':`${w.from}deg`,'--to':`${w.angle}deg`,transform:`rotate(${w.angle}deg)`} as CSSProperties} role="img" aria-label={l('Zauberrad','魔法大转盘')}>
    <circle cx="200" cy="200" r="197" fill="#ecca8a" stroke="#a87237" strokeWidth="2"/>
    {tasks.map((x,i)=>{const a=point(i*30-75,140);return <g key={i}><path d={wedge(i)} fill={RAINBOW[i%6]} stroke="#fff6ea" strokeWidth="2.5" fillOpacity=".92"/><g transform={`rotate(${i*30+15} ${a[0]} ${a[1]})`}><SvgSpirit icon={x.icon} x={a[0]} y={a[1]} size={52}/></g></g>;})}
    {Array.from({length:12},(_,i)=>{const a=point(i*30-90,191);return <circle key={i} cx={a[0]} cy={a[1]} r="4.5" fill="#fffaf0" stroke="#b98a92"/>;})}
    <circle cx="200" cy="200" r="42" fill="#fff9f0" stroke="#e0b264" strokeWidth="5"/><path d="M200 222c-34-22-26-42-12-42 8 0 12 7 12 11 0-4 4-11 12-11 14 0 22 20-12 42Z" fill="#d9738f"/>
   </svg></div>
 </GameShell>;
}

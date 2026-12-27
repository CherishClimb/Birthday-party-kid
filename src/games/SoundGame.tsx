import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {completeActivity} from '../game/session';
import {MYSTERY_ROLES,soundQuestions} from '../game/content';
import {ActOut,GameShell,Roles,Say,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {Star} from '../app/Icon';
import {playDisguised} from '../audio/disguise';
import {sfx} from '../audio/sfx';
import {hero} from '../world/Hero';
import {magic} from '../world/magic';
import {Spirit} from '../world/Spirit';
import {plate} from '../world/World';

const HIDING:readonly (readonly [number,number])[]=[[17,34],[45,24],[74,41]];
/** The three shapes stand somewhere else in every round, but stay put while you look. */
const shuffled=(icons:readonly string[],round:number)=>icons.map((_,i)=>icons[(i*2+round+1)%3]!);
/** Follows a spot in the painting, however the screen crops it. */
function useSpot(u:number,v:number):CSSProperties{
 const [spot,setSpot]=useState({x:innerWidth*u,y:innerHeight*v});
 useEffect(()=>{const look=()=>{const p=plate.point(u,v);if(p)setSpot(old=>Math.abs(old.x-p.x)+Math.abs(old.y-p.y)<2?old:p);};look();const id=setInterval(look,350);return()=>clearInterval(id);},[u,v]);
 return {left:spot.x,top:spot.y};
}

/** Something hides in the old tree stump. Fewer hints, more stars: garbled sound (3), riddle (2), shapes in the dark (1). */
export function SoundGame({s,setS,people,frozen,short,muted,volume}:GameProps&{short:boolean;muted:boolean;volume:number}){
 const {l}=useLang();
 const total=short?3:soundQuestions.length,index=Math.min(s.activityIndex,total-1),q=soundQuestions[index]!;
 const [status,setStatus]=useState<'ready'|'playing'|'error'>('ready');
 const [hint,setHint]=useState<0|1|2>(0),[stage,setStage]=useState<'solved'|'act'|'danced'>('solved');
 const [light,setLight]=useState({x:50,y:58}),[wrong,setWrong]=useState<string[]>([]);
 const stop=useRef<(()=>void)|null>(null),clear=useRef<HTMLAudioElement|null>(null);
 const hollow=useSpot(.79,.635),risen=useSpot(.7,.4);
 const url=`${import.meta.env.BASE_URL}sounds/${q.file}.mp3`,worth=3-hint;
 const hush=()=>{stop.current?.();stop.current=null;clear.current?.pause();setStatus('ready');};
 useEffect(()=>{setHint(0);setStage('solved');setWrong([]);setStatus('ready');return hush;},[q.file]);
 useEffect(()=>{if(s.paused||muted)hush();},[s.paused,muted]);
 const listen=()=>{if(s.paused)return;hush();setStatus('playing');stop.current=playDisguised(url,q.trick,muted?0:volume,()=>setStatus('ready'),()=>setStatus('error'));};
 const reveal=()=>{
  hush();setStage('solved');setS(old=>({...old,revealed:true}));hero.cheer();
  const p=plate.point(.79,.62);if(p)magic.burst(p.x,p.y,40,'star',1.3);
  const a=new Audio(url);a.volume=volume;a.muted=muted;clear.current=a;window.setTimeout(()=>{if(clear.current===a)void a.play().catch(()=>{});},900);
 };
 const pick=(icon:string)=>{if(icon===q.icon){reveal();return;}sfx.puff();setWrong(old=>[...new Set([...old,icon])]);};
 const next=()=>{hush();setS(old=>old.activityIndex>=total-1?completeActivity(old,'sound'):{...old,activityIndex:old.activityIndex+1,revealed:false});};
 const searching=!s.revealed&&hint===2,acting=s.revealed&&stage==='act';
 return <GameShell title={l('Das Geheimnis im Baumstumpf','树洞的秘密')} step={index} steps={total} className={`sound-game hint-${hint}`}
  say={!s.revealed?<><Say text={hint===0?['Der Baumstumpf hat ein Geräusch verzaubert. Was war es?','树洞把一个声音变成了魔法怪声！原来是什么？']:hint===1?q.riddle:wrong.length?['Es löst sich in Luft auf! Denkt noch mal an das Rätsel.','它不见啦！再想一想谜语。']:['Drei Schatten im Dunkeln. Führt das Licht: Welcher passt?','黑暗里藏着三个影子。移动光，找出对的那个！']} small={hint===2?q.riddle:undefined}/>{hint===0&&<Roles roles={MYSTERY_ROLES} people={people}/>}</>
   :stage==='solved'?<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`sound-${index}:correct`)} worth={worth} title={[`${q.answerText[0]}! Wer hat’s erraten?`,`是${q.answerText[1]}！谁猜对啦？`]}/>
   :acting?<><Say text={q.act.text}/><Roles roles={q.act.roles} people={people}/></>
   :<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`sound-${index}:act`)}/>}
  actions={!s.revealed?<>
    <button type="button" className={`btn ${hint===0?'big':'soft'}`} onClick={listen}>{l('Zaubergeräusch','听魔法怪声')}</button>
    {hint<2&&<button type="button" className="btn soft" onClick={()=>{setHint(hint===0?1:2);sfx.magic();}}>{hint===0?l('Ein Rätsel dazu','给我一个谜语'):l('Licht an!','用光找一找')}</button>}
    <button type="button" className={`btn ${hint===0?'soft':'big'}`} onClick={reveal}>{l('Erraten!','猜对啦！')} <span className="worth">{Array.from({length:worth},(_,i)=><Star key={i}/>)}</span></button></>
   :stage==='solved'?<button type="button" className="btn big" onClick={()=>{hush();sfx.magic();setStage('act');}}>{l('Verwandelt euch!','我们来变身！')}</button>
   :<button type="button" className={`btn big ${acting?'soft':''}`} onClick={next}>{index===total-1?l('Weiter fliegen','继续飞'):l('Nächstes Geheimnis','下一个秘密')} →</button>}>
  {!s.revealed&&!searching&&<button type="button" className={`hollow ${status==='playing'?'playing':''}`} style={hollow} onClick={listen} aria-label={l('In den Baumstumpf lauschen','听听树洞里的声音')}><i/><i/><i/></button>}
  {searching&&<div className="dark-search" style={{'--x':`${light.x}%`,'--y':`${light.y}%`} as CSSProperties} onPointerMove={e=>setLight({x:e.clientX/innerWidth*100,y:e.clientY/innerHeight*100})} onPointerDown={e=>setLight({x:e.clientX/innerWidth*100,y:e.clientY/innerHeight*100})}>
   {shuffled([q.icon,...q.decoys],index).map((icon,i)=><button type="button" key={icon} data-answer={icon===q.icon} className={`shadow ${wrong.includes(icon)?'gone':''}`} disabled={wrong.includes(icon)} style={{left:`${HIDING[i]![0]}%`,top:`${HIDING[i]![1]}%`}} aria-label={l(`Schatten ${i+1}`,`影子${i+1}`)} onClick={()=>pick(icon)}><Spirit icon={icon}/></button>)}
   <span className="darkness"/></div>}
  {s.revealed&&<div className="risen" style={risen}>{acting?<ActOut key={q.file} act={q.act} frozen={frozen} onDone={()=>setStage('danced')}/>:<Spirit icon={stage==='danced'?q.act.pop:q.icon} className="rise-up"/>}</div>}
  {status==='error'&&<p role="status" className="chip">{l('Der Ton spielt gerade nicht. Bitte noch einmal tippen.','声音没有播放出来，请再点一次。')}</p>}
 </GameShell>;
}

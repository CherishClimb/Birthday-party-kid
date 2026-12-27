import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {completeActivity} from '../game/session';
import {soundQuestions} from '../game/content';
import {GameShell,Go,Shout,StarGivers,Tap,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {Icon,Star} from '../app/Icon';
import {playDisguised} from '../audio/disguise';
import {sfx} from '../audio/sfx';
import {hero} from '../world/Hero';
import {magic} from '../world/magic';
import {Spirit} from '../world/Spirit';
import {plate} from '../world/World';

/** Follows a spot in the painting, however the screen crops it. */
function useSpot(u:number,v:number):CSSProperties{
 const [spot,setSpot]=useState({x:innerWidth*u,y:innerHeight*v});
 useEffect(()=>{const look=()=>{const p=plate.point(u,v);if(p)setSpot(old=>Math.abs(old.x-p.x)+Math.abs(old.y-p.y)<2?old:p);};look();const id=setInterval(look,350);return()=>clearInterval(id);},[u,v]);
 return {left:spot.x,top:spot.y};
}
const shuffle=<T,>(list:readonly T[])=>list.map(x=>[Math.random(),x] as const).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);

/** The stump makes a funny sound, then everyone taps the picture it belongs to. The rule never changes; only the sounds get trickier. */
export function SoundGame({s,setS,people,frozen,short,muted,volume,onUnmute}:GameProps&{short:boolean;muted:boolean;volume:number;onUnmute:()=>void}){
 const {l}=useLang();
 const total=short?3:soundQuestions.length,index=Math.min(s.activityIndex,total-1),q=soundQuestions[index]!;
 const cards=useMemo(()=>shuffle([q.icon,...q.decoys.slice(0,index?3:2)]),[q,index]);
 const [status,setStatus]=useState<'ready'|'playing'|'error'>('ready'),[heard,setHeard]=useState(false),[wrong,setWrong]=useState<string[]>([]);
 const stop=useRef<(()=>void)|null>(null),clear=useRef<HTMLAudioElement|null>(null);
 const hollow=useSpot(.79,.635),risen=useSpot(.7,.4);
 const url=`${import.meta.env.BASE_URL}sounds/${q.file}.mp3`,worth=Math.max(1,3-wrong.length);
 const hush=()=>{stop.current?.();stop.current=null;clear.current?.pause();setStatus('ready');};
 const listen=()=>{if(frozen||muted)return;hush();setStatus('playing');stop.current=playDisguised(url,q.trick,volume,()=>{setStatus('ready');setHeard(true);},()=>{setStatus('error');setHeard(true);});};
 useEffect(()=>{setWrong([]);setHeard(false);return hush;},[q.file]);
 // Every round starts by itself, so the first thing anyone notices is the sound.
 useEffect(()=>{if(frozen||muted){hush();return;}if(s.revealed)return;const id=window.setTimeout(listen,900);return()=>clearTimeout(id);},[q.file,frozen,muted,s.revealed]);
 const pick=(icon:string,el:HTMLElement)=>{
  const b=el.getBoundingClientRect();
  if(icon!==q.icon){sfx.puff();magic.burst(b.left+b.width/2,b.top+b.height/2,10,'dot',.7);setWrong(old=>[...new Set([...old,icon])]);return;}
  hush();magic.burst(b.left+b.width/2,b.top+b.height/2,40,'star',1.3);setS(old=>({...old,revealed:true}));hero.cheer();
  const a=new Audio(url);a.volume=volume;a.muted=muted;clear.current=a;window.setTimeout(()=>{if(clear.current===a)void a.play().catch(()=>{});},900);
 };
 const next=()=>{hush();setS(old=>old.activityIndex>=total-1?completeActivity(old,'sound'):{...old,activityIndex:old.activityIndex+1,revealed:false});};
 return <GameShell title={l('Was hör ich da?','听听是什么')} step={index} steps={total} className="sound-game"
  say={s.revealed?<><Shout text={[`${q.answerText[0]}!`,`${q.answerText[1]}！`]} muted={muted}/><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`sound-${index}:correct`)} worth={worth}/></>
   :<><Shout text={status==='playing'?['Psst …','嘘，听……']:['Was war das?','这是什么？']}/>
    <div className={`cards ${heard?'awake':''}`}>{cards.map((icon,i)=><button type="button" key={icon} data-answer={icon===q.icon} className={`pic-card ${wrong.includes(icon)?'gone':''}`} disabled={wrong.includes(icon)} aria-label={l(`Bild ${i+1}`,`图片${i+1}`)} onClick={e=>pick(icon,e.currentTarget)}><Spirit icon={icon}/></button>)}
     {heard&&index===0&&!wrong.length&&<Tap/>}</div>
    <span className="prize" aria-label={l(`${worth} Sterne zu gewinnen`,`答对得${worth}颗星`)}>{[1,2,3].map(n=><i key={n} className={n<=worth?'':'out'}><Star/></i>)}</span></>}
  actions={s.revealed&&<Go icon="next" label={index===total-1?l('Weiter fliegen','继续飞'):l('Nächstes Geräusch','下一个声音')} onClick={next}/>}>
  {!s.revealed&&<button type="button" className={`hollow ${status==='playing'?'playing':''}`} style={hollow} onClick={muted?onUnmute:listen} aria-label={muted?l('Ton einschalten','打开声音'):l('Noch mal hören','再听一次')}><i/><i/><i/><b><Icon name={muted?'mute':'sound'}/></b></button>}
  {s.revealed&&<div className="risen" style={risen}><Spirit icon={q.icon} className="rise-up"/></div>}
 </GameShell>;
}

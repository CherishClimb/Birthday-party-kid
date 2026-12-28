import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {completeActivity} from '../game/session';
import {VOICES,soundQuestions,type Voice} from '../game/content';
import {GameShell,Go,Shout,StarGivers,Tap,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {Icon,Star} from '../app/Icon';
import {BEAT} from '../audio/band';
import {playVoice} from '../audio/voice';
import {sfx} from '../audio/sfx';
import {Figures} from '../world/Figures';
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

/** Someone calls from the tree stump, clear and loud. Tap who it was: a wrong animal answers with its own voice, so everyone can compare; then all call and move like the right one. */
export function SoundGame({s,setS,people,frozen,short,muted,volume,reduced,seated,onUnmute}:GameProps&{short:boolean;reduced:boolean;seated:boolean;muted:boolean;volume:number;onUnmute:()=>void}){
 const {l,t}=useLang();
 const total=short?3:soundQuestions.length,index=Math.min(s.activityIndex,total-1),q=soundQuestions[index]!;
 const cards=useMemo(()=>shuffle<Voice>([q.voice,...q.decoys.slice(0,index?3:2)]),[q,index]);
 const [status,setStatus]=useState<'ready'|'playing'|'error'>('ready'),[heard,setHeard]=useState(false),[wrong,setWrong]=useState<Voice[]>([]),[called,setCalled]=useState(s.revealed);
 const stop=useRef<(()=>void)|null>(null),timer=useRef(0);
 const hollow=useSpot(.79,.635);
 const worth=Math.max(1,3-wrong.length);
 const hush=()=>{stop.current?.();stop.current=null;clearTimeout(timer.current);setStatus('ready');};
 const listen=()=>{if(frozen||muted)return;hush();setStatus('playing');stop.current=playVoice(q.voice,volume,()=>{setStatus('ready');setHeard(true);},()=>{setStatus('error');setHeard(true);});};
 useEffect(()=>{setWrong([]);setHeard(false);setCalled(s.revealed);return hush;},[q.voice]);
 // Every round starts by itself, so the first thing anyone notices is the sound.
 useEffect(()=>{if(frozen||muted){hush();return;}if(s.revealed)return;const id=window.setTimeout(listen,900);return()=>clearTimeout(id);},[q.voice,frozen,muted,s.revealed]);
 const pick=(voice:Voice,el:HTMLElement)=>{
  const b=el.getBoundingClientRect(),call=(after:()=>void)=>{hush();if(muted)after();else timer.current=window.setTimeout(()=>{stop.current=playVoice(voice,volume,after,after);},350);};
  if(voice!==q.voice){magic.burst(b.left+b.width/2,b.top+b.height/2,10,'dot',.7);setHeard(true);setWrong(old=>[...new Set([...old,voice])]);call(()=>{});return;}
  magic.burst(b.left+b.width/2,b.top+b.height/2,40,'star',1.3);setS(old=>({...old,revealed:true}));hero.cheer();call(()=>setCalled(true));
 };
 const next=()=>{hush();setS(old=>old.activityIndex>=total-1?completeActivity(old,'sound'):{...old,activityIndex:old.activityIndex+1,revealed:false});};
 return <GameShell title={l('Was hör ich da?','听听是什么')} step={index} steps={total} className="sound-game"
  say={s.revealed?<><Shout text={q.cheer} muted={muted||!called}/><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,`sound-${index}:correct`)} worth={worth}/></>
   :<><Shout text={['Wer ruft da?','谁在叫？']} muted={muted} quiet/>
    <div className={`cards ${heard?'awake':''}`}>{cards.map(voice=>{const v=VOICES[voice];return <button type="button" key={voice} data-answer={voice===q.voice} className={`pic-card ${wrong.includes(voice)?'gone':''}`} disabled={wrong.includes(voice)} onClick={e=>pick(voice,e.currentTarget)}><Spirit icon={v.icon}/><small>{t(v.name)}</small></button>;})}
     {heard&&index===0&&!wrong.length&&<Tap/>}</div>
    <span className="prize" aria-label={l(`${worth} Sterne zu gewinnen`,`答对得${worth}颗星`)}>{[1,2,3].map(n=><i key={n} className={n<=worth?'':'out'}><Star/></i>)}</span></>}
  actions={s.revealed&&<Go icon="next" label={index===total-1?l('Weiter fliegen','继续飞'):l('Nächstes Geräusch','下一个声音')} onClick={next}/>}>
  {!s.revealed&&<button type="button" className={`hollow ${status==='playing'?'playing':''}`} style={hollow} onClick={muted?onUnmute:listen} aria-label={muted?l('Ton einschalten','打开声音'):l('Noch mal hören','再听一次')}><i/><i/><i/><b><Icon name={muted?'mute':'sound'}/></b></button>}
  {s.revealed&&<div className="choir"><span className="caller"><Spirit icon={VOICES[q.voice].icon}/></span><Figures move={q.move} tempo={BEAT.freeze} paused={frozen} reduced={reduced} seated={seated}/></div>}
 </GameShell>;
}

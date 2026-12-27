import {useEffect,useRef,useState,type CSSProperties,type Dispatch,type ReactNode,type SetStateAction} from 'react';
import type {Bi,Person,Roles as RoleTexts,Session} from '../game/session';
import type {Act} from '../game/content';
import {speak,useVoice} from '../audio/speech';
import {sfx} from '../audio/sfx';
import {Avatar} from '../world/Unicorn';
import {Spirit} from '../world/Spirit';
import {Icon,Star} from './Icon';
import {hero} from '../world/Hero';
import {magic,rain} from '../world/magic';
import {personName} from './settings';
import {useLang} from './lang';

export interface GameProps{s:Session;setS:Dispatch<SetStateAction<Session>>;people:Person[];frozen:boolean;}

/** One frame for every game: title on top, one toy in the middle, one sentence, one big button. */
export function GameShell({title,step,steps,children,say,actions,className=''}:{title:string;step?:number;steps?:number;children:ReactNode;say:ReactNode;actions?:ReactNode;className?:string}){
 return <main className={`game ${className}`}>
  <header className="game-title"><h1>{title}</h1>{steps!==undefined&&steps>1&&<div className="dots" aria-label={`${(step??0)+1} / ${steps}`}>{Array.from({length:steps},(_,i)=><i key={i} className={i<(step??0)?'done':i===step?'now':''}/>)}</div>}</header>
  <div className="game-stage">{children}</div>
  <div className="game-foot">{say}{actions&&<div className="actions">{actions}</div>}</div>
 </main>;
}

/** What the unicorn says: short and large, read aloud on request when the device has a voice for it. */
export function Say({text,small,children}:{text:Bi;small?:Bi;children?:ReactNode}){
 const {t,other,zh,bilingual,l}=useLang();const voice=useVoice(zh);
 return <section className="say card" aria-live="polite"><div className="say-line"><h2>{t(text)}</h2>{voice&&<button type="button" className="speak" aria-label={l('Vorlesen','读给我听')} onClick={()=>speak(small?`${t(text)} ${t(small)}`:t(text),zh)}><Icon name="sound"/></button>}</div>{small&&<p>{t(small)}</p>}{bilingual&&<p className="other" lang={zh?'de':'zh-CN'}>{other(text)}</p>}{children}</section>;
}

/** One game, three jobs. Each child finds their own unicorn next to what they can do. */
export function Roles({roles,people}:{roles:RoleTexts;people:Person[]}){
 const {t,l}=useLang();const kids=people.filter(p=>p.kind==='child');
 const rows=([[2,roles.small],[4,roles.star],[6,roles.big]] as const).map(([age,text])=>({age,text,who:kids.filter(p=>p.age===age)})).filter(r=>!kids.length||r.who.length);
 return <ul className="roles">{rows.map(r=><li key={r.age} className={`role role-${r.age}`}><span className="role-who">{r.who.length?r.who.slice(0,3).map(p=><Avatar key={p.id} color={p.color}/>):<i>{r.age}</i>}</span><span><b>{l(`${r.age} Jahre`,`${r.age}岁`)}</b>{t(r.text)}</span></li>)}</ul>;
}

/** Everybody becomes something for a few seconds, then the surprise pops. */
export function ActOut({act,frozen,seconds=10,onDone}:{act:Act;frozen:boolean;seconds?:number;onDone:()=>void}){
 const [left,setLeft]=useState(seconds);const done=useRef(onDone);done.current=onDone;
 useEffect(()=>{if(frozen||left<=0)return;const id=window.setTimeout(()=>setLeft(n=>n-1),1000);return()=>clearTimeout(id);},[left,frozen]);
 useEffect(()=>{if(left>0)return;rain(act.pop);sfx.arrive();hero.cheer(false);done.current();},[left<=0]);
 return <div className="act"><span className={`act-icon motion-${act.motion}`} aria-hidden="true"><Spirit icon={act.icon}/></span><span className="count act-count" style={{'--p':left/seconds} as CSSProperties} aria-hidden="true"><b>{left}</b></span></div>;
}

/** Hints for grown-ups stay folded away so the screen belongs to the children. */
export function ParentTip({children}:{children:ReactNode}){
 const {l}=useLang();
 return <details className="tip"><summary>{l('Tipp für Erwachsene','给大人的小提示')}</summary><div>{children}</div></details>;
}

export const recordKey=(s:Session,part:string)=>`${s.currentChallenge??s.screen}:${part}`;
/** Stars are for the children; grown-ups only collect them when they play alone. */
export const players=(people:Person[])=>people.some(p=>p.kind==='child')?people.filter(p=>p.kind==='child'):people;
export const starCount=(s:Session,id:string)=>Object.values(s.participation).filter(ids=>ids.includes(id)).length;

interface Flight{key:number;id:string;style:CSSProperties;}
/** The host taps a child; a star flies from the unicorn's horn into that child's pocket. */
export function StarGivers({s,setS,people:everyone,roundKey,worth=1,title}:GameProps&{roundKey:string;worth?:number;title?:Bi}){
 const {l,t,zh}=useLang(),people=players(everyone);
 const [flights,setFlights]=useState<Flight[]>([]);const serial=useRef(0);
 const pockets=useRef(new Map<string,HTMLElement>());
 if(!people.length)return null;
 const chosen=s.participation[roundKey]??[];
 const give=(ids:string[])=>{
  const from=hero.horn();
  setFlights(old=>[...old,...ids.flatMap((id,i)=>{
   const box=pockets.current.get(id)?.getBoundingClientRect();if(!box)return [];
   const x=box.left+box.width/2,y=box.top+box.height/2;
   return [{key:++serial.current,id,style:{left:x,top:y,'--dx':`${from.x-x}px`,'--dy':`${from.y-y}px`,animationDelay:`${i*.12}s`} as CSSProperties}];
  })]);
  sfx.magic();
 };
 const land=(f:Flight)=>{
  setFlights(old=>old.filter(x=>x.key!==f.key));
  const el=pockets.current.get(f.id);if(!el)return;
  const b=el.getBoundingClientRect();magic.burst(b.left+b.width/2,b.top+b.height/2,8,'star',.6);
  el.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});
 };
 // A star that is worth more is simply written down more often.
 const save=(fn:(old:string[])=>string[])=>setS(old=>{const ids=[...new Set(fn(old.participation[roundKey]??[]))];return {...old,participation:{...old.participation,...Object.fromEntries(Array.from({length:worth},(_,i)=>[i?`${roundKey}#${i+1}`:roundKey,ids]))}};});
 const toggle=(id:string)=>{const on=chosen.includes(id);if(!on)give([id]);else sfx.tap();save(old=>on?old.filter(x=>x!==id):[...old,id]);};
 const missing=people.filter(p=>!chosen.includes(p.id)).map(p=>p.id);
 return <section className="givers card">
  <div className="givers-head"><b className="givers-title">{title?t(title):l('Wer hat mitgemacht? Sterne verteilen!','谁一起参加啦？主持人发星星！')}{worth>1&&<span className="worth">{Array.from({length:worth},(_,i)=><Star key={i}/>)}</span>}</b>
   {missing.length>0&&people.length>1&&<button type="button" className="chip all" onClick={()=>{give(missing);save(()=>people.map(p=>p.id));}}>{l('Alle!','大家都有！')}</button>}</div>
  <div className="givers-row">{people.map(p=><button type="button" key={p.id} aria-pressed={chosen.includes(p.id)} className={`giver ${chosen.includes(p.id)?'on':''}`} onClick={()=>toggle(p.id)}>
   <Avatar color={p.color} happy={chosen.includes(p.id)}/><span>{personName(p,everyone,zh)}</span>
   <b className="pocket" ref={el=>{if(el)pockets.current.set(p.id,el);else pockets.current.delete(p.id);}} aria-label={l(`${starCount(s,p.id)} Sterne`,`${starCount(s,p.id)}颗星星`)}><Star/>{starCount(s,p.id)}</b>
  </button>)}</div>
  {flights.map(f=><span key={f.key} className="flight" style={f.style} aria-hidden="true" onAnimationEnd={()=>land(f)}><Star/></span>)}
 </section>;
}

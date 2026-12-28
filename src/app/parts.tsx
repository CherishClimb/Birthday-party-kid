import {useEffect,useRef,useState,type CSSProperties,type Dispatch,type ReactNode,type SetStateAction} from 'react';
import type {Bi,Person,Session} from '../game/session';
import {speak} from '../audio/speech';
import {sfx} from '../audio/sfx';
import {Avatar} from '../world/Unicorn';
import {Icon,Star} from './Icon';
import {Spirit} from '../world/Spirit';
import {hero} from '../world/Hero';
import {magic} from '../world/magic';
import {personName} from './settings';
import {useLang} from './lang';

export interface GameProps{s:Session;setS:Dispatch<SetStateAction<Session>>;people:Person[];frozen:boolean;}

/** One frame for every game: one toy in the middle, a word or two, one big button. */
export function GameShell({title,step,steps,children,say,actions,className=''}:{title:string;step?:number;steps?:number;children:ReactNode;say:ReactNode;actions?:ReactNode;className?:string}){
 return <main className={`game ${className}`}>
  <header className="game-title"><h1 className="sr-only">{title}</h1>{steps!==undefined&&steps>1&&<div className="dots" aria-label={`${(step??0)+1} / ${steps}`}>{Array.from({length:steps},(_,i)=><i key={i} className={i<(step??0)?'done':i===step?'now':''}/>)}</div>}</header>
  <div className="game-stage">{children}</div>
  <div className="game-foot">{say}{actions&&<div className="actions">{actions}</div>}</div>
 </main>;
}

/** A word or two in very large letters, spoken aloud where the device has a voice. Everything else is shown, not told.
 *  The host can switch these explanations off at any time; `keep` marks names and wishes, which stay. */
export function Shout({text,muted=true,quiet=false,keep=false}:{text:Bi;muted?:boolean;quiet?:boolean;keep?:boolean}){
 const {t,other,zh,bilingual,explain,aloud}=useLang(),says=explain&&aloud&&!muted;const line=t(text),second=bilingual&&other(text)!==line?other(text):'';
 useEffect(()=>{if(says&&!quiet)speak([{text:line,zh},...(second?[{text:second,zh:!zh}]:[])]);},[line,second,says]);
 if(!explain&&!keep)return null;
 return <p className="shout" key={line} aria-live="polite"><b>{line}</b>{second&&<small lang={zh?'de':'zh-CN'}>{second}</small>}</p>;
}
/** Counts along with the music: one picture lights up for every clap, stamp or jump. */
export function CountAlong({times,icon,tempo,frozen}:{times:number;icon:string;tempo:number;frozen:boolean}){
 const [n,setN]=useState(0),step=Math.max(1,Math.round(1.2/tempo))*tempo*1000;
 useEffect(()=>{if(frozen||n>=times)return;const id=setTimeout(()=>{setN(n+1);sfx.star(n);},n?step:step*1.6);return()=>clearTimeout(id);},[n,frozen]);
 return <div className="count-along" aria-hidden="true">{Array.from({length:times},(_,i)=><span key={i} className={i<n?'on':''}><Spirit icon={icon}/></span>)}{n>0&&<b key={n}>{n}</b>}</div>;
}
/** The one big button, with a picture that needs no reading. */
export function Go({label,onClick,icon='play',soft=false}:{label:string;onClick:()=>void;icon?:'play'|'next'|'again'|'check';soft?:boolean}){
 return <button type="button" className={`go go-${icon} ${soft?'soft':''}`} aria-label={label} title={label} onClick={onClick}><Icon name={icon}/></button>;
}
/** A fingertip that shows where to tap. */
export const Tap=()=><svg className="tap" viewBox="0 0 64 80" aria-hidden="true"><circle cx="26" cy="18" r="15" fill="none" stroke="#fff3d0" strokeWidth="3"/><path d="M20 20c0-9 12-9 12 0v22l3-1c4-1 7 0 8 3 4-2 8 0 8 4 4-1 7 1 7 5v9c0 10-7 16-17 16-9 0-13-4-17-11L11 53c-3-6 3-10 7-6l2 3Z" fill="#fff8ef" stroke="#a2506d" strokeWidth="2.6" strokeLinejoin="round"/></svg>;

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
  <div className="givers-head"><b className="givers-title">{title?t(title):l('Sterne!','发星星！')}{worth>1&&<span className="worth">{Array.from({length:worth},(_,i)=><Star key={i}/>)}</span>}</b>
   {missing.length>0&&people.length>1&&<button type="button" className="chip all" onClick={()=>{give(missing);save(()=>people.map(p=>p.id));}}>{l('Alle!','大家都有！')}</button>}</div>
  <div className="givers-row">{people.map(p=><button type="button" key={p.id} aria-pressed={chosen.includes(p.id)} className={`giver ${chosen.includes(p.id)?'on':''}`} onClick={()=>toggle(p.id)}>
   <Avatar id={p.id} color={p.color} happy={chosen.includes(p.id)}/><span>{personName(p,everyone,zh)}</span>
   <b className="pocket" ref={el=>{if(el)pockets.current.set(p.id,el);else pockets.current.delete(p.id);}} aria-label={l(`${starCount(s,p.id)} Sterne`,`${starCount(s,p.id)}颗星星`)}><Star/>{starCount(s,p.id)}</b>
  </button>)}</div>
  {flights.map(f=><span key={f.key} className="flight" style={f.style} aria-hidden="true" onAnimationEnd={()=>land(f)}><Star/></span>)}
 </section>;
}

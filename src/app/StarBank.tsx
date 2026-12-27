import {useEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import type {Person,Session} from '../game/session';
import {sfx} from '../audio/sfx';
import {hero} from '../world/Hero';
import {magic} from '../world/magic';
import {Avatar} from '../world/Unicorn';
import {Icon,Star} from './Icon';
import {useLang} from './lang';
import {players,starCount} from './parts';
import {personName} from './settings';

const gifts=(s:Session)=>Object.keys(s.participation).filter(k=>k.startsWith('host:'));
/** The big number: stars caught in flight plus stars from the host. Open it to give one: always in reach, so a brave try or a shy smile can earn a star at any moment. */
export function StarBank({s,setS,people}:{s:Session;setS:Dispatch<SetStateAction<Session>>;people:Person[]}){
 const {l,zh}=useLang();const [open,setOpen]=useState(false);const box=useRef<HTMLDivElement>(null);
 // The purse closes by itself: on the next screen, or when someone taps beside it.
 useEffect(()=>setOpen(false),[s.screen,s.currentChallenge]);
 useEffect(()=>{if(!open)return;const away=(e:PointerEvent)=>{if(!box.current?.contains(e.target as Node))setOpen(false);};addEventListener('pointerdown',away);return()=>removeEventListener('pointerdown',away);},[open]);
 const kids=players(people),total=s.sparkles+kids.reduce((n,p)=>n+starCount(s,p.id),0),given=gifts(s);
 const give=(p:Person,el:HTMLElement)=>{const h=hero.horn(),b=el.getBoundingClientRect();magic.burst(h.x,h.y,10);magic.burst(b.left+b.width/2,b.top+b.height/2,14,'star',.7);sfx.star(starCount(s,p.id));
  setS(old=>({...old,participation:{...old.participation,[`host:${String(Date.now())}-${p.id}`]:[p.id]}}));};
 const undo=()=>setS(old=>{const last=gifts(old).sort().at(-1);if(!last)return old;const {[last]:_,...rest}=old.participation;return {...old,participation:rest};});
 return <div className="bank" ref={box}>
  <button type="button" className="star-bank" aria-expanded={open} aria-label={l(`Sterne verteilen, bisher ${total}`,`主持人发星星，现在共${total}颗`)} onClick={()=>setOpen(!open)}><Star/><b key={total}>{total}</b></button>
  {open&&<section className="bank-panel card"><header><b>{l('Der Spielleiter verteilt Sterne','主持人发星星')}</b><button type="button" className="tool" aria-label={l('Sterne schließen','收起星星')} onClick={()=>setOpen(false)}><Icon name="close"/></button></header>
   {kids.length?<ul>{kids.map(p=><li key={p.id}><button type="button" onClick={e=>give(p,e.currentTarget)}><Avatar id={p.id} color={p.color}/><span>{personName(p,people,zh)}</span><b><Star/>{starCount(s,p.id)}</b><em>+1</em></button></li>)}</ul>:<p>{l('Tragt zuerst die Gäste ein.','请先填写小伙伴。')}</p>}
   {given.length>0&&<button type="button" className="link" onClick={undo}><Icon name="undo"/> {l('Letzten Stern zurücknehmen','收回刚才那颗')}</button>}</section>}
 </div>;
}

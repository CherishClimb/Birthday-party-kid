import {useEffect,useRef,useState,type PointerEvent as Press,type ReactNode} from 'react';
import {art} from '../art';
import {TOPPINGS,place,settle} from '../game/cake';
import type {CakeItem} from '../game/cake';
import type {Pet} from '../game/session';
import {sfx} from '../audio/sfx';
import {useLang} from '../app/lang';
import {Tap} from '../app/parts';
import {Foal} from './Foal';
import {Spirit} from './Spirit';
import {magic} from './magic';

export interface Guest{id:string;name:string;pet:Pet;}
const Candle=({lit}:{lit:boolean})=><svg className="wax" viewBox="0 0 40 100" aria-hidden="true">
 <defs><linearGradient id="wax" x2="1"><stop stopColor="#d98ba0"/><stop offset=".5" stopColor="#fbe3dc"/><stop offset="1" stopColor="#e2a2af"/></linearGradient><radialGradient id="halo"><stop stopColor="#ffe9b0" stopOpacity=".9"/><stop offset="1" stopColor="#ffe9b0" stopOpacity="0"/></radialGradient></defs>
 <path d="M16 46h8l1 53h-10Z" fill="url(#wax)" stroke="#a9657c" strokeWidth=".9"/><path d="M16 62l9-7M15.5 76l10-8M15 90l10-8" stroke="#fff8ee" strokeWidth="2"/><path d="M20 46v-5" stroke="#6b4a55" strokeWidth="1.4"/>
 {lit?<g className="flame" style={{transformOrigin:'20px 42px'}}><circle cx="20" cy="28" r="28" fill="url(#halo)"/><path d="M20 10C29 24 27 42 20 42S11 24 20 10Z" fill="#f6b45f"/><path d="M20 22C24 30 23 40 20 40S16 30 20 22Z" fill="#fff8dc"/></g>:<path className="smoke" d="M20 40q-7-8 0-15t0-15" stroke="#fff6ee" strokeWidth="2.4" fill="none" strokeLinecap="round"/>}
</svg>;

interface Drag{id:number;item:CakeItem;fresh:boolean;moved:boolean;x0:number;y0:number;dx:number;dy:number;}
/** The birthday cake. While decorating, many hands can pull things from the trays at once, move them about or tap to let them jump on. */
export function CakeTable({items,onChange,guests,editing=false,out=[],onBlow,count}:{items:CakeItem[];onChange?:(fn:(old:CakeItem[])=>CakeItem[])=>void;guests:Guest[];editing?:boolean;out?:number[];onBlow?:(id:number)=>void;count:number}){
 const {l,t}=useLang(),cake=useRef<HTMLDivElement>(null),drags=useRef(new Map<number,Drag>()),serial=useRef(Date.now()%1e9);
 const [held,setHeld]=useState<Record<number,CakeItem>>({}),[jump,setJump]=useState<Record<number,number>>({});
 const change=useRef(onChange);change.current=onChange;
 const at=(x:number,y:number)=>{const b=cake.current!.getBoundingClientRect();return {x:(x-b.left)/b.width*400,y:(y-b.top)/b.height*372};};
 const grab=(e:Press<HTMLElement>,item:CakeItem,fresh:boolean)=>{
  if(!editing||!e.isPrimary&&e.pointerType==='mouse')return;e.preventDefault();
  // Touch normally ties the finger to the button it started on; here it has to travel.
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  const p=at(e.clientX,e.clientY);drags.current.set(e.pointerId,{id:item.id,item,fresh,moved:false,x0:e.clientX,y0:e.clientY,dx:fresh?0:item.x-p.x,dy:fresh?16:item.y-p.y});
 };
 useEffect(()=>{
  if(!editing)return;
  const move=(e:PointerEvent)=>{
   const d=drags.current.get(e.pointerId);if(!d)return;
   if(!d.moved&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<9)return;d.moved=true;
   const p=at(e.clientX,e.clientY);d.item={...d.item,x:p.x+d.dx,y:p.y+d.dy};setHeld(old=>({...old,[d.id]:d.item}));
  };
  const up=(e:PointerEvent)=>{
   const d=drags.current.get(e.pointerId);if(!d)return;drags.current.delete(e.pointerId);
   setHeld(old=>{const {[d.id]:_,...rest}=old;return rest;});
   if(e.type==='pointercancel')return;
   if(!d.moved){ // a tap: new things jump onto the cake, things on the cake do a little dance
    if(d.fresh){change.current?.(old=>old.length>=40?old:[...old,place(old,d.item)]);sfx.star(d.id%8);}
    else{setJump(old=>({...old,[d.id]:(old[d.id]??0)+1}));sfx.giggle();}
    return;
   }
   const to=settle(d.item);
   if(!to){sfx.puff();change.current?.(old=>old.filter(x=>x.id!==d.id));return;}
   sfx.star(d.id%8);magic.burst(e.clientX,e.clientY,12,'heart',.7);change.current?.(old=>[...old.filter(x=>x.id!==d.id),to].slice(-40));
  };
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  return()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);drags.current.clear();setHeld({});};
 },[editing]);
 const petOf=(what:string)=>guests.find(g=>`foal:${g.id}`===what);
 const look=(what:string,lit=true):ReactNode=>{const g=petOf(what);return what==='candle'?<Candle lit={lit}/>:g?<Foal pet={{...g.pet,shape:g.pet.shape==='fly'?'':g.pet.shape}}/>:<Spirit icon={what}/>;};
 const kind=(what:string)=>what==='candle'?'candle':what.startsWith('foal:')?'little-foal':'topping-item';
 const shown=[...items.filter(i=>!held[i.id]),...Object.values(held)].filter(i=>!i.what.startsWith('foal:')||petOf(i.what));
 const has=(what:string)=>shown.some(i=>i.what===what),candles=shown.filter(i=>i.what==='candle').length;
 const source=(what:string,name:string,extra?:ReactNode)=><button type="button" key={what} className={`source source-${kind(what)}`} aria-label={name} onPointerDown={e=>grab(e,{id:++serial.current,what,x:200,y:200},true)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onChange?.(old=>[...old,place(old,{id:++serial.current,what,x:200,y:200})]);}}}>{look(what,true)}{extra}</button>;
 return <div className={`cake-table ${editing?'editing':''}`}>
  {editing&&<div className="shelf shelf-left">{TOPPINGS.map(x=>source(x.icon,t(x.name)))}</div>}
  <div className="big-cake" ref={cake} role="group" aria-label={l('Geburtstagstorte','生日蛋糕')}><img src={art('cake')} alt="" draggable={false}/>
   {shown.map(i=>{const lit=!out.includes(i.id),blow=i.what==='candle'&&!!onBlow&&lit;return <span key={i.id} data-id={i.id} data-what={i.what} className={`on-cake ${kind(i.what)} ${i.what==='candle'&&lit?'lit':''} ${held[i.id]?'held':''}`} style={{left:`${i.x/4}%`,top:`${i.y/3.72}%`,zIndex:held[i.id]?999:Math.round(i.y)}}
     role={blow?'button':undefined} tabIndex={blow?0:undefined} aria-label={blow?l('Kerze auspusten','吹灭蜡烛'):undefined} onClick={()=>blow&&onBlow(i.id)} onKeyDown={e=>{if(blow&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onBlow(i.id);}}} onPointerDown={e=>grab(e,i,false)}><span key={jump[i.id]??0} className={jump[i.id]?'hopping':''}>{look(i.what,lit)}</span></span>;})}</div>
  {editing&&<div className="shelf shelf-right">{candles<10&&source('candle',l('Kerze','蜡烛'),<><b className="left-over">{candles<count?count-candles:'✓'}</b>{!candles&&<Tap/>}</>)}{guests.filter(g=>!has(`foal:${g.id}`)).map(g=>source(`foal:${g.id}`,g.name||l('Kleines Einhorn','小独角兽'),g.name?<small>{g.name}</small>:null))}</div>}
 </div>;
}

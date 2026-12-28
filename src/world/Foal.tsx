import {createContext,memo,useContext,type CSSProperties} from 'react';
import {art} from '../art';
import type {Pet} from '../game/session';
import {Spirit} from './Spirit';

/** What the berries do to a mane: thin washes, so every painted strand stays visible. */
export const MANES:Record<string,string>={rose:'#f07f9f',gold:'#f7cb58',violet:'#9c84dd',amber:'#d6935c',rainbow:'linear-gradient(105deg,#f28aa0 8%,#f6b47c 26%,#f6dc86 42%,#a6d09c 58%,#8fbde4 74%,#b49ae0 92%)'};
/** Before the first berry every unicorn already has a breath of its own colour. */
const BREATH=['#fff','#f4b6c8','#c3b0ec','#f7cf9f','#abcdee','#f3a99d','#bfdfb0','#e3b4e6'] as const;
/** The children's own unicorns, by child id: every portrait in the game looks here. */
export const Herd=createContext<Record<string,Pet>>({});
export const usePet=(id?:string):Pet|undefined=>{const herd=useContext(Herd);return id?herd[id]:undefined;};
const SIZES=[.72,.86,1,1.12,1.24],LIVE=[.36,.5,.66,.83,1];
type Spot=readonly [icon:string,x:number,y:number,width:number,turn:number];
/** Decorations are put on, not pasted over: the crown sits behind horn and ear, flowers follow the mane, bows are tied in mane and tail. */
const ON_HEAD:Record<string,readonly Spot[]>={
 '👑':[['👑',71.5,18,22,-13]],
 '🌼':[['🌼',72,24.9,9,0],['🌸',66.6,31.8,7.5,20],['🌼',62.9,39.3,8.5,40],['🌸',58.6,46.9,7.5,10],['🌼',54.4,54.4,8.5,0]],
 '🎀':[['🎀',68.2,28.7,16,-24]],'🦋':[['🦋',51.5,16.5,13,-18]],
};
const ON_BODY:Record<string,readonly Spot[]>={'🎀':[['🎀',25.3,70,11,20]],'🦋':[['🦋',34,71,12,10]],'🌼':[['🌼',25.3,70,8,0]]};
const Worn=({spots}:{spots?:readonly Spot[]})=><>{spots?.map(([icon,x,y,w,turn],i)=><b key={i} style={{left:`${x}%`,top:`${y}%`,width:`${w}%`,rotate:`${turn}deg`}}><Spirit icon={icon}/></b>)}</>;
/** A whole little unicorn made of painted layers, so it can nod, wag its tail, flap its little wing, grow, shrink, get round and fly.
 *  `live` shows its true size, as it is being fed; elsewhere the differences are gentler. */
export const Foal=memo(function Foal({pet,live=false,className=''}:{pet:Pet;live?:boolean;className?:string}){
 const dye=(mask:string)=><i key={pet.mane} className={pet.mane?'':'breath'} style={{background:MANES[pet.mane]??BREATH[pet.look%BREATH.length],maskImage:`url(${art(mask)})`}}/>;
 const layer=(name:string)=><img src={art(`kid-${name}`)} alt="" draggable={false}/>;
 return <span className={`foal ${pet.look%2?'flip':''} ${pet.shape} ${className}`} style={{'--s':(live?LIVE:SIZES)[pet.size+2]} as CSSProperties} aria-hidden="true"><span className="foal-air"><span className="foal-size">
  <span className="foal-tail">{layer('tail')}{dye('kid-tail')}</span><span className="foal-body">{layer('body')}</span><Worn key={`b${pet.charm}`} spots={ON_BODY[pet.charm]}/>
  <span className="foal-head"><span className="foal-dyed">{layer('head')}{dye('kid-mane')}</span><Worn key={`h${pet.charm}`} spots={ON_HEAD[pet.charm]}/>{layer('front')}</span><img className="foal-wing" src={art('wing')} alt="" draggable={false}/>
 </span></span></span>;
});

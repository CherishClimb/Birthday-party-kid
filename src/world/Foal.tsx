import {createContext,memo,useContext} from 'react';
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
/** A unicorn from the storybook, bending down to be fed. Two paintings, both also mirrored. */
export const Foal=memo(function Foal({pet,className=''}:{pet:Pet;className?:string}){
 const kind=pet.look%2?'b':'a';
 return <span className={`foal foal-${kind} ${pet.look%4>1?'flip':''} ${className}`} aria-hidden="true"><span className="foal-pic"><img src={art(`foal-${kind}`)} alt="" draggable={false}/>
  <i key={pet.mane} className={pet.mane?'':'breath'} style={{background:MANES[pet.mane]??BREATH[pet.look%BREATH.length],maskImage:`url(${art(`foal-${kind}-mane`)})`}}/></span>
  {pet.charm&&<b key={pet.charm}><Spirit icon={pet.charm}/></b>}</span>;
});

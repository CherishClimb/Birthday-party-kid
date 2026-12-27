import type {Move} from '../game/movements';
import {moveFor} from '../game/movements';
import {Star} from '../app/Icon';
import {Dancer} from './Dancer';

export type Size=2|4|6|'adult';
interface Show{move:Move;tempo:number;paused?:boolean;reduced?:boolean;seated?:boolean;/** Frozen in mid-dance, with big round eyes. */still?:boolean;}
/** Three children in their real sizes. Everyone in the room finds their own number and copies that figure. */
export function Figures({move,tempo,paused,reduced,seated,still}:Show){
 return <div className="figures">{([2,4,6] as const).map(age=><div className={`figure size-${age}`} key={age}><Dancer move={moveFor(move,age,seated)} age={age} tempo={tempo} paused={paused} still={still} reduced={reduced} seated={seated}/><b className="age">{age}</b></div>)}</div>;
}
const PAIRS:readonly (readonly [Size,Size])[]=[['adult',2],[4,4],[6,6]];
/** Mum with her little one, friend with friend: the glowing side leads, the other follows a moment later like a mirror. */
export function Pairs({move,tempo,paused,reduced,seated,left}:Show&{left:boolean}){
 return <div className="figures pairs">{PAIRS.map(([a,b],i)=><div className="pair" key={i}>
  {([a,b] as const).map((age,side)=>{const leads=left===(side===0);return <div key={side} className={`figure size-${age} ${side?'mirrored':''} ${leads?'leads':''}`}><Dancer move={moveFor(move,b===2?2:age,seated)} age={age} tempo={tempo} delay={leads?0:.4} variant={side} paused={paused} reduced={reduced} seated={seated}/>{leads&&<em className="lead-star"><Star/></em>}</div>;})}
  <i className="glass" aria-hidden="true"/><b className="age">{b}</b></div>)}</div>;
}

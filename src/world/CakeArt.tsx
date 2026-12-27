import {art} from '../art';
import {SvgSpirit} from './Spirit';
const SPOTS:readonly (readonly [number,number])[]=[[112,286],[288,286],[200,298],[158,194],[242,194],[200,200],[72,276],[328,276],[156,296],[244,296],[178,120],[222,120]];

/** The painted birthday cake. Tapping a candle is handled by the finale. */
export function CakeArt({toppings=[],candles,onCandle,label,candleLabel}:{toppings?:string[];candles?:boolean[];onCandle?:(i:number)=>void;label:string;candleLabel?:string}){
 const n=candles?.length??0;
 return <svg className="cake-art" viewBox="0 0 400 372" role="group" aria-label={label}>
  <defs><linearGradient id="wax" x2="1"><stop stopColor="#d98ba0"/><stop offset=".5" stopColor="#fbe3dc"/><stop offset="1" stopColor="#e2a2af"/></linearGradient><radialGradient id="halo"><stop stopColor="#ffe9b0" stopOpacity=".9"/><stop offset="1" stopColor="#ffe9b0" stopOpacity="0"/></radialGradient></defs>
  {candles?.map((lit,i)=>{const x=n===1?200:200-42+i*(84/(n-1));return <g key={i} className={`candle ${lit?'lit':''}`} role={onCandle?'button':undefined} tabIndex={onCandle&&lit?0:-1} aria-label={onCandle?`${candleLabel} ${i+1}`:undefined} onClick={()=>onCandle?.(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onCandle?.(i);}}}>
   {onCandle&&<rect x={x-14} y="0" width="28" height="92" fill="transparent"/>}
   <path d={`M${x-4} 40h8l1 52h-10Z`} fill="url(#wax)" stroke="#a9657c" strokeWidth=".9"/><path d={`M${x-4} 56l9-7M${x-4.5} 70l10-8M${x-5} 84l10-8`} stroke="#fff8ee" strokeWidth="2"/><path d={`M${x} 40v-5`} stroke="#6b4a55" strokeWidth="1.4"/>
   {lit?<g className="flame" style={{transformOrigin:`${x}px 36px`}}><circle cx={x} cy="22" r="30" fill="url(#halo)"/><path d={`M${x} 4C${x+9} 18 ${x+7} 36 ${x} 36S${x-9} 18 ${x} 4Z`} fill="#f6b45f"/><path d={`M${x} 16C${x+4} 24 ${x+3} 34 ${x} 34S${x-4} 24 ${x} 16Z`} fill="#fff8dc"/></g>:<path className="smoke" d={`M${x} 34q-7-8 0-15t0-15`} stroke="#fff6ee" strokeWidth="2.4" fill="none" strokeLinecap="round"/>}
  </g>;})}
  <image href={art('cake')} width="400" height="372"/>
  {toppings.map((icon,i)=>{const [x,y]=SPOTS[i%SPOTS.length]!;return <SvgSpirit key={i} icon={icon} x={x} y={y} size={34}/>;})}
 </svg>;
}

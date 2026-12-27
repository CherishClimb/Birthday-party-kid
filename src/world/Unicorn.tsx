import {memo} from 'react';
import {art} from '../art';
import {Foal,usePet} from './Foal';

/** Eight soft watercolours, one per guest. */
export const TINTS=['#e58ba4','#c9a1cf','#f0b48f','#a9b98f','#8fb3cf','#d8b25c','#b56b8c','#7fb0a4'] as const;
/** The rainbow as pigments rather than plastic. */
export const RAINBOW=['#e0788c','#eca07c','#f1ce86','#a9c39a','#93b9cf','#a89bcb'] as const;
/** A little portrait in each guest's colour: from the storybook, and later the unicorn the child has fed. */
export const Avatar=memo(function Avatar({color=0,happy=false,crown=false,id}:{color?:number;happy?:boolean;crown?:boolean;id?:string}){
 const pet=usePet(id);
 const tint=TINTS[color%TINTS.length]!;
 return <span className={`avatar ${happy?'happy':''}`} style={{'--tint':tint} as React.CSSProperties}>{pet?<span className="avatar-pet"><Foal pet={pet}/></span>:<img src={art(`cameo${color%4}`)} alt="" draggable={false}/>}{crown&&<img className="avatar-crown" src={art('crown')} alt=""/>}</span>;
});

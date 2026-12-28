import {createContext,useContext} from 'react';
import type {Bi} from '../game/session';

export interface Lang{zh:boolean;bilingual:boolean;explain:boolean;aloud:boolean;l:(de:string,zh:string)=>string;t:(v:Bi)=>string;other:(v:Bi)=>string;}
export const makeLang=(zh:boolean,bilingual:boolean,explain=true,aloud=true):Lang=>({zh,bilingual,explain,aloud,l:(de,cn)=>zh?cn:de,t:v=>v[zh?1:0],other:v=>v[zh?0:1]});
const Context=createContext<Lang>(makeLang(true,false));
export const LangProvider=Context.Provider;
export const useLang=()=>useContext(Context);

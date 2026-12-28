import {ALL_CHALLENGES,DEFAULT_PROGRAM,validPeople,type Challenge,type Person} from '../game/session';

export interface Settings{zh:boolean;bilingual:boolean;explain:boolean;aloud:boolean;muted:boolean;volume:number;reduced:boolean;seated:boolean;name:string;people:Person[];birthdayId:string;shy:boolean;short:boolean;program:Challenge[];}
/** Same key as version 0.4, so the guest list survives the redesign. */
export const SETTINGS='einhorn-party:settings:v3';
/** Two four-year-olds (one of them the birthday girl), two six-year-olds, three two-year-olds with their mums. */
export const partyGuests=():Person[]=>([[4,3],[4,0],[6,1],[6,4],[2,2],['adult',2],[2,5],['adult',5],[2,7],['adult',7]] as const).map(([age,color],i)=>({id:`gast-${i}`,name:'',kind:age==='adult'?'adult':'child',age,leader:age===6,color}));
export const BIRTHDAY_GUEST='gast-0';
/** Recommended routes of earlier versions: whoever still has one gets the new one. */
const OLD_DEFAULTS=['sound,leaders,snack,partners,hunt,ride','sound,hunt,craft,leaders,partners,snack,birthday','sound,hunt,craft,leaders,snack,ride,partners,birthday'];
export function initialSettings():Settings{
 let saved:Partial<Settings>={};try{saved=JSON.parse(localStorage.getItem(SETTINGS)??'{}')??{};}catch{}
 const chosen=Array.isArray(saved.program)&&!OLD_DEFAULTS.includes(saved.program.join())?saved.program.filter(id=>ALL_CHALLENGES.includes(id)):[];
 const program=chosen.length?chosen:[...DEFAULT_PROGRAM];
 return {
  zh:typeof saved.zh==='boolean'?saved.zh:true,bilingual:saved.bilingual!==false,explain:saved.explain!==false,aloud:saved.aloud!==false,muted:saved.muted===true,
  volume:typeof saved.volume==='number'?Math.max(0,Math.min(1,saved.volume)):.7,
  reduced:typeof saved.reduced==='boolean'?saved.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
  seated:saved.seated===true,name:typeof saved.name==='string'?saved.name.slice(0,24):'',
  ...(validPeople(saved.people)&&saved.people.length?{people:saved.people,birthdayId:typeof saved.birthdayId==='string'?saved.birthdayId:''}:{people:partyGuests(),birthdayId:BIRTHDAY_GUEST}),
  shy:saved.shy!==false,short:saved.short===true,program,
 };
}
/** Guests without a name are counted within their own age group, so two six-year-olds are simply 1 and 2. */
export function personName(p:Person,all:Person[],zh:boolean):string{
 if(p.name.trim())return p.name.trim();
 if(p.id===BIRTHDAY_GUEST)return zh?'小寿星':'Geburts\u00adtagskind';
 const base=p.kind==='adult'?(zh?'大人':'Erwachsene'):zh?`${p.age}岁`:`${p.age} Jahre`;
 const same=all.filter(x=>x.kind===p.kind&&(p.kind==='adult'||x.age===p.age)&&!x.name.trim()&&x.id!==BIRTHDAY_GUEST);
 return same.length>1?`${base} ${zh?'①②③④⑤⑥⑦⑧⑨⑩'[same.indexOf(p)]??same.indexOf(p)+1:same.indexOf(p)+1}`:base;
}
/** One candle per year; the party is planned for a fourth birthday unless the guest list says otherwise. */
export function candleCount(opts:Settings){const age=opts.people.find(p=>p.id===opts.birthdayId)?.age;return typeof age==='number'?age:4;}

import {restoreCake,type CakeItem} from './cake.ts';
import type {Move} from './movements.ts';
export type {Move} from './movements.ts';

/** Every text in the game is a [German, Chinese] pair. */
export type Bi=readonly [de:string,zh:string];

/* ── People ─────────────────────────────────────────────── */
export type Age=2|4|6|'adult';
export interface Person{id:string;name:string;kind:'child'|'adult';age:Age;leader:boolean;color:number;}
function validPerson(p:unknown):p is Person{
 if(!p||typeof p!=='object')return false;
 const v=p as Person;
 return typeof v.id==='string'&&v.id.length>0&&typeof v.name==='string'&&v.name.length<=24&&(v.kind==='child'||v.kind==='adult')&&[2,4,6,'adult'].includes(v.age)&&typeof v.leader==='boolean'&&Number.isInteger(v.color)&&v.color>=0&&v.color<8;
}
export function validPeople(p:unknown):p is Person[]{return Array.isArray(p)&&p.length<=20&&p.every(validPerson)&&new Set(p.map(x=>x.id)).size===p.length;}

/* ── Dances ─────────────────────────────────────────────── */
/** `times`: do it exactly this often; the screen counts along. */
export interface Cue{text:Bi;move:Move;duration:number;icon:string;times?:number;}
const cue=(move:Move,duration:number,icon:string,text:Bi,times?:number):Cue=>({move,duration,icon,text,times});
export interface Dance{id:'leaders'|'partners';title:Bi;beats:Cue[];finish:Move;}
/** One short line per cue, always "like a …": the picture, the figures and the music say the rest. Lengths differ so nobody can guess the stop. */
export const SPELLS:Partial<Record<Move,Cue>>={
 frog:cue('frog',9,'🐸',['Hüpft wie ein Frosch!','像青蛙一样跳！']),giant:cue('giant',8,'🏔️',['Streckt euch wie ein Riese!','像巨人一样伸高！']),wiggle:cue('wiggle',7,'🍮',['Wackelt wie Pudding!','像果冻一样抖！']),robot:cue('robot',10,'🤖',['Geht wie ein Roboter!','像机器人一样走！']),
 noodle:cue('noodle',8,'🍝',['Schlenkert wie Spaghetti!','像面条一样扭！']),balloon:cue('balloon',9,'🎈',['Schwebt wie ein Luftballon!','像气球一样飘！']),elephant:cue('elephant',7,'🐘',['Schwingt den Rüssel!','像大象甩鼻子！']),monkey:cue('monkey',9,'🐒',['Kratzt euch wie ein Affe!','像猴子一样挠痒！']),
 wings:cue('wings',8,'🦋',['Fliegt wie ein Schmetterling!','像蝴蝶一样飞！']),tiptoe:cue('tiptoe',6,'🐭',['Schleicht wie ein Mäuschen!','像小老鼠踮脚走！']),slow:cue('slow',9,'🧑‍🚀',['Ganz langsam, wie im Weltall!','像宇航员慢慢走！']),stomp:cue('stomp',10,'🦖',['Stampft wie ein Dino!','像恐龙一样跺脚！']),
};
export const FREEZE=cue('freeze',4,'❄️',['Stopp! Nicht bewegen!','停！别动！']);
/** Music on: become something. Music off: freeze. Five surprises, never the same twice. */
export function dealSpells(random:()=>number=Math.random):Move[]{
 const pool=Object.keys(SPELLS) as Move[],hand:Move[]=[];
 while(hand.length<10)hand.push(pool.splice(Math.min(pool.length-1,Math.floor(random()*pool.length)),1)[0]!,'freeze');
 return hand;
}
export const dances:Dance[]=[
 {id:'leaders',title:['Der Stopptanz','冰冻舞'],finish:'star',beats:(['wings','frog','wiggle','robot','stomp'] as const).flatMap(m=>[SPELLS[m]!,FREEZE])},
 {id:'partners',title:['Der Zauberspiegel','魔镜舞'],finish:'hug',beats:[
  cue('wings',7,'🦋',['Fliegt mit eurem Freund!','和朋友一起飞！']),cue('sidebend',7,'🌈',['Biegt euch wie ein Regenbogen!','像彩虹一样弯弯腰！']),cue('squat',7,'🐜',['Werdet klein wie eine Ameise!','像蚂蚁一样变小！']),cue('giant',7,'🏔️',['Werdet groß wie ein Berg!','像大山一样变高！']),
  cue('monkey',7,'🐒',['Tauschen! Jetzt wie ein Affe!','交换！学小猴子！']),cue('stomp',9,'🦖',['Stampft fünfmal zusammen!','一起跺脚五次！'],5),cue('highfive',9,'🖐️',['Fünfmal High Five!','和朋友击掌五次！'],5),cue('hug',8,'🤗',['Umarmt euren Freund!','抱抱你的好朋友！'])]},
];

/* ── Session ────────────────────────────────────────────── */
export type Phase='demo'|'dance'|'settle'|'bloom';
export type Activity='sound'|'hunt'|'dance'|'wheel'|'craft'|'snack'|'ride';
export type Challenge=Exclude<Activity,'dance'>|'leaders'|'partners';
export type Screen='home'|'run'|'play'|'finale'|'sound'|'hunt'|'wheel'|'craft'|'snack'|'ride';
export const DEFAULT_PROGRAM:Challenge[]=['sound','leaders','snack','partners','hunt','ride','wheel'];
export const ALL_CHALLENGES:Challenge[]=['sound','leaders','snack','partners','hunt','ride','wheel','craft'];
export const PAUSABLE:readonly Screen[]=['run','play','wheel','hunt','sound','craft','snack','ride'];
/** The unicorn a child has fed: which one, the colour of its mane, what it wears, and what the super fruit did: size from -2 to 2, round, slim or flying. */
export interface Pet{look:number;mane:string;charm:string;size:number;shape:''|'round'|'slim'|'fly';}
export const newPet=(look:number):Pet=>({look,mane:'',charm:'',size:0,shape:''});
export interface Wheel{angle:number;from:number;task:number|null;spinning:boolean;left:number;turn:number;owner:string|null;done:boolean;}
export interface Session{
 screen:Screen;paused:boolean;
 /** Journey: the chosen stops, the finished ones and the stop she is running to (playlist.length = birthday castle). */
 adventure:boolean;playlist:Challenge[];completed:Challenge[];currentChallenge:Challenge|null;runTo:number;
 /** Stars caught while running. They come back as fireworks. */
 sparkles:number;
 participation:Record<string,string[]>;
 activityIndex:number;revealed:boolean;
 order:number[];index:number;phase:Phase;left:number;
 /** The hand of surprises for the freeze dance; empty means the standard order. */
 spells:Move[];
 /** Child id → their own unicorn. */
 herd:Record<string,Pet>;
 wheel:Wheel;crownGems:string[];
 /** What everybody has put on the birthday cake. */
 cake:CakeItem[];
}
export const seconds:Record<Phase,number>={demo:0,dance:60,settle:4,bloom:0};
export const empty=():Session=>({screen:'home',paused:false,adventure:false,playlist:[...DEFAULT_PROGRAM],completed:[],currentChallenge:null,runTo:0,sparkles:0,participation:{},activityIndex:0,revealed:false,order:[0,1],index:0,phase:'demo',left:0,spells:[],herd:{},wheel:{angle:0,from:0,task:null,spinning:false,left:0,turn:0,owner:null,done:false},crownGems:[],cake:[]});

/* ── The journey: run → stop → run → … → birthday castle ── */
export function nextStop(s:Session):number{const i=s.playlist.findIndex(id=>!s.completed.includes(id));return i<0?s.playlist.length:i;}
export const beginRun=(s:Session):Session=>({...s,screen:'run',runTo:nextStop(s),paused:false});
export const startAdventure=(playlist:Challenge[]=DEFAULT_PROGRAM):Session=>beginRun({...empty(),adventure:true,playlist:[...playlist]});
/** A single dance, or a small dance party, outside the story. */
export function start(short=false,single?:number):Session{return {...empty(),screen:'play',order:single===undefined?(short?[0]:[0,1]):[single],spells:dealSpells()};}
export function enterActivity(s:Session,activity:Activity):Session{return {...s,screen:activity==='dance'?'play':activity,paused:false,activityIndex:0,revealed:false,order:[0,1],index:0,phase:'demo',left:0,spells:activity==='dance'?dealSpells():[],wheel:{...empty().wheel}};}
export function completeActivity(s:Session,activity:Activity):Session{
 const id=s.currentChallenge??(activity==='dance'?null:activity);
 const done={...s,completed:id?[...new Set([...s.completed,id])]:s.completed,paused:false};
 return s.adventure?beginRun(done):{...done,screen:'home'};
}
export function skipStop(s:Session):Session{const id=s.playlist[s.runTo];return id?beginRun({...s,completed:[...new Set([...s.completed,id])]}):s;}

/* ── Dance clock ────────────────────────────────────────── */
export function danceCues(s:Session):Cue[]{const d=dances[s.order[s.index]!]!;return d.id==='leaders'&&s.spells.length?s.spells.map(m=>SPELLS[m]??FREEZE):d.beats;}
export const danceDuration=(s:Session):number=>danceCues(s).reduce((n,c)=>n+c.duration,0);
export function cueIndex(s:Session):number{let elapsed=Math.max(0,danceDuration(s)-s.left);const cues=danceCues(s);for(let i=0;i<cues.length;i++){if(elapsed<cues[i]!.duration)return i;elapsed-=cues[i]!.duration;}return cues.length-1;}
export const activeCue=(s:Session):Cue=>danceCues(s)[s.phase==='demo'?0:cueIndex(s)]!;
export function cueRemaining(s:Session):number{return s.left-danceCues(s).slice(cueIndex(s)+1).reduce((n,c)=>n+c.duration,0);}
export function nextStep(s:Session):Session{if(s.phase!=='dance')return s;const left=danceCues(s).slice(cueIndex(s)+1).reduce((n,c)=>n+c.duration,0);return left?{...s,left}:advance(s);}
export function advance(s:Session):Session{
 if(s.screen!=='play')return s;
 if(s.phase==='bloom')return s.index===s.order.length-1?completeActivity(s,'dance'):{...s,index:s.index+1,phase:'demo',left:0};
 const phase=({demo:'dance',dance:'settle',settle:'bloom'} as const)[s.phase];
 return {...s,phase,left:phase==='dance'?danceDuration(s):seconds[phase]};
}

/* ── Saving ─────────────────────────────────────────────── */
export const SAVE='einhorn-party:session:v4';
const icons=(v:unknown):string[]=>Array.isArray(v)?v.filter((x:unknown):x is string=>typeof x==='string'&&/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}]\uFE0F?$/u.test(x)).slice(0,20):[];
const count=(v:unknown,max:number)=>Number.isInteger(v)&&Number(v)>=0&&Number(v)<=max;
const pets=(v:unknown):Record<string,Pet>=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v as Record<string,Pet>).filter(([,p])=>p&&count(p.look,30)&&typeof p.mane==='string'&&/^[a-z]{0,10}$/.test(p.mane)&&(p.charm===''||icons([p.charm]).length===1)).map(([id,p])=>[id,{look:p.look,mane:p.mane,charm:p.charm,size:Number.isInteger(p.size)?Math.max(-2,Math.min(2,p.size)):0,shape:p.shape==='round'||p.shape==='slim'||p.shape==='fly'?p.shape:''}])):{};
export function restore(raw:string|null):Session{
 try{
  const s=JSON.parse(raw??'null');
  if(!s||typeof s!=='object')return empty();
  // Saves from version 0.4 had a map between games; the run has taken its place.
  let screen:Screen=s.screen==='map'||s.screen==='rest'?'run':s.screen==='vote'?'finale':s.screen;
  // The star dance is gone and the cake has moved to the finale; saves that still know them simply go on.
  for(const key of ['completed','playlist'])if(Array.isArray(s[key]))s[key]=s[key].filter((id:string)=>id!=='birthday'&&id!=='cake');
  if(s.screen==='cake'||screen==='play'&&s.currentChallenge==='birthday')screen=s.adventure===true?'run':'home';
  if(!(screen==='home'||screen==='finale'||PAUSABLE.includes(screen)))return empty();
  if(screen!=='play'){s.order=[0,1];s.index=0;}
  if(!Array.isArray(s.order)||!s.order.length||!s.order.every((n:unknown)=>count(n,dances.length-1))||!count(s.index,s.order.length-1)||!(s.phase in seconds)||!Number.isFinite(s.left)||s.left<0||s.left>200)return empty();
  if(!Array.isArray(s.completed)||!s.completed.every((id:Challenge)=>ALL_CHALLENGES.includes(id))||!count(s.activityIndex,20))return empty();
  const w=s.wheel;
  if(!w||!Number.isFinite(w.angle)||!Number.isFinite(w.from)||!count(w.turn,999)||(w.task!==null&&!count(w.task,11)))return empty();
  const playlist:Challenge[]=Array.isArray(s.playlist)&&s.playlist.length>0&&s.playlist.every((id:Challenge)=>ALL_CHALLENGES.includes(id))?[...new Set<Challenge>(s.playlist)]:[...DEFAULT_PROGRAM];
  const base:Session={
   screen,playlist,adventure:s.adventure===true||screen==='run',completed:[...new Set<Challenge>(s.completed)],paused:PAUSABLE.includes(screen)&&screen!=='run',
   currentChallenge:ALL_CHALLENGES.includes(s.currentChallenge)?s.currentChallenge:null,runTo:0,
   sparkles:count(s.sparkles,9999)?s.sparkles:0,
   participation:s.participation&&typeof s.participation==='object'&&!Array.isArray(s.participation)?Object.fromEntries(Object.entries(s.participation).filter((e):e is [string,string[]]=>Array.isArray(e[1])&&e[1].every(id=>typeof id==='string'))):{},
   activityIndex:s.activityIndex,revealed:s.revealed===true,order:s.order,index:s.index,phase:s.phase,left:s.left,spells:Array.isArray(s.spells)&&s.spells.length<=12&&s.spells.every((m:Move)=>m==='freeze'||Object.hasOwn(SPELLS,m))?s.spells:[],
   herd:pets(s.herd),
   wheel:{angle:w.angle,from:w.from,task:w.task,spinning:false,left:0,turn:w.turn,owner:typeof w.owner==='string'?w.owner:null,done:w.done===true},
   crownGems:icons(s.crownGems),cake:restoreCake(s.cake),
  };
  return {...base,runTo:nextStop(base)};
 }catch{return empty();}
}

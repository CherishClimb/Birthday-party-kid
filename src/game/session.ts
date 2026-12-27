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
export type Formation='spotlight'|'pairs'|'line'|'circle';
export interface Cue{text:Bi;move:Move;duration:number;icon?:string;formation?:Formation;}
const cue=(move:Move,duration:number,text:Bi,icon?:string,formation?:Formation):Cue=>({move,text,duration,icon,formation});
export interface Dance{id:'leaders'|'partners'|'birthday';title:Bi;move:Bi;roles:Roles;beats:Cue[];finish:Move;}
/** What each age does in the same game: little ones with a grown-up, four-year-olds as the star, big ones with a real challenge. */
export interface Roles{small:Bi;star:Bi;big:Bi;}

/** The wizard's spells. A fresh hand is dealt for every party, so nobody knows what comes next. */
export const SPELLS:Partial<Record<Move,Cue>>={
 frog:cue('frog',8,['Plopp! Ihr seid alle Frösche!','噗！大家变成小青蛙！'],'🐸'),
 giant:cue('giant',7,['Ihr wachst … zu Riesen!','长呀长……变成大巨人！'],'🏔️'),
 wiggle:cue('wiggle',7,['Oh nein, ihr seid Wackelpudding!','糟糕，大家变成果冻啦！'],'🍮'),
 robot:cue('robot',7,['Piep, piep! Roboter an!','嘀嘀嘀，机器人启动！'],'🤖'),
 noodle:cue('noodle',7,['Eure Arme sind gekochte Spaghetti!','胳膊变成软软的面条！'],'🍝'),
 balloon:cue('balloon',8,['Pfff … ihr seid Luftballons!','呼——变成大气球！'],'🎈'),
 elephant:cue('elephant',7,['Töröö! Schwingt den Rüssel!','变成大象，甩甩长鼻子！'],'🐘'),
 monkey:cue('monkey',7,['Uh-uh-ah-ah! Affenbande!','变成小猴子，挠挠痒！'],'🐒'),
 wings:cue('wings',7,['Flattert los, Schmetterlinge!','变成蝴蝶，飞起来！'],'🦋'),
 tiptoe:cue('tiptoe',7,['Psst, Mäuschen auf Zehenspitzen!','嘘，变成小老鼠，踮脚走！'],'🐭'),
 slow:cue('slow',8,['Schwerelos im Weltall … gaaanz langsam!','在太空里，慢——慢——地飘！'],'🧑‍🚀'),
 stomp:cue('stomp',7,['Stampf, stampf! Dino-Alarm!','恐龙来啦，咚咚咚！'],'🦖'),
};
const FREEZE=cue('freeze',4,['STOPP! Keiner bewegt sich!','停！谁都不许动！'],'🧊');
export function dealSpells(random:()=>number=Math.random):Move[]{
 const pool=Object.keys(SPELLS) as Move[],hand:Move[]=[];
 while(hand.length<6)hand.push(pool.splice(Math.min(pool.length-1,Math.floor(random()*pool.length)),1)[0]!);
 return [...hand.slice(0,2),'freeze',...hand.slice(2,5),'freeze',hand[5]!];
}
export const dances:Dance[]=[
 {id:'leaders',title:['Der Verwandlungstanz','魔法变身舞'],move:['Das Horn blitzt … und ihr werdet verzaubert!','独角一闪，大家就变身！'],
  roles:{small:['Auf Mamas Arm mithüpfen','妈妈抱着，一起蹦一蹦'],star:['Zu zweit verwandeln, so verrückt ihr wollt','两个好朋友一起变，越怪越好'],big:['Ihr seid die Zauberer und wechselt euch ab','你们是魔法师，轮流施魔法']},finish:'star',
  beats:[SPELLS.frog!,SPELLS.wiggle!,FREEZE,SPELLS.wings!,SPELLS.robot!,SPELLS.tiptoe!,FREEZE,SPELLS.stomp!]},
 {id:'partners',title:['Der Zauberspiegel','魔镜搭档舞'],move:['Sucht euch einen Partner. Im Zauberspiegel macht ihr alles gleich!','找一个搭档，变成彼此的镜子！'],
  roles:{small:['Mama ist dein Spiegel','妈妈是你的镜子'],star:['Ihr beiden seid ein Paar','两个好朋友，互相当镜子'],big:['Trickst euer Spiegelbild aus','想办法骗过你的镜子']},finish:'heart',
  beats:[cue('highfive',6,['Hallo, Spiegelbild! High Five!','镜子你好！隔空击个掌！'],'🖐️','pairs'),cue('monkey',6,['Schneidet euch lustige Grimassen!','对着镜子做鬼脸！'],'🤪','pairs'),cue('tiny',6,['Schrumpft zusammen … noch kleiner … noch kleiner …','一起变小……再小……再小……'],'🐜','pairs'),cue('giant',6,['BUMM! Zusammen riesengroß!','砰！一起变得超级大！'],'💥','pairs'),FREEZE,cue('arch',9,['Die Großen bauen ein Tor, die Kleinen schlüpfen durch!','大人搭彩虹门，小朋友钻过去！'],'🌈','line'),cue('hug',6,['Drück dich selbst oder wen du magst!','抱抱自己，或抱抱愿意的人！'],'🤗','pairs')]},
 {id:'birthday',title:['Der Sternentanz','叫醒星星的生日舞'],move:['Der Mond schläft noch. Weckt die Sterne für das Geburtstagskind!','月亮还在睡觉，我们去叫醒星星，送给小寿星！'],
  roles:{small:['Auf Mamas Arm Sterne pflücken','妈妈抱着，伸手摘星星'],star:['Pflückt zusammen den hellsten Stern','两个人一起摘最亮的那一颗'],big:['Ihr führt den Sternenzug an','你们在最前面，带着星星队伍走']},finish:'heart',
  beats:[cue('march',7,['Alle in den Sternenzug! Tuff, tuff!','排成星星小火车，呜呜出发！'],'🚂','line'),cue('tiptoe',6,['Psst … der Mond schläft. Auf Zehenspitzen!','嘘……月亮在睡觉，踮脚走！'],'🌙','line'),{...FREEZE,text:['Er blinzelt! Nicht bewegen!','它睁开一只眼！别动！'],icon:'👀'},cue('jump',6,['Er ist wach! Hüpft vor Freude!','月亮醒啦！一起跳跳跳！'],'🌝','circle'),cue('wings',6,['Fliegt hinauf zu den Sternen!','张开翅膀，飞到星星那里！'],'🪽','circle'),cue('reach',6,['Pflückt euch einen Stern!','伸长手，摘一颗星星！'],'⭐','circle'),cue('turn',6,['Dreht euch, bis er funkelt!','转一圈，让它闪闪发光！'],'✨','circle'),cue('heart',7,['Schickt ihn dem Geburtstagskind!','变成一颗爱心，送给小寿星！'],'💖','circle')]},
];

/* ── Session ────────────────────────────────────────────── */
export type Phase='demo'|'dance'|'settle'|'bloom';
export type Activity='sound'|'hunt'|'dance'|'wheel'|'cake'|'craft'|'snack'|'ride';
export type Challenge=Exclude<Activity,'dance'>|'leaders'|'partners'|'birthday';
export type Screen='home'|'run'|'play'|'finale'|'sound'|'hunt'|'wheel'|'cake'|'craft'|'snack'|'ride';
export const DEFAULT_PROGRAM:Challenge[]=['sound','hunt','craft','leaders','snack','ride','partners','birthday'];
export const ALL_CHALLENGES:Challenge[]=['sound','hunt','craft','leaders','snack','ride','wheel','cake','partners','birthday'];
export const PAUSABLE:readonly Screen[]=['run','play','wheel','hunt','sound','cake','craft','snack','ride'];
export interface Wheel{angle:number;from:number;task:number|null;spinning:boolean;left:number;turn:number;age:Age;owner:string|null;done:boolean;}
export interface Session{
 screen:Screen;paused:boolean;
 /** Journey: the chosen stops, the finished ones and the stop she is running to (playlist.length = birthday castle). */
 adventure:boolean;playlist:Challenge[];completed:Challenge[];currentChallenge:Challenge|null;runTo:number;
 /** Stars caught while running. They come back as fireworks. */
 sparkles:number;
 participation:Record<string,string[]>;
 activityIndex:number;revealed:boolean;
 order:number[];index:number;phase:Phase;left:number;
 /** The hand of spells for the transformation dance; empty means the standard order. */
 spells:Move[];
 wheel:Wheel;crownGems:string[];cakeDecorations:string[];
}
export const seconds:Record<Phase,number>={demo:0,dance:32,settle:4,bloom:0};
export const empty=():Session=>({screen:'home',paused:false,adventure:false,playlist:[...DEFAULT_PROGRAM],completed:[],currentChallenge:null,runTo:0,sparkles:0,participation:{},activityIndex:0,revealed:false,order:[0,1,2],index:0,phase:'demo',left:0,spells:[],wheel:{angle:0,from:0,task:null,spinning:false,left:0,turn:0,age:4,owner:null,done:false},crownGems:[],cakeDecorations:[]});

/* ── The journey: run → stop → run → … → birthday castle ── */
export function nextStop(s:Session):number{const i=s.playlist.findIndex(id=>!s.completed.includes(id));return i<0?s.playlist.length:i;}
export const beginRun=(s:Session):Session=>({...s,screen:'run',runTo:nextStop(s),paused:false});
export const startAdventure=(playlist:Challenge[]=DEFAULT_PROGRAM):Session=>beginRun({...empty(),adventure:true,playlist:[...playlist]});
/** A single dance, or a small dance party, outside the story. */
export function start(short=false,single?:number):Session{return {...empty(),screen:'play',order:single===undefined?(short?[0,2]:[0,1,2]):[single],spells:dealSpells()};}
export function enterActivity(s:Session,activity:Activity):Session{return {...s,screen:activity==='dance'?'play':activity,paused:false,activityIndex:0,revealed:false,order:[0,1,2],index:0,phase:'demo',left:0,spells:activity==='dance'?dealSpells():[],wheel:{...empty().wheel}};}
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
export function restore(raw:string|null):Session{
 try{
  const s=JSON.parse(raw??'null');
  if(!s||typeof s!=='object')return empty();
  // Saves from version 0.4 had a map between games; the run has taken its place.
  const screen:Screen=s.screen==='map'||s.screen==='rest'?'run':s.screen==='vote'?'finale':s.screen;
  if(!(screen==='home'||screen==='finale'||PAUSABLE.includes(screen)))return empty();
  if(!Array.isArray(s.order)||!s.order.length||!s.order.every((n:unknown)=>count(n,dances.length-1))||!count(s.index,s.order.length-1)||!(s.phase in seconds)||!Number.isFinite(s.left)||s.left<0||s.left>120)return empty();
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
   wheel:{angle:w.angle,from:w.from,task:w.task,spinning:false,left:0,turn:w.turn,age:[2,4,6,'adult'].includes(w.age)?w.age:4,owner:typeof w.owner==='string'?w.owner:null,done:w.done===true},
   crownGems:icons(s.crownGems),cakeDecorations:icons(s.cakeDecorations),
  };
  return {...base,runTo:nextStop(base)};
 }catch{return empty();}
}

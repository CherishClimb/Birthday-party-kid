import type {Bi,Move,Session} from './session.ts';

/** Listen, then tap the right picture. The first sound is easy so everyone gets the idea; then the stump plays tricks. */
export interface SoundQuestion{file:string;trick:{rate:number;reverse:boolean};icon:string;decoys:readonly [string,string,string];answerText:Bi;}
export const soundQuestions:SoundQuestion[]=[
 {file:'s05',trick:{rate:.72,reverse:false},icon:'🐈',decoys:['🐘','🦆','🐸'],answerText:['Katze','小猫']},
 {file:'s14',trick:{rate:1.7,reverse:false},icon:'🛌',decoys:['🐻','🚜','🐝'],answerText:['Schnarchen','打呼噜']},
 {file:'s09',trick:{rate:.8,reverse:true},icon:'🔔',decoys:['⏰','📞','🎹'],answerText:['Türklingel','门铃']},
 {file:'s27',trick:{rate:.45,reverse:true},icon:'👏',decoys:['🌧️','🥁','🔥'],answerText:['Klatschen','鼓掌']},
 {file:'s02',trick:{rate:.7,reverse:true},icon:'🎁',decoys:['🥚','👣','🍪'],answerText:['Geschenk','拆礼物']},
];

export interface RainbowTreasure{name:Bi;color:string;animal:string;}
export const treasures:RainbowTreasure[]=[
 {name:['Rot','红色'],color:'#d95f72',animal:'🦀'},{name:['Orange','橙色'],color:'#eb9a5c',animal:'🐅'},{name:['Gelb','黄色'],color:'#f2c95c',animal:'🦆'},{name:['Grün','绿色'],color:'#86bb86',animal:'🐸'},
 {name:['Blau','蓝色'],color:'#78aeda',animal:'🐳'},{name:['Dunkelblau','深蓝色'],color:'#7377bd',animal:'🦉'},{name:['Lila','紫色'],color:'#a97bc4',animal:'🦋'},
];
/** Things of any colour, to show that the search is for the colour and not for one object. */
export const EXAMPLES=['🧦','🧸','🎈'] as const;

/** The story flight: seven little scenes. `pose` moves the unicorn and picks the music, `move` is what the children do. */
export type Pose='gallop'|'up'|'dodge'|'drift'|'sneak'|'still'|'party';
export interface Scene{pose:Pose;move:Move;icon:string;text:Bi;seconds:number;}
export interface Destination{id:'space'|'sea'|'dino';icon:string;name:Bi;scenes:Scene[];}
const scene=(pose:Pose,move:Move,icon:string,de:string,zh:string,seconds=6):Scene=>({pose,move,icon,text:[de,zh],seconds});
export const destinations:Destination[]=[
 {id:'space',icon:'🪐',name:['Weltall','太空'],scenes:[scene('gallop','march','🌍','Galopp!','跑起来！'),scene('up','jump','🚀','3, 2, 1, START!','三，二，一，发射！'),scene('dodge','sidebend','☄️','Ausweichen!','躲开流星！'),scene('drift','slow','🧑‍🚀','Schweben …','慢慢飘……'),scene('up','reach','⭐','Sterne pflücken!','摘星星！'),scene('sneak','tiptoe','🛸','Psst …','嘘……'),scene('party','wiggle','🐇','Party!','一起跳舞！',9)]},
 {id:'sea',icon:'🐠',name:['Meer','海底'],scenes:[scene('gallop','march','🏖️','Galopp!','跑起来！'),scene('up','jump','🐬','PLATSCH!','跳进海里！'),scene('dodge','wiggle','🐠','Schwimmen!','游呀游！'),scene('up','noodle','🐙','Acht Arme!','八只手挥一挥！'),scene('drift','hug','🦪','Eine Perle …','轻轻抱珍珠……'),scene('still','freeze','🦈','STOPP!','别动！'),scene('party','heart','🥰','Party!','一起跳舞！',9)]},
 {id:'dino',icon:'🦕',name:['Dinoland','恐龙岛'],scenes:[scene('gallop','march','🌴','Galopp!','跑起来！'),scene('up','jump','🌋','Springen!','跳过火山！'),scene('drift','giant','🦕','Ganz lang!','伸长脖子！'),scene('dodge','stomp','🦖','Stampf!','咚！咚！'),scene('drift','hug','🥚','Ganz sanft …','轻轻抱着……'),scene('sneak','tiptoe','🪺','Psst …','嘘……'),scene('party','wiggle','🐣','Party!','一起跳舞！',9)]},
];

/** Every berry paints the mane in its own colour. */
export const berries:readonly {icon:string;mane:string;name:Bi}[]=[
 {icon:'🍓',mane:'rose',name:['Erdbeere','草莓']},{icon:'🌼',mane:'gold',name:['Gänseblümchen','小雏菊']},{icon:'🫐',mane:'violet',name:['Brombeere','黑莓']},{icon:'🌰',mane:'amber',name:['Haselnuss','榛子']},{icon:'🌸',mane:'rainbow',name:['Zauberblüte','魔法花']},
];
export const CHARMS=['👑','🌼','🎀','🦋'] as const;
export const toppings:readonly {icon:string;name:Bi;text:Bi}[]=[
 {icon:'🍓',name:['Erdbeere','草莓'],text:['Fangt sie!','接住草莓！']},{icon:'🫐',name:['Brombeere','黑莓'],text:['Dreht euch!','转一转！']},{icon:'🌼',name:['Gänseblümchen','小雏菊'],text:['Wachst!','长高高！']},
 {icon:'⭐',name:['Stern','星星'],text:['Funkeln!','闪一闪！']},{icon:'🌸',name:['Blüte','花瓣'],text:['Tanzen!','跳个舞！']},{icon:'🦋',name:['Schmetterling','蝴蝶'],text:['Fliegen!','飞一飞！']},
];
export function spinWheel(s:Session,random=Math.random()):Session {
 if(s.wheel.spinning)return s;
 const task=Math.min(11,Math.floor(Math.max(0,Math.min(.999999,random))*12));
 const landing=(360-(task*30+15))%360;const mod=((s.wheel.angle%360)+360)%360;
 const angle=s.wheel.angle+360+((landing-mod+360)%360);
 return {...s,paused:false,wheel:{...s.wheel,angle,from:s.wheel.angle,task,spinning:true,left:8,done:false,turn:s.wheel.turn+1}};
}

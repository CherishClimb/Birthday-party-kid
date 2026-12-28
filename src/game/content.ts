import type {Bi,Move,Pet,Session} from './session.ts';

/** Every animal on the cards has its own voice (`public/sounds/<name>.mp3`), clear and undisguised. */
export const VOICES={
 cow:{icon:'🐄',name:['Kuh','小牛']},horse:{icon:'🐎',name:['Pferd','小马']},duck:{icon:'🦆',name:['Ente','鸭子']},goose:{icon:'🪿',name:['Gans','大鹅']},rooster:{icon:'🐓',name:['Hahn','公鸡']},
 frog:{icon:'🐸',name:['Frosch','青蛙']},dog:{icon:'🐕',name:['Hund','小狗']},cat:{icon:'🐈',name:['Katze','小猫']},pig:{icon:'🐖',name:['Schwein','小猪']},snore:{icon:'😴',name:['Schnarcher','打呼噜']},
} as const satisfies Record<string,{icon:string;name:Bi}>;
export type Voice=keyof typeof VOICES;
/** Who is calling? The sounds are easy to hear; the fun is in animals that are easy to mix up. Afterwards everybody calls and moves like that animal. */
export interface SoundQuestion{voice:Voice;decoys:readonly [Voice,Voice,Voice];cheer:Bi;move:Move;}
export const soundQuestions:SoundQuestion[]=[
 {voice:'cow',decoys:['horse','rooster','frog'],cheer:['Stampft wie eine Kuh: Muh!','像小牛一样跺脚：哞！'],move:'stomp'},
 {voice:'duck',decoys:['goose','frog','cat'],cheer:['Flattert wie eine Ente: Quak quak!','像鸭子一样拍翅膀：嘎嘎！'],move:'wings'},
 {voice:'horse',decoys:['cow','pig','dog'],cheer:['Galoppiert wie ein Pferd: Wieher!','像小马一样跑：咴咴！'],move:'march'},
 {voice:'goose',decoys:['duck','rooster','cat'],cheer:['Streckt euch wie eine Gans: Honk!','像大鹅一样伸长脖子：昂昂！'],move:'reach'},
 {voice:'pig',decoys:['snore','frog','dog'],cheer:['Wackelt wie ein Schwein: Grunz!','像小猪一样扭屁股：哼哼！'],move:'wiggle'},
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
export interface Scene{pose:Pose;move:Move;icon:string;text:Bi;seconds:number;times?:number;}
export interface Destination{id:'space'|'sea'|'dino';icon:string;name:Bi;scenes:Scene[];}
const scene=(pose:Pose,move:Move,icon:string,de:string,zh:string,seconds=7,times?:number):Scene=>({pose,move,icon,text:[de,zh],seconds,times});
export const destinations:Destination[]=[
 {id:'space',icon:'🪐',name:['Weltall','太空'],scenes:[
  scene('gallop','march','🌍','Galoppiert wie ein Pferd!','像小马一样跑！'),
  scene('up','jump','🚀','Springt dreimal wie eine Rakete!','像火箭一样跳三次！',9,3),
  scene('dodge','sidebend','☄️','Weicht den Kometen aus!','左右弯腰躲流星！'),
  scene('drift','slow','🧑‍🚀','Schwebt wie ein Astronaut!','像宇航员一样飘！'),
  scene('up','reach','⭐','Pflückt fünf Sterne!','伸手摘五颗星星！',9,5),
  scene('sneak','tiptoe','🛸','Psst! Auf Zehenspitzen!','嘘！踮起脚走！'),
  scene('party','wiggle','🐇','Tanzt mit dem Mondhasen!','和月兔一起跳舞！',9),
 ]},
 {id:'sea',icon:'🐠',name:['Meer','海底'],scenes:[
  scene('gallop','march','🏖️','Galoppiert ans Meer!','像小马跑向大海！'),
  scene('up','jump','🐬','Springt dreimal wie ein Delfin!','像海豚一样跳三次！',9,3),
  scene('dodge','wiggle','🐠','Schwimmt wie ein Fisch!','像小鱼一样游！'),
  scene('up','noodle','🐙','Winkt wie ein Krake!','像章鱼一样挥手！'),
  scene('drift','hug','🦪','Haltet die Perle ganz sanft!','轻轻抱住大珍珠！'),
  scene('still','freeze','🦈','Ein Hai! Nicht bewegen!','鲨鱼来了！别动！'),
  scene('party','heart','🥰','Tanzt mit einem Freund!','拉着朋友一起跳！',9),
 ]},
 {id:'dino',icon:'🦕',name:['Dinoland','恐龙岛'],scenes:[
  scene('gallop','march','🌴','Galoppiert durch den Dschungel!','像小马跑过丛林！'),
  scene('up','jump','🌋','Springt dreimal über den Vulkan!','跳过火山，跳三次！',9,3),
  scene('drift','giant','🦕','Streckt euch wie ein Langhals!','像长颈龙伸脖子！'),
  scene('dodge','stomp','🦖','Stampft fünfmal wie ein T-Rex!','像霸王龙跺五次脚！',9,5),
  scene('drift','hug','🥚','Haltet das Ei ganz sanft!','轻轻抱着恐龙蛋！'),
  scene('sneak','tiptoe','🪺','Psst! Das Baby schläft!','嘘！龙宝宝在睡觉！'),
  scene('party','wiggle','🐣','Tanzt mit dem Dinobaby!','和龙宝宝一起跳！',9),
 ]},
];

/** Super fruit: each one colours mane and tail and does something to the unicorn. */
export interface Fruit{icon:string;mane:string;name:Bi;text:Bi;does:'grow'|'shrink'|'round'|'slim'|'spin'|'fly';}
export const treats:readonly Fruit[]=[
 {icon:'🍪',mane:'amber',does:'round',name:['Kugel-Keks','圆滚滚饼干'],text:['Kugelrund!','圆滚滚！']},{icon:'🫐',mane:'violet',does:'shrink',name:['Zwergen-Beere','变小浆果'],text:['Klein!','变小！']},
 {icon:'🍒',mane:'rainbow',does:'spin',name:['Wirbel-Kirsche','转圈圈樱桃'],text:['Purzelbaum!','翻跟头！']},{icon:'🍌',mane:'gold',does:'fly',name:['Flug-Banane','飞飞香蕉'],text:['Fliegen!','飞起来！']},
 {icon:'🧁',mane:'rose',does:'grow',name:['Riesen-Muffin','变大松饼'],text:['Groß!','变大！']},
];
/** Too many biscuits? Grass makes a round unicorn normal again and a normal one slim; the mane keeps its colour. */
export const GRASS:Fruit={icon:'grass',mane:'',does:'slim',name:['Frisches Gras','青草'],text:['Federleicht!','轻飘飘！']};
export function taste(pet:Pet,f:Fruit):Pet{
 return {...pet,mane:f.mane||pet.mane,size:Math.max(-2,Math.min(2,pet.size+(f.does==='grow'?1:f.does==='shrink'?-1:0))),shape:f.does==='round'?'round':f.does==='slim'?(pet.shape==='round'?'':'slim'):f.does==='fly'?'fly':f.does==='spin'?'':pet.shape};
}
export const CHARMS=['👑','🌼','🎀','🦋'] as const;
export function spinWheel(s:Session,random=Math.random()):Session {
 if(s.wheel.spinning)return s;
 const task=Math.min(11,Math.floor(Math.max(0,Math.min(.999999,random))*12));
 const landing=(360-(task*30+15))%360;const mod=((s.wheel.angle%360)+360)%360;
 const angle=s.wheel.angle+360+((landing-mod+360)%360);
 return {...s,paused:false,wheel:{...s.wheel,angle,from:s.wheel.angle,task,spinning:true,left:8,done:false,turn:s.wheel.turn+1}};
}

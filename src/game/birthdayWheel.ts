import type {Bi,Move} from './session.ts';
/** What the wheel can bring: everything is about the birthday child, unicorns and turning four.
 *  `self` is said when the birthday child has turned the wheel; `show` is what the screen demonstrates. */
export interface WheelTask{icon:string;text:Bi;self?:Bi;show:'figures'|'pairs'|'duet'|'crown'|'gallop'|'gift';move?:Move;times?:number;/** Room for real singing. */quiet?:boolean;}
const gift:WheelTask={icon:'🎁',text:['Ein Geschenk für dich!','送你一份小礼物！'],show:'gift'};
export const wheelTasks:readonly WheelTask[]=[
 {icon:'🤗',text:['Umarme das Geburtstagskind!','抱抱小寿星！'],self:['Alle umarmen dich!','大家都来抱抱你！'],show:'pairs',move:'hug'},
 {icon:'🦄',text:['Tanzt zu zweit wie Einhörner!','跳一支独角兽双人舞！'],show:'duet'},
 gift,
 {icon:'🖐️',text:['Viermal High Five mit dem Geburtstagskind!','和小寿星击掌四次！'],self:['Gib vier Freunden High Five!','和四个朋友击掌！'],show:'pairs',move:'highfive',times:4},
 {icon:'🎶',text:['Singt für das Geburtstagskind!','为小寿星唱首歌！'],self:['Wir singen dein Lieblingslied!','大家唱你最爱的歌！'],show:'figures',move:'wiggle',quiet:true},
 {icon:'👑',text:['Verbeugt euch vor dem Geburtstagskind!','向小寿星行个礼！'],self:['Alle verbeugen sich vor dir!','大家向你行个礼！'],show:'crown'},
 {icon:'😘',text:['Ein Luftkuss fürs Geburtstagskind!','送小寿星一个飞吻！'],self:['Wirf allen einen Luftkuss zu!','送大家一个飞吻！'],show:'figures',move:'blow'},
 {icon:'⭐',text:['Springt viermal zu den Sternen!','跳四下，摘星星！'],show:'figures',move:'jump',times:4},
 gift,
 {icon:'🎠',text:['Galoppiert einmal im Kreis!','像独角兽一样跑一圈！'],show:'gallop'},
 {icon:'💖',text:['Ein Wunsch fürs Geburtstagskind!','送小寿星一句祝福！'],self:['Wünsch dir etwas, ganz leise!','悄悄许一个愿望！'],show:'figures',move:'heart',quiet:true},
 {icon:'📸',text:['Ein Foto mit dem Geburtstagskind!','和小寿星拍张合影！'],self:['Alle zu dir: ein Foto!','大家来和你合影！'],show:'figures',move:'star'},
];
/** The next surprise: nothing comes twice until everything has been there. Returns its place on the wheel. */
export function drawTask(used:readonly number[],random=Math.random()):number{
 const left=wheelTasks.map((_,i)=>i).filter(i=>!used.includes(i)),from=left.length?left:wheelTasks.map((_,i)=>i);
 return from[Math.min(from.length-1,Math.floor(random*from.length))]!;
}

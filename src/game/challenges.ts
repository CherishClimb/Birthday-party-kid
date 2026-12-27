import {enterActivity,type Session,type Challenge,type Activity,type Bi} from './session.ts';
export interface ChallengeInfo{id:Challenge;activity:Activity;name:Bi;story:Bi;icon:string;danceIndex?:number;}
export const challengeList:ChallengeInfo[]=[
 {id:'sound',activity:'sound',icon:'🍄',name:['Das Geheimnis im Baumstumpf','树洞的秘密'],story:['Ein verzaubertes Geräusch, ein Rätsel, drei Schatten. Wer löst es zuerst?','一个魔法怪声，一条谜语，三个影子。谁先猜出来？']},
 {id:'hunt',activity:'hunt',icon:'🌈',name:['Die Regenbogentiere','彩虹小动物'],story:['Findet eine Farbe, und ein Tier schlüpft heraus.','找到一种颜色，就跳出一只小动物！']},
 {id:'craft',activity:'craft',icon:'👑',name:['Die Kronenwerkstatt','魔法皇冠工坊'],story:['Bastelt eine Krone mit eurer eigenen Zauberkraft.','亲手做一顶有魔法的皇冠。']},
 {id:'leaders',activity:'dance',danceIndex:0,icon:'🪄',name:['Der Verwandlungstanz','魔法变身舞'],story:['Frosch, Roboter, Pudding: Was werdet ihr als Nächstes?','青蛙、机器人、果冻……下一个变什么？']},
 {id:'snack',activity:'snack',icon:'🍓',name:['Die Beerenwiese','魔法浆果草地'],story:['Jede Beere verzaubert die ganze Wiese. Und dann esst ihr!','每颗浆果都会施魔法。然后，大家一起吃！']},
 {id:'ride',activity:'ride',icon:'🚀',name:['Der Zauberflug','独角兽魔法飞行'],story:['Weltall, Meer oder Dinoland? Ihr entscheidet!','太空、海底、恐龙岛，你想去哪里？']},
 {id:'wheel',activity:'wheel',icon:'🎠',name:['Das große Zauberrad','魔法大转盘'],story:['Dreht und lasst euch überraschen.','转一转，看看有什么惊喜。']},
 {id:'cake',activity:'cake',icon:'🎂',name:['Der Zauberkuchen','会下雨的魔法蛋糕'],story:['Lasst Erdbeeren und Sterne vom Himmel regnen.','让草莓和星星从天上掉下来！']},
 {id:'partners',activity:'dance',danceIndex:1,icon:'🪞',name:['Der Zauberspiegel','魔镜搭档舞'],story:['Dein Partner ist dein Spiegel. Klein, riesig, verrückt!','搭档就是你的镜子：变小、变大、做鬼脸！']},
 {id:'birthday',activity:'dance',danceIndex:2,icon:'🌙',name:['Der Sternentanz','叫醒星星的生日舞'],story:['Weckt den Mond und pflückt Sterne für das Geburtstagskind.','叫醒月亮，为小寿星摘星星。']},
];
export const challengeInfo=(id:Challenge):ChallengeInfo=>{
 const info=challengeList.find(x=>x.id===id);
 if(!info)throw new RangeError(`Unknown birthday challenge: ${id}`);
 return info;
};
export function openChallenge(s:Session,id:Challenge):Session{
 const info=challengeInfo(id);const next=enterActivity(s,info.activity);
 return {...next,currentChallenge:id,...(info.danceIndex!==undefined?{order:[info.danceIndex]}:{})};
}
/** She has arrived: open the game that lives here, or the birthday castle at the end of the road. */
export function arrive(s:Session):Session{
 const id=s.playlist[s.runTo];
 return id?openChallenge(s,id):{...s,screen:'finale',currentChallenge:null,paused:false};
}

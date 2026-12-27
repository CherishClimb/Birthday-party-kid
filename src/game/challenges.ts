import {enterActivity,type Session,type Challenge,type Activity,type Bi} from './session.ts';
export interface ChallengeInfo{id:Challenge;activity:Activity;name:Bi;story:Bi;icon:string;danceIndex?:number;}
export const challengeList:ChallengeInfo[]=[
 {id:'sound',activity:'sound',icon:'🍄',name:['Was hör ich da?','听听是什么'],story:['Hören, dann antippen.','听一听，点一点。']},
 {id:'leaders',activity:'dance',danceIndex:0,icon:'❄️',name:['Der Stopptanz','冰冻舞'],story:['Musik an: tanzen! Musik aus: stopp!','音乐响就跳，音乐停就不动！']},
 {id:'snack',activity:'snack',icon:'🍓',name:['Mein Einhorn','喂喂我的独角兽'],story:['Jedes Kind füttert sein eigenes Einhorn.','每个孩子喂一只自己的独角兽。']},
 {id:'partners',activity:'dance',danceIndex:1,icon:'🪞',name:['Der Zauberspiegel','魔镜舞'],story:['Einer macht vor, der andere nach.','一个人做，另一个人学。']},
 {id:'hunt',activity:'hunt',icon:'🌈',name:['Die Farbensuche','彩虹找颜色'],story:['Findet die Farbe im Zimmer.','在房间里找到这个颜色。']},
 {id:'ride',activity:'ride',icon:'🚀',name:['Der Zauberflug','飞行故事舞'],story:['Eine Geschichte zum Mittanzen.','跟着故事一起跳。']},
 {id:'craft',activity:'craft',icon:'👑',name:['Die Kronenwerkstatt','皇冠工坊'],story:['Bastelt eure Papierkrone.','一起做纸皇冠。']},
 {id:'wheel',activity:'wheel',icon:'🎠',name:['Das Zauberrad','魔法大转盘'],story:['Drehen und überraschen lassen.','转一转，有惊喜。']},
 {id:'cake',activity:'cake',icon:'🎂',name:['Der Zauberkuchen','魔法蛋糕'],story:['Erdbeeren und Sterne regnen lassen.','让草莓和星星掉下来。']},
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

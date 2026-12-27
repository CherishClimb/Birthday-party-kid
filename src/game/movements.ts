export type Bi=readonly [string,string];
export const moveNames={
 jump:['Beidbeinig hüpfen','双脚跳'],hop:['Auf einem Bein hüpfen','单脚跳'],frog:['Froschsprung','青蛙跳'],squat:['Klein machen und aufstehen','蹲下站起来'],march:['Knie hoch marschieren','高抬腿踏步'],tiptoe:['Auf Zehenspitzen','踮脚走'],kick:['Ein kleiner Kick','踢踢腿'],kneetap:['Hand zum anderen Knie','手拍对侧膝盖'],stomp:['Riesenstapfen','巨人跺跺脚'],heart:['Ein Herz über dem Kopf','胳膊比大爱心'],highfive:['High Five','亲子击掌'],hug:['Sich selbst umarmen','抱抱自己'],arch:['Ein Regenbogentor','亲子拱门'],turn:['Eine halbe Drehung','转半圈摆姿势'],sidebend:['Seitlich biegen','侧弯弯腰'],reach:['Sterne pflücken','伸手摘星星'],crawl:['Auf allen vieren krabbeln','地上爬一爬'],roll:['Auf der Matte hin und her rollen','软垫上滚一滚'],starfish:['Ein Seestern auf der Matte','躺成一颗海星'],kneel:['Knien und wieder aufstehen','跪下再站起来'],balloon:['Wie ein Ballon aufblasen','气球充气变大'],elephant:['Ein Elefantenrüssel','大象甩鼻子'],monkey:['Ein lustiger Affe','猴子挠挠痒'],robot:['Eckiger Roboter','拐弯机器人'],clap:['Zweimal klatschen','拍两下手'],freeze:['Quatschstatue','搞怪定格'],lead:['Dein eigener Tanzschritt','自己发明动作'],stir:['Die Torte rühren','搅拌大蛋糕'],blow:['Geburtstagskerzen auspusten','吹生日蜡烛'],wiggle:['Wackelpudding','果冻扭扭'],wings:['Flügel schlagen','拍翅膀'],noodle:['Spaghetti-Arme','意大利面手臂'],giant:['Riesengroß werden','变成巨人'],tiny:['Ganz klein werden','变成小小人'],slow:['Zeitlupe','超级慢动作'],star:['Sternpose','星星造型'],
} as const;
export type Move=keyof typeof moveNames;
/** The same cue, three sizes: what a two-year-old can already do and what makes a six-year-old laugh. */
const SMALL:Partial<Record<Move,Move>>={frog:'squat',jump:'tiptoe',hop:'tiptoe',giant:'reach',robot:'march',noodle:'wiggle',balloon:'reach',slow:'wiggle',stomp:'march',tiptoe:'march',monkey:'clap',sidebend:'wiggle',kick:'march',turn:'wiggle'};
const BIG:Partial<Record<Move,Move>>={wiggle:'noodle',tiptoe:'hop',march:'kneetap',reach:'jump'};
const STANDING:readonly Move[]=['jump','hop','frog','squat','march','kick','tiptoe','stomp','kneetap'];
export function moveFor(move:Move,age:2|4|6|'adult',seated=false):Move{
 const shown=(age===2?SMALL[move]:age===6?BIG[move]:undefined)??move;
 return seated&&STANDING.includes(shown)?'clap':shown;
}

export type Bi=readonly [string,string];
export const moveNames={
 jump:['Beidbeinig hüpfen','双脚跳'],hop:['Auf einem Bein hüpfen','单脚跳'],frog:['Froschsprung','青蛙跳'],squat:['Klein machen und aufstehen','蹲下站起来'],march:['Knie hoch marschieren','高抬腿踏步'],tiptoe:['Auf Zehenspitzen','踮脚走'],kick:['Ein kleiner Kick','踢踢腿'],kneetap:['Hand zum anderen Knie','手拍对侧膝盖'],stomp:['Riesenstapfen','巨人跺跺脚'],heart:['Ein Herz über dem Kopf','胳膊比大爱心'],highfive:['High Five','亲子击掌'],hug:['Sich selbst umarmen','抱抱自己'],arch:['Ein Regenbogentor','亲子拱门'],turn:['Eine halbe Drehung','转半圈摆姿势'],sidebend:['Seitlich biegen','侧弯弯腰'],reach:['Sterne pflücken','伸手摘星星'],crawl:['Auf allen vieren krabbeln','地上爬一爬'],roll:['Auf der Matte hin und her rollen','软垫上滚一滚'],starfish:['Ein Seestern auf der Matte','躺成一颗海星'],kneel:['Knien und wieder aufstehen','跪下再站起来'],balloon:['Wie ein Ballon aufblasen','气球充气变大'],elephant:['Ein Elefantenrüssel','大象甩鼻子'],monkey:['Ein lustiger Affe','猴子挠挠痒'],robot:['Eckiger Roboter','拐弯机器人'],clap:['Zweimal klatschen','拍两下手'],freeze:['Quatschstatue','搞怪定格'],lead:['Dein eigener Tanzschritt','自己发明动作'],stir:['Die Torte rühren','搅拌大蛋糕'],blow:['Geburtstagskerzen auspusten','吹生日蜡烛'],wiggle:['Wackelpudding','果冻扭扭'],wings:['Flügel schlagen','拍翅膀'],noodle:['Spaghetti-Arme','意大利面手臂'],giant:['Riesengroß werden','变成巨人'],tiny:['Ganz klein werden','变成小小人'],slow:['Zeitlupe','超级慢动作'],star:['Sternpose','星星造型'],
} as const;
export type Move=keyof typeof moveNames;
export const floorMoves:Move[]=['crawl','roll','starfish','kneel'];
const prompts:Partial<Record<Move,Bi>>={
 jump:['Zwei Füße zusammen: kleine Sprünge, weich landen.','双脚一起，轻轻跳起，再轻轻落地。'],
 hop:['Ein Bein hoch, auf dem anderen zweimal hüpfen. Dann wechseln.','抬起一条腿，用另一条腿跳两下，再换边。'],
 frog:['Hock dich wie ein Frosch hin — kleiner Hüpfer, wieder landen!','蹲成一只小青蛙——轻轻跳一下，再落地！'],
 squat:['Klein wie ein Pilz — dann aufstehen und groß werden!','蹲成小蘑菇——再站起来，变高高！'],
 kneetap:['Rechte Hand zum linken Knie, dann andersherum!','右手拍拍左膝盖，再换另一边！'],
 roll:['Auf der freien Bodenmatte: seitlich hin und zurück rollen.','躺在空出来的地面软垫上，向旁边滚一滚，再滚回来。'],
 crawl:['Hände und Knie auf die Matte: drei kleine Krabbelschritte.','双手、膝盖放在软垫上，向前爬三小步。'],
 starfish:['Leg dich auf die Matte. Arme und Beine auf: ein großer Seestern!','在软垫上躺下来，手脚张开，变成一颗大海星！'],
 kneel:['Knie dich auf die Matte. Steh in deinem Tempo wieder auf.','在软垫上跪下来，再按自己的节奏站起来。'],
 heart:['Arme hoch und rund: ein großes Herz über dem Kopf!','举起胳膊，弯成圆圆的大爱心！'],
 highfive:['Gebt euch einen High Five — oder winkt mit beiden Händen.','和搭档击个掌，或隔空挥挥两只手。'],
 arch:['Die Großen bauen ein Tor. Die Kleinen machen ein kleines Tor daneben.','大人用手臂搭拱门，小朋友在旁边搭一扇小拱门。'],
 turn:['Dreh dich langsam eine halbe Runde und zeig eine lustige Pose.','慢慢转半圈，再摆一个搞笑姿势。'],
 march:['Heb die Knie hoch: links, rechts, links, rechts!','膝盖抬高高：左、右、左、右！'],
 elephant:['Ein Arm wird zum langen Rüssel. Schwing ihn hin und her!','一条胳膊变成长鼻子，左甩甩、右甩甩！'],
 monkey:['Kratze dich unter den Armen und mach ein Affengesicht!','挠挠胳肢窝，再做一个猴子鬼脸！'],
 balloon:['Ganz klein anfangen — langsam zu einem riesigen Ballon aufblasen!','先缩成小小一团——慢慢充气，变成大气球！'],
};
const easy:Partial<Record<Move,Bi>>={
 jump:['Fersen heben oder mit Hilfe einen kleinen Hüpfer versuchen.','2岁宝宝：踮踮脚，或扶着大人轻轻跳一下。'],
 hop:['Halte eine Hand und hebe einen Fuß. Hüpfen ist freiwillig.','2岁宝宝：扶一只手，抬起一只脚就很棒，不用单脚跳。'],
 frog:['Eine kleine Kniebeuge. Mit Hilfe hochkommen; Springen ist freiwillig.','2岁宝宝：小幅蹲一蹲，扶着站起，想跳再轻轻跳。'],
 roll:['Mit einem Erwachsenen auf der Matte sanft zur Seite schaukeln.','2岁宝宝：大人在旁边，躺在软垫上轻轻左右摇一摇。'],
 kneel:['Mit Hilfe auf der Matte klein machen und wieder hochkommen.','2岁宝宝：扶着大人，在软垫上蹲一蹲，再起来。'],
 turn:['Eine Vierteldrehung mit einem Erwachsenen reicht.','2岁宝宝：和大人一起，转四分之一圈就可以。'],
};
const seated:Partial<Record<Move,Bi>>={heart:['Ein großes Armherz im Sitzen.','坐着也能用胳膊比大爱心。'],jump:['Hebe beide Fersen, dann tippe sie wieder auf.','坐着抬起两只脚跟，再轻轻放下。'],hop:['Hebe abwechselnd einen Fuß.','坐着轮流抬起一只脚。'],frog:['Mach dich im Sitzen klein und dann wieder groß.','坐着缩成小小一团，再舒展开。'],squat:['Beuge den Oberkörper leicht vor und richte dich wieder auf.','坐着轻轻向前缩一缩，再坐直。'],crawl:['Lass die Finger über deine Knie krabbeln.','让小手指在膝盖上爬三小步。'],roll:['Umarme dich und schaukle sanft zur Seite.','抱抱自己，轻轻左右摇一摇。'],starfish:['Öffne Arme und Hände wie ein Stern.','张开双臂和手指，变成小星星。'],kneel:['Hände zu den Knien, dann wieder nach oben.','双手摸摸膝盖，再举起来。']};
export function movementInfo(move:Move,age:2|4|6,seatedMode=false,floorReady=false){
 let shown=move;let text:Bi=prompts[move]??moveNames[move];let tip:Bi=age===6?['Du darfst zwei Bewegungen verbinden.','大孩子可以把两个动作接起来。']:['Mach mit, so wie es für dich passt.','按你喜欢的方式加入就可以。'];
 if(age===2&&easy[move])text=easy[move]!;
 if(age===2&&move==='hop')shown='tiptoe';
 if(age===2&&move==='frog')shown='squat';
 if(floorMoves.includes(move)&&!floorReady){shown=move==='crawl'?'elephant':move==='starfish'?'star':move==='kneel'?'squat':'hug';text=['Noch ohne Matte: '+moveNames[shown][0]+'!','还没铺软垫：先做“'+moveNames[shown][1]+'”！'];tip=['Für Bodenbewegungen erst die Matte vorbereiten.','准备好地面软垫后，就能开启地上动作。'];}
 if(seatedMode){text=seated[move]??(['Im Sitzen: '+moveNames[move][0], '坐着做：'+moveNames[move][1]] as Bi);if(floorMoves.includes(move))shown=move==='roll'?'hug':'star';if(['jump','hop','frog','squat','kneel','march','kick','tiptoe','stomp'].includes(move))shown='kneetap';}
 return {move:shown,text,tip,label:moveNames[move]};
}

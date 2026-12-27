import type {Bi,Roles,Session} from './session.ts';

/** Something to become: a picture, how it moves on screen, what everybody does and the surprise at the end. */
export interface Act{icon:string;motion:'hop'|'waddle'|'swim'|'flutter'|'sneak'|'stomp'|'sleep'|'grow';text:Bi;pop:string;roles:Roles;}
const WITH_ADULT:Bi=['Mit Mama zusammen','和妈妈一起动'];

/** A mystery: a garbled recording, a riddle, the right shape and two that almost fit. */
export interface SoundQuestion{file:string;trick:{rate:number;reverse:boolean};riddle:Bi;icon:string;decoys:readonly [string,string];answerText:Bi;act:Act;}
export const MYSTERY_ROLES:Roles={small:['Das komische Geräusch mit Mama nachmachen','和妈妈一起学这个怪声音'],star:['Zu zweit flüstern: Was könnte es sein?','两个好朋友悄悄商量：会是什么？'],big:['Schon am Geräusch erraten: 3 Sterne!','只听怪声就猜出来：3颗星！']};
export const soundQuestions:SoundQuestion[]=[
 {file:'s05',trick:{rate:.52,reverse:false},riddle:['Ich schleiche lautlos, nachts leuchten meine Augen. Baden mag ich nicht, und doch wasche ich mich den ganzen Tag.','我走路没有声音，晚上眼睛会发光。我最不爱洗澡，却整天都在洗脸。'],icon:'🐈',decoys:['🦉','🦔'],answerText:['Eine Katze','小猫'],
  act:{icon:'🐈',motion:'sneak',pop:'🐟',text:['Verwandelt euch in Katzen: schleichen, strecken … und Sprung!','变成猫：悄悄走，伸懒腰……突然扑出去！'],roles:{small:['Miau! Und Mama krault den Bauch','喵一声，妈妈来挠挠痒'],star:['Zu zweit: Wer schleicht leiser?','两个人比比谁走得更轻'],big:['An einem Großen vorbei, ohne dass er es hört','从大人身后溜过去，不被听见']}}},
 {file:'s09',trick:{rate:.8,reverse:true},riddle:['Ich habe keine Beine und gehe nie hinaus. Trotzdem weiß ich als Erste, dass Besuch kommt.','我没有脚，从来不出门。可是客人来了，总是我第一个知道。'],icon:'🔔',decoys:['⏰','📞'],answerText:['Die Türklingel','门铃'],
  act:{icon:'🚪',motion:'stomp',pop:'👑',text:['Ding-dong! Kommt herein, aber als jemand anderes!','叮咚！请进——不过，要变成另一个人走进来！'],roles:{small:['An Mamas Hand hereinwinken','牵着妈妈，挥手走进来'],star:['Kommt zu zweit: als Königinnen? Als Drachen?','两个人一起进来：是女王，还是龙？'],big:['Ohne Worte: Die anderen raten, wer ihr seid','不说话，让大家猜你是谁']}}},
 {file:'s02',trick:{rate:.7,reverse:true},riddle:['Du siehst mich, aber nicht, was in mir steckt. Alle freuen sich auf mich, und wenn du mich öffnest, bin ich weg.','你看得见我，却看不见我肚子里有什么。人人都盼着我，可一打开，我就没有了。'],icon:'🎁',decoys:['🥚','🧅'],answerText:['Ein Geschenk wird ausgepackt','拆礼物的声音'],
  act:{icon:'🎁',motion:'grow',pop:'🦋',text:['Ihr seid das Geschenk: ganz klein zusammenrollen … und auf!','你就是礼物：缩得小小的……打开！'],roles:{small:['Mamas Arme sind das Geschenkpapier','妈妈的手臂是包装纸'],star:['Springt heraus: Was seid ihr?','一起跳出来：你们是什么礼物？'],big:['Spielt vor, was drin ist, ohne ein Wort','不说话，演出盒子里的东西']}}},
 {file:'s14',trick:{rate:1.9,reverse:true},riddle:['Schließt du die Augen, komme ich. Alle im Zimmer hören mich, nur du selbst nicht.','你一闭上眼睛，我就来了。屋里的人都听得见我，只有你自己听不见。'],icon:'🛌',decoys:['🐻','🚜'],answerText:['Jemand schnarcht','有人在打呼噜'],
  act:{icon:'🛌',motion:'sleep',pop:'⏰',text:['Alle schlafen tief … bis plötzlich der Wecker klingelt!','大家都睡着了……闹钟一响，马上跳起来！'],roles:{small:['In Mamas Arm schnarchen','躲在妈妈怀里打呼噜'],star:['Schnarcht im Duett','两个人打二重奏呼噜'],big:['Spielt einen verrückten Traum','演一个奇怪的梦']}}},
 {file:'s27',trick:{rate:.45,reverse:true},riddle:['Eine allein bringt mich nicht hervor, zwei schaffen es sofort. Je mehr ihr euch freut, desto lauter werde ich.','一只做不出来，两只碰一碰就有。大家越高兴，我就越响。'],icon:'👏',decoys:['🥁','🌧️'],answerText:['Applaus','掌声'],
  act:{icon:'👏',motion:'hop',pop:'⭐',text:['Klatscht wie der Regen: erst Tropfen, dann ein Gewitter … und still!','用掌声下一场雨：先是小雨点，再是大暴雨……停！'],roles:{small:['Mamas Hände klatschen mit','和妈妈的手拍一拍'],star:['Ihr seid die ersten Regentropfen','你们是最先落下的小雨点'],big:['Dirigiert das Gewitter: laut, leise, Stopp','当指挥：变大，变小，停']}}},
];

export interface RainbowTreasure{name:Bi;prompt:Bi;color:string;act:Act;}
const animal=(icon:string,motion:Act['motion'],pop:string,text:Bi,star:Bi,big:Bi):Act=>({icon,motion,pop,text,roles:{small:WITH_ADULT,star,big}});
export const HUNT_ROLES:Roles={small:['Mit Mama zusammen hinzeigen','和妈妈一起指一指'],star:['Zu zweit suchen und die Hand drauflegen','两个好朋友一起找，用手摸一摸'],big:['Findet etwas, an das sonst keiner denkt','找一样别人都想不到的']};
export const treasures:RainbowTreasure[]=[
 {name:['Rot','红色'],color:'#d95f72',prompt:['Findet etwas Rotes!','快找一样红色的东西！'],act:animal('🦀','waddle','🏖️',['Eine Krabbe! Seitwärts laufen, zwick, zwick!','小螃蟹跳出来啦！横着走，夹夹夹！'],['Zwick vorsichtig jemanden','轻轻夹一下大人的鼻子'],['Geht das auch rückwärts?','你能倒着横着走吗？'])},
 {name:['Orange','橙色'],color:'#eb9a5c',prompt:['Findet etwas Oranges!','快找一样橙色的东西！'],act:animal('🐅','sneak','🥩',['Ein Tiger! Anschleichen … und BRÜLLEN!','小老虎来啦！悄悄靠近……嗷呜！'],['Zeig deine großen Krallen','亮出你的大爪子'],['Schleich dich an einen Großen heran','偷偷靠近一个大人'])},
 {name:['Gelb','黄色'],color:'#f2c95c',prompt:['Findet etwas Gelbes!','快找一样黄色的东西！'],act:animal('🦆','waddle','🌽',['Ein Entchen! Watscheln und quaken!','小鸭子来啦！摇摇摆摆，嘎嘎嘎！'],['Führ die Entenfamilie an','带着鸭子一家排队走'],['Fünf Schritte in der Hocke','蹲着走五步'])},
 {name:['Grün','绿色'],color:'#86bb86',prompt:['Findet etwas Grünes!','快找一样绿色的东西！'],act:animal('🐸','hop','🪰',['Ein Frosch! Quak und hüpf!','小青蛙来啦！呱呱，跳一跳！'],['Schnapp dir eine Fliege','伸舌头抓一只小飞虫'],['Von Seerose zu Seerose springen','从一片荷叶跳到另一片'])},
 {name:['Blau','蓝色'],color:'#78aeda',prompt:['Findet etwas Blaues!','快找一样蓝色的东西！'],act:animal('🐳','swim','💦',['Ein Wal! Schwimmen und Wasser pusten!','大鲸鱼来啦！游呀游，喷水花！'],['Puste die größte Fontäne','喷出最高的水花'],['Tauch ab und langsam wieder auf','潜下去，再慢慢浮上来'])},
 {name:['Indigo','靛蓝色'],color:'#7377bd',prompt:['Findet etwas Dunkelblaues, wie die Nacht!','快找一样深蓝色的东西，像夜空！'],act:animal('🦉','flutter','🌙',['Eine Eule! Lautlos durch die Nacht fliegen …','猫头鹰来啦！在夜里静静地飞……'],['Große Eulenaugen machen','睁大圆圆的眼睛'],['Auf einem Bein schlafen','单脚站着睡觉'])},
 {name:['Violett','紫色'],color:'#a97bc4',prompt:['Findet etwas Lilafarbenes!','快找一样紫色的东西！'],act:animal('🦋','flutter','🌸',['Ein Schmetterling! Flattert durch den Garten!','蝴蝶来啦！在花园里飞一飞！'],['Lande auf einer Schulter','停在一个人的肩膀上'],['Tanz einen Schmetterlingstanz','编一支蝴蝶舞'])},
];

/** Magic flight: seven little scenes. `pose` moves the unicorn, `icon` is who they meet. */
export type Pose='gallop'|'up'|'dodge'|'drift'|'sneak'|'still'|'party';
export interface Scene{pose:Pose;icon:string;text:Bi;seconds:number;}
export interface Destination{id:'space'|'sea'|'dino';icon:string;name:Bi;scenes:Scene[];question:Bi;}
const scene=(pose:Pose,icon:string,de:string,zh:string,seconds=7):Scene=>({pose,icon,text:[de,zh],seconds});
export const destinations:Destination[]=[
 {id:'space',icon:'🪐',name:['Weltall','太空'],question:['Wen habt ihr im Weltall noch getroffen?','你在太空还遇见了谁？'],scenes:[
  scene('gallop','🌍','Haltet die Mähne fest! Hopp, hopp, hopp!','抓紧鬃毛，哒哒哒，助跑！'),scene('up','🚀','Ganz klein machen … 3, 2, 1, START!','蹲下来……三、二、一，发射！'),scene('dodge','☄️','Sternschnuppen! Nach links! Nach rechts!','流星来啦！往左躲！往右躲！'),scene('drift','🧑‍🚀','Keine Schwerkraft! Schwebt gaaanz langsam …','没有重力啦！慢——慢——地飘……'),scene('up','⭐','Fangt Sterne und steckt sie in die Tasche!','伸手抓星星，装进口袋！'),scene('sneak','🛸','Psst … da schläft ein kleiner Alien.','嘘……有个小外星人在睡觉。'),scene('party','👽','Er ist wach! Er will mit euch tanzen!','哇，它醒啦！它想和你们跳舞！',9)]},
 {id:'sea',icon:'🐠',name:['Meer','海底'],question:['Welchen Schatz habt ihr im Meer gefunden?','你在海底找到了什么宝贝？'],scenes:[
  scene('gallop','🏖️','Über den Strand! Hopp, hopp, hopp!','跑过沙滩，哒哒哒！'),scene('drift','🐬','Nase zuhalten … und PLATSCH!','捏住鼻子……扑通！'),scene('dodge','🐠','Ihr seid Fische! Wackelt mit der Flosse!','变成小鱼，左右摆尾巴！'),scene('up','🐙','Der Krake kitzelt! Acht Arme hoch!','章鱼挠痒痒！八只手挥起来！'),scene('drift','🦪','Hebt vorsichtig eine leuchtende Perle auf.','轻轻捧起一颗会发光的珍珠。'),scene('still','🦈','Ein Hai! Keiner bewegt sich …','大鲨鱼来了！谁都别动……'),scene('party','🥰','Er will nur kuscheln! Umarmt die Luft!','原来它只想要抱抱！抱一抱！',9)]},
 {id:'dino',icon:'🦕',name:['Dinoland','恐龙岛'],question:['Wie heißt euer Dinobaby?','你想给小恐龙起什么名字？'],scenes:[
  scene('gallop','🌴','Durch den Dschungel! Hopp, hopp, hopp!','穿过丛林，哒哒哒！'),scene('up','🌋','Der Vulkan blubbert! Springt über die Lava!','火山咕噜噜！跳过岩浆！'),scene('drift','🦕','Langer Hals! Knabbert an den höchsten Blättern!','伸长脖子，吃最高的树叶！'),scene('dodge','🦖','Stampft mit dem T-Rex! Bumm, bumm!','跟霸王龙一起跺脚，咚！咚！'),scene('drift','🥚','Ein Ei! Wiegt es ganz sanft im Arm.','一颗恐龙蛋！抱在怀里轻轻摇。'),scene('sneak','🪺','Psst … es knackt!','嘘……蛋壳裂开了！'),scene('party','🐣','Ein Dinobaby! Es tanzt mit euch!','哇！恐龙宝宝出来啦，一起跳舞！',9)]},
];
export const RIDE_ROLES:Roles={small:['Auf Mamas Schoß mitreiten','坐在妈妈腿上一起骑'],star:['Das Geburtstagskind und seine Freundin wählen das Ziel','小寿星和好朋友一起选目的地'],big:['Ihr erzählt, was unter uns zu sehen ist','你们来讲：下面看见了什么']};

export type Fx='rainbow'|'big'|'spin'|'tiny'|'float';
export const fruits:readonly {icon:string;fx:Fx;name:Bi;text:Bi}[]=[
 {icon:'🍓',fx:'rainbow',name:['Walderdbeere','野草莓'],text:['Die ganze Wiese wechselt die Farbe! Schüttelt eure Farben heraus!','整片草地都在变颜色！抖一抖，把你的颜色也抖出来！']},
 {icon:'🌼',fx:'big',name:['Gänseblümchen','小雏菊'],text:['Sie wächst! Wachst mit, bis in die Baumkronen!','她长大啦！大家也长呀长，长到树顶那么高！']},
 {icon:'🌰',fx:'spin',name:['Haselnuss','榛子'],text:['Die Welt dreht sich! Dreht euch einmal langsam mit!','整个世界转起来啦！大家也慢慢转一圈！']},
 {icon:'🫐',fx:'tiny',name:['Brombeere','黑莓'],text:['Alles wird winzig! Werdet klein wie eine Beere!','一切都变小了！缩成一颗小小的浆果！']},
 {icon:'🌸',fx:'float',name:['Erdbeerblüte','草莓花'],text:['Wir schweben! Auf Zehenspitzen, Arme weit!','我们飘起来啦！踮起脚，张开手臂！']},
];
export const FEAST_ROLES:Roles={small:['Mit Mama die Beeren antippen','和妈妈一起点果子'],star:['Macht dem Einhorn alles nach','独角兽怎么变，你们就怎么变'],big:['Merkt euch: Was macht alles winzig?','记住：哪一种会让世界变小？']};
export const toppings:readonly {icon:string;name:Bi;text:Bi}[]=[
 {icon:'🍓',name:['Erdbeere','草莓'],text:['Es regnet Erdbeeren! Springt und fangt sie!','下草莓雨啦！跳起来接住！']},{icon:'🫐',name:['Brombeere','黑莓'],text:['Kullert wie die Beeren!','像果子一样滚呀滚，转一转！']},{icon:'🌼',name:['Gänseblümchen','小雏菊'],text:['Seid ein Samen … und wachst zur Blume!','你是一颗种子……慢慢长成花！']},
 {icon:'⭐',name:['Stern','星星'],text:['Sternenregen! Funkelt mit den Fingern!','星星雨！小手闪一闪！']},{icon:'🌸',name:['Blüte','花瓣'],text:['Tanzt wie ein Blatt im Wind!','像花瓣一样，在风里跳舞！']},{icon:'🦋',name:['Schmetterling','蝴蝶'],text:['Fliegt um die Torte!','绕着蛋糕飞一圈！']},
];
export function spinWheel(s:Session,random=Math.random()):Session {
 if(s.wheel.spinning)return s;
 const task=Math.min(11,Math.floor(Math.max(0,Math.min(.999999,random))*12));
 const landing=(360-(task*30+15))%360;const mod=((s.wheel.angle%360)+360)%360;
 const angle=s.wheel.angle+360+((landing-mod+360)%360);
 return {...s,paused:false,wheel:{...s.wheel,angle,from:s.wheel.angle,task,spinning:true,left:8,done:false,turn:s.wheel.turn+1}};
}

import {useEffect,useMemo,useRef,useState,type CSSProperties,type Dispatch,type SetStateAction} from 'react';
import {newPet,type Bi,type Session} from '../game/session';
import {candleCount,personName,type Settings} from '../app/settings';
import {Go,Shout,Tap,players,starCount} from '../app/parts';
import {Star} from '../app/Icon';
import {useLang} from '../app/lang';
import {playBirthdaySong,sfx} from '../audio/sfx';
import {CakeTable,type Guest} from '../world/CakeTable';
import {withCandles} from '../game/cake';
import {Avatar,TINTS} from '../world/Unicorn';
import {hero} from '../world/Hero';
import {magic} from '../world/magic';

type Stage='arrive'|'deco'|'song'|'candles'|'wishes'|'letter';
const WISHES:readonly Bi[]=[
 ['Ganz viel Lachen, jeden Tag!','愿你每天都哈哈笑！'],['Die schönsten Träume!','愿你夜夜有甜甜的梦！'],['Immer jemand zum Kuscheln!','愿你想抱抱时，总有人抱抱你！'],
 ['Viele neue Freunde!','愿你有好多好朋友！'],['Mut für jedes Abenteuer!','愿你勇敢去每一次冒险！'],['Regenbogen nach jedem Regen!','愿你每次雨后都看见彩虹！'],
 ['Zeit zum Spielen, ganz viel!','愿你有好多好多时间玩！'],['Ein Herz voller Sonne!','愿你心里总有一个小太阳！'],
];
const UNICORN_WISH:Bi=['Mein Zauber bleibt immer bei dir.','我的魔法，永远陪着你。'];

/** The birthday castle: fireworks, the song, the candles, a blessing from everyone and the unicorn's letter. */
export function Finale({s,setS,opts,onMusic,onHome,onMore}:{s:Session;setS:Dispatch<SetStateAction<Session>>;opts:Settings;onMusic:(on:boolean)=>void;onHome:()=>void;onMore:()=>void}){
 const {l,t,zh}=useLang();
 const [stage,setStage]=useState<Stage>('arrive');
 const [line,setLine]=useState(-1),[blown,setBlown]=useState<number[]>([]);
 const [given,setGiven]=useState<string[]>([]),[wish,setWish]=useState<Bi|null>(null);
 const stopSong=useRef<(()=>void)|null>(null);
 const name=opts.name.trim(),kids=players(opts.people),stars=s.sparkles+kids.reduce((n,p)=>n+starCount(s,p.id),0);
 const sky=()=>({x:innerWidth*(.12+Math.random()*.76),y:innerHeight*(.1+Math.random()*.32)});
 // Every star the host gave away lights up the sky.
 useEffect(()=>{
  if(stage!=='arrive')return;
  hero.cheer();magic.confetti();
  let n=0;const max=Math.min(26,Math.max(8,stars));
  const id=window.setInterval(()=>{const p=sky();magic.firework(p.x,p.y);if(n%2===0)sfx.firework();if(++n>=max)clearInterval(id);},420);
  return()=>clearInterval(id);
 },[stage]);
 useEffect(()=>onMusic(stage==='arrive'||stage==='deco'||stage==='wishes'||stage==='letter'),[stage]);
 useEffect(()=>()=>stopSong.current?.(),[]);
 const sing=()=>{setS(old=>({...old,cake:withCandles(old.cake,candleCount(opts))}));setBlown([]);stopSong.current?.();setStage('song');setLine(-1);stopSong.current=playBirthdaySong(setLine,()=>{stopSong.current=null;setStage('candles');});};
 const skipSong=()=>{stopSong.current?.();stopSong.current=null;setStage('candles');};
 const candles=s.cake.filter(i=>i.what==='candle').map(i=>i.id);
 const puff=(which:number[])=>{
  const next=[...new Set([...blown,...which])];if(next.length===blown.length)return;
  sfx.puff();setBlown(next);
  if(candles.every(id=>next.includes(id))){window.setTimeout(()=>{magic.confetti(180);hero.cheer();for(let i=0;i<5;i++)window.setTimeout(()=>{const p=sky();magic.firework(p.x,p.y);},i*260);},450);}
 };
 /** The children's own unicorns stand on the cake; who has not fed one finds three little ones. */
 const herd=useMemo<Guest[]>(()=>{const own=kids.filter(p=>s.herd[p.id]).map(p=>({id:p.id,name:personName(p,opts.people,zh),pet:s.herd[p.id]!}));return own.length?own:[1,2,6].map(n=>({id:`klein-${n}`,name:'',pet:newPet(n)}));},[s.herd,opts.people,zh]);
 const guests=useMemo(()=>{
  const list=opts.people.map((p,i)=>({id:p.id,name:personName(p,opts.people,zh),color:p.color})).filter(p=>p.id!==opts.birthdayId);
  return list.length?list:[0,1,2].map(i=>({id:`g${i}`,name:[l('Mama & Papa','爸爸妈妈'),l('Deine Familie','家人们'),l('Deine Freunde','好朋友们')][i]!,color:[1,3,4][i]!}));
 },[opts.people,opts.birthdayId,zh]);
 const bless=(id:string,text:Bi,el:HTMLElement)=>{
  const b=el.getBoundingClientRect();magic.burst(b.left+b.width/2,b.top+b.height/3,20,'heart');sfx.magic();
  setWish(text);setGiven(old=>[...new Set([...old,id])]);
 };
 const unicornBless=()=>{setWish(UNICORN_WISH);setGiven(old=>[...new Set([...old,'unicorn'])]);hero.cheer();magic.confetti(150);for(let i=0;i<6;i++)window.setTimeout(()=>magic.burst(innerWidth*(.2+i*.12),innerHeight*.2,16,'heart'),i*140);};
 const lyrics:Bi[]=[['Zum Geburtstag viel Glück,','祝你生日快乐，'],['zum Geburtstag viel Glück,','祝你生日快乐，'],[name?`zum Geburtstag, liebe ${name},`:'zum Geburtstag, du Liebe,',name?`祝${name}生日快乐，`:'祝你生日快乐，'],['zum Geburtstag viel Glück!','祝你生日快乐！']];
 const out=candles.every(id=>blown.includes(id));
 const NameArt=<h1 className="name-art"><small>{l('Alles Gute zum Geburtstag','生日快乐')}</small><span>{Array.from(name||l('Geburtstagskind','小寿星')).map((c,i)=><i key={i} style={{'--i':i} as CSSProperties}>{c===' '?'\u00a0':c}</i>)}</span></h1>;
 return <main className={`finale finale-${stage}`} onPointerDown={e=>{if(e.target===e.currentTarget){magic.firework(e.clientX,e.clientY);sfx.firework();}}}>
  {stage!=='letter'&&NameArt}
  {(stage==='deco'||stage==='song'||stage==='candles')&&<div className="finale-cake"><CakeTable items={s.cake} guests={herd} count={candleCount(opts)} editing={stage==='deco'} onChange={fn=>setS(old=>({...old,cake:fn(old.cake)}))} out={stage==='candles'?blown:[]} onBlow={stage==='candles'?id=>puff([id]):undefined}/></div>}
  {stage==='deco'&&<div className="game-foot"><Shout text={['Wir schmücken die Torte!','一起装饰蛋糕！']} muted={opts.muted}/><div className="actions"><Go icon="check" label={l('Fertig! Wir singen','装饰好啦，唱生日歌')} onClick={sing}/></div></div>}
  {stage==='arrive'&&<div className="game-foot"><Shout text={['Alle Sterne für dich!','星星都为你闪！']}/>{kids.length>0&&<ul className="parade card">{kids.map(p=><li key={p.id}><Avatar id={p.id} color={p.color}/><span>{personName(p,opts.people,zh)}</span><b><Star/>{starCount(s,p.id)}</b></li>)}</ul>}<div className="actions"><Go label={l('Zur Torte!','去装饰蛋糕！')} onClick={()=>{setStage('deco');sfx.magic();}}/></div></div>}
  {stage==='song'&&<div className="game-foot"><section className="lyrics card" aria-live="polite">{lyrics.map((x,i)=><p key={i} className={i===line?'now':i<line?'sung':''}>{t(x)}</p>)}</section><div className="actions"><button type="button" className="link light" onClick={skipSong}>{l('Weiter zu den Kerzen','直接去吹蜡烛')} →</button></div></div>}
  {stage==='candles'&&<div className="game-foot"><Shout text={out?['Hurra!','耶！']:['Wünsch dir was … pusten!','许个愿……呼——']}/><div className="actions">{out?<button type="button" className="btn big" onClick={()=>setStage('wishes')}>{l('Und jetzt: Glückwünsche','大家送祝福')}</button>:<button type="button" className="btn big" onClick={()=>puff(candles)}>{l('Alle zusammen pusten!','大家一起吹！')}</button>}</div></div>}
  {stage==='wishes'&&<>
   <div className="blessers">{guests.map((g,i)=><button type="button" key={g.id} className={`blesser ${given.includes(g.id)?'given':''}`} style={{animationDelay:`${i*-.7}s`} as CSSProperties} onClick={e=>bless(g.id,WISHES[i%WISHES.length]!,e.currentTarget)}><span className="balloon" style={{'--hue':TINTS[g.color%8]} as CSSProperties}><Avatar id={g.id} color={g.color} happy={given.includes(g.id)}/></span><b>{g.name}</b></button>)}{!given.length&&<Tap/>}</div>
   <div className="game-foot"><Shout text={wish??['Wer wünscht ihr was?','谁来送祝福？']} keep={!!wish}/><div className="actions"><button type="button" className="btn soft big" onClick={unicornBless}>{l('Einhorn-Segen','独角兽的祝福')}</button><button type="button" className="btn big" onClick={()=>setStage('letter')}>{l('Ein Brief für dich','给你的信')}</button></div></div>
  </>}
  {stage==='letter'&&<div className="letter-wrap"><article className="letter card">
   <h1>{name?l(`Liebe ${name},`,`亲爱的${name}：`):l('Liebes Geburtstagskind,','亲爱的小寿星：')}</h1>
   <p>{l('alles Liebe zum Geburtstag!','生日快乐！')}</p>
   <p>{l('Wir mögen dich, wenn du ganz still bist, wenn du lachst und wenn du voller wunderbarer Ideen steckst!','我们喜欢安安静静的你，爱笑的你，也喜欢满脑子奇思妙想的你！')}</p>
   <p>{l('Ich hoffe, ich kann in deine Träume fliegen, mit dir Sterne pflücken, den Mond anschauen und dich an all die Orte tragen, die du dir wünschst.','希望我能飞进你的梦里，带你摘星星、看月亮，飞到所有你想去的地方。')}</p>
   <p className="sign">{l('Dein Einhorn','你的独角兽')}</p></article>
   <p className="group-photo">{l('Wer mag, kommt ganz nah: Zeit für ein Gruppenfoto!','想靠近的都过来，一起拍张合影吧！')}</p>
   <div className="actions"><button type="button" className="btn soft" onClick={()=>{magic.confetti(180);for(let i=0;i<5;i++)window.setTimeout(()=>{const p=sky();magic.firework(p.x,p.y);sfx.firework();},i*300);}}>{l('Mehr Feuerwerk!','再放烟花！')}</button><button type="button" className="btn" onClick={onMore}>{l('Noch ein Spiel','再玩一次')}</button><button type="button" className="link light" onClick={onHome}>{l('Zum Garten','回到花园')}</button></div></div>}
 </main>;
}

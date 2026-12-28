import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {completeActivity,newPet,type Person,type Pet} from '../game/session';
import {CHARMS,GRASS,taste,treats,type Fruit} from '../game/content';
import {GameShell,Go,Shout,StarGivers,Tap,players,recordKey,type GameProps} from '../app/parts';
import {personName} from '../app/settings';
import {Icon} from '../app/Icon';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {Foal} from '../world/Foal';
import {magic,rain} from '../world/magic';
import {Spirit,picture} from '../world/Spirit';
import {Avatar} from '../world/Unicorn';
import {plate} from '../world/World';

const GUEST:Person={id:'gast',name:'',kind:'child',age:4,leader:false,color:0};
type Step='intro'|'choose'|'feed'|'named';
/** The painting opens the scene and stays behind it. Then child after child: choose a unicorn, feed it, dress it, and it carries their name. */
export function SnackGame({s,setS,people,frozen,muted}:GameProps&{muted:boolean}){
 const {l,t,zh}=useLang();
 const kids=useMemo(()=>{const k=players(people);return k.length?k:[GUEST];},[people]),all=s.activityIndex>0;
 const nameOf=(p:Person)=>p===GUEST?l('Unser Einhorn','我们的独角兽'):personName(p,people,zh);
 const firstFree=(herd:Record<string,Pet>)=>kids.find(p=>!herd[p.id])??kids[0]!;
 const [who,setWho]=useState(()=>firstFree(s.herd).id),kid=kids.find(p=>p.id===who)??kids[0]!;
 const [step,setStep]=useState<Step>(Object.keys(s.herd).length?'choose':'intro'),[past,setPast]=useState<{pet:Pet;bites:number}[]>([]),[last,setLast]=useState<Fruit|null>(null);
 // Every bite and every decoration is remembered, so it can be taken back.
 const {pet,bites}=past.at(-1)??{pet:null,bites:0};
 const change=(fn:(old:Pet)=>Pet,bite=0)=>setPast(old=>{const now=old.at(-1);return now?[...old,{pet:fn(now.pet),bites:now.bites+bite}].slice(-60):old;});
 const undo=()=>{sfx.puff();setLast(null);if(past.length>1)setPast(old=>old.slice(0,-1));else{setPast([]);setStep('choose');}};
 const stage=useRef<HTMLDivElement>(null);
 // One unicorn more than children, so even the last one still has a choice.
 const free=Array.from({length:kids.length+1},(_,i)=>i).filter(look=>!Object.entries(s.herd).some(([id,p])=>p.look===look&&id!==kid.id&&kids.some(k=>k.id===id)));
 useEffect(()=>{const soft=all||step!=='intro';const mark=()=>{if(plate.el)plate.el.dataset.soft=soft?'1':'';};mark();const id=setInterval(mark,400);return()=>{clearInterval(id);if(plate.el)plate.el.dataset.soft='';};},[all,step]);
 const turn=(id:string,herd=s.herd)=>{const old=herd[id];setWho(id);setLast(null);setPast(old?[{pet:old,bites:1}]:[]);setStep(old?'feed':'choose');};
 const pick=(look:number)=>{setPast([{pet:newPet(look),bites:0}]);setLast(null);setStep('feed');sfx.magic();};
 const feed=(fruit:Fruit,el:HTMLElement)=>{
  const foal=stage.current?.querySelector<HTMLElement>('.foal-size'),c=foal?.getBoundingClientRect(),b=el.getBoundingClientRect();if(!foal||!c||!pet)return;
  const x=b.left+b.width/2,y=b.top+b.height/2,mx=c.left+c.width*(pet.look%2?.18:.82)-x,my=c.top+c.height*.5-y;
  const bite=document.createElement('img');bite.className='fed';bite.alt='';bite.src=picture(fruit.icon);bite.style.left=`${x}px`;bite.style.top=`${y}px`;document.body.append(bite);
  bite.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${mx/2}px),calc(-50% + ${my/2-120}px)) scale(1.3)`,offset:.5},{transform:`translate(calc(-50% + ${mx}px),calc(-50% + ${my}px)) scale(.3)`}],{duration:620,easing:'ease-in-out'}).onfinish=()=>{
   bite.remove();magic.burst(x+mx,y+my,22,'heart');sfx.giggle();
   foal.querySelector('.foal-head')?.animate([0,7,-2,6,-2,5,0].map(a=>({transform:`rotate(${a}deg)`})),{duration:640});
   // First it chews, then the magic happens.
   window.setTimeout(()=>{sfx.magic();change(old=>taste(old,fruit),1);setLast({...fruit});
    if(fruit.does==='spin')stage.current?.querySelector('.foal-air')?.animate([{transform:'none'},{transform:'translateY(-22%) rotate(180deg) scale(.8)'},{transform:'rotate(360deg)'}],{duration:1100,easing:'ease-in-out'});},420);
  };
 };
 const done=()=>{if(!pet)return;setS(old=>({...old,herd:{...old.herd,[kid.id]:pet}}));setStep('named');sfx.cheer();magic.confetti(50);magic.burst(innerWidth/2,innerHeight*.45,40,'heart',1.4);};
 const onward=()=>{if(kids.every(p=>s.herd[p.id])){setS(old=>({...old,activityIndex:1}));rain('🌸',16);magic.confetti(110);}else turn(firstFree(s.herd).id);};
 useEffect(()=>{if(step!=='named'||frozen||all)return;const id=window.setTimeout(onward,2600);return()=>clearTimeout(id);},[step,frozen,all]);
 const finish=()=>setS(old=>completeActivity(old,'snack'));
 const fed=kids.filter(p=>s.herd[p.id]);
 if(all)return <GameShell title={l('Unsere Einhörner','我们的独角兽')} className="snack-game together"
  say={<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,'feast')}/>} actions={<Go icon="next" label={l('Weiter fliegen','继续飞')} onClick={finish}/>}>
  <div className="herd" style={{'--n':fed.length,'--rows':fed.length>4?2:1,'--cols':fed.length>4?Math.ceil(fed.length/2):Math.max(1,fed.length)} as CSSProperties}>{fed.map((p,i)=><figure key={p.id} style={{animationDelay:`${i*.12}s`}}><Foal pet={s.herd[p.id]!}/><figcaption>{nameOf(p)}</figcaption></figure>)}</div>
 </GameShell>;
 if(step==='intro')return <GameShell title={l('Die Beerenwiese','魔法浆果草地')} className="snack-game" say={<Shout text={['Hunger!','好饿呀！']} muted={muted}/>} actions={<Go label={l('Füttern!','开始喂！')} onClick={()=>{setStep('choose');sfx.magic();}}/>}><span/></GameShell>;
 return <GameShell title={l('Mein Einhorn','我的独角兽')} className={`snack-game at-${step}`}
  say={<>{step==='choose'?<Shout keep text={[personName(kid,people,false),personName(kid,people,true)]}/>:null}
   {step==='feed'&&<div className="feeding"><div className="bowl">{treats.map((f,i)=><button type="button" key={f.icon} className="fruit" style={{animationDelay:`${i*-.4}s`}} aria-label={t(f.name)} onClick={e=>feed(f,e.currentTarget)}><Spirit icon={f.icon}/></button>)}{!bites&&<Tap/>}</div>
    <div className="second-row"><button type="button" className="fruit grass" aria-label={t(GRASS.name)} onClick={e=>feed(GRASS,e.currentTarget)}><Spirit icon={GRASS.icon}/></button>
    <div className={`charms ${bites?'':'asleep'}`}>{CHARMS.map(c=><button type="button" key={c} disabled={!bites} aria-pressed={pet?.charm===c} aria-label={c} className={`tray-item ${pet?.charm===c?'on':''}`} onClick={()=>{sfx.star(CHARMS.indexOf(c)*2);change(old=>({...old,charm:old.charm===c?'':c}));}}><Spirit icon={c}/></button>)}<Go icon="check" label={l('Fertig!','好啦！')} onClick={()=>{if(bites)done();}}/></div></div></div>}</>}
  actions={step==='choose'&&fed.length>0&&<Go soft icon="next" label={l('Genug gefüttert','不喂了，继续')} onClick={()=>setS(old=>({...old,activityIndex:1}))}/>}>
  <div className="queue" role="group" aria-label={l('Wer ist dran?','轮到谁啦？')}>{kids.map(p=><button type="button" key={p.id} aria-label={nameOf(p)} aria-pressed={p.id===kid.id} className={`${p.id===kid.id?'now':''} ${s.herd[p.id]?'done':''}`} onClick={()=>turn(p.id)}><Avatar id={p.id} color={p.color}/></button>)}</div>
  {step==='choose'?<div className="stable" style={{'--n':free.length} as CSSProperties}>{free.map((look,i)=><button type="button" key={look} aria-label={l(`Einhorn ${i+1}`,`独角兽${i+1}`)} style={{animationDelay:`${i*.09}s`}} onClick={()=>pick(look)}><Foal pet={newPet(look)}/></button>)}{!fed.length&&<Tap/>}</div>
   :pet&&<>{step==='feed'&&<button type="button" className="undo" aria-label={past.length>1?l('Rückgängig','退回一步'):l('Anderes Einhorn','换一只独角兽')} title={past.length>1?l('Rückgängig','退回一步'):l('Anderes Einhorn','换一只独角兽')} onClick={undo}><Icon name="undo"/></button>}<div className="big-foal" ref={stage}><Foal pet={pet} live/>{step==='feed'&&last&&<div className="wow" key={bites}><Shout text={last.text} muted={muted}/></div>}{step==='named'&&<b className="name-ribbon">{nameOf(kid)}</b>}</div></>}
 </GameShell>;
}

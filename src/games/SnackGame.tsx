import {useEffect,useState} from 'react';
import {completeActivity,type Bi} from '../game/session';
import {FEAST_ROLES,fruits} from '../game/content';
import {GameShell,ParentTip,Roles,Say,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {hero} from '../world/Hero';
import {magic,rain} from '../world/magic';
import {Spirit,picture} from '../world/Spirit';
import {plate} from '../world/World';

/** Every berry enchants the whole painting, and the children join in. Then comes the real picnic. */
export function SnackGame({s,setS,people,frozen}:GameProps){
 const {l,t}=useLang();const picnic=s.activityIndex>0;
 const [eaten,setEaten]=useState<string[]>([]),[line,setLine]=useState<Bi|null>(null);
 useEffect(()=>()=>hero.enchant(null),[]);
 const feed=(fruit:typeof fruits[number],el:HTMLElement)=>{
  hero.enchant(null);
  const c=plate.point(.62,.44)??hero.center(),b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,mx=c.x-x,my=c.y-y;
  const ghost=document.createElement('img');ghost.className='fed';ghost.alt='';ghost.src=picture(fruit.icon);ghost.style.left=`${x}px`;ghost.style.top=`${y}px`;document.body.append(ghost);
  ghost.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${mx/2}px),calc(-50% + ${my/2-140}px)) scale(1.3)`,offset:.5},{transform:`translate(calc(-50% + ${mx}px),calc(-50% + ${my}px)) scale(.3)`}],{duration:650,easing:'ease-in-out'}).onfinish=()=>{
   ghost.remove();magic.burst(x+mx,y+my,26,'heart');sfx.magic();hero.enchant(fruit.fx);setLine(fruit.text);
   const all=new Set([...eaten,fruit.icon]);setEaten([...all]);if(all.size===fruits.length&&eaten.length<fruits.length){rain('🌸',16);magic.confetti(90);}
  };
 };
 const next=()=>{hero.enchant(null);setS(old=>old.activityIndex>0?completeActivity(old,'snack'):{...old,activityIndex:1});};
 return <GameShell title={l('Die Beerenwiese','魔法浆果草地')} step={picnic?1:0} steps={2} className="snack-game"
  say={picnic?<><Say text={['Jetzt sind wir dran: Picknick!','轮到我们啦：野餐时间！']} small={['Welche Zauberkraft steckt in eurem Obst?','你吃的水果里，藏着什么魔法？']}><ParentTip><p>{l('Allergien prüfen und alles altersgerecht schneiden: keine ganzen Trauben, Nüsse oder harten Stücke für kleine Kinder. Niemand muss essen.','请先确认过敏情况，并按年龄切成合适的小块：小朋友不要吃整颗葡萄、坚果或硬块。不想吃也没关系。')}</p></ParentTip></Say><StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,'feast')}/></>
   :<><Say text={line??['Füttert das Einhorn. Jede Beere verzaubert die Wiese!','喂喂独角兽吧，每一种果子都会施魔法！']}/>{!line&&<Roles roles={FEAST_ROLES} people={people}/>}</>}
  actions={<button type="button" className={`btn big ${!picnic&&eaten.length<2?'soft':''}`} onClick={next}>{picnic?l('Satt! Weiter geht’s','吃饱啦！继续飞'):l('Und jetzt wir!','轮到我们吃啦！')} →</button>}>
  <div className="picnic">{!picnic&&<div className="fruit-row">{fruits.map((f,i)=><button type="button" key={f.icon} className={`fruit ${eaten.includes(f.icon)?'eaten':''}`} style={{animationDelay:`${i*-.4}s`}} aria-label={t(f.name)} onClick={e=>feed(f,e.currentTarget)}><Spirit icon={f.icon}/></button>)}</div>}</div>
 </GameShell>;
}

import {completeActivity,type Bi} from '../game/session';
import {GameShell,ParentTip,Roles,Say,StarGivers,recordKey,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {art} from '../art';
import {Spirit,SvgSpirit} from '../world/Spirit';
import {hero} from '../world/Hero';

const STEPS:readonly {text:Bi;small:Bi}[]=[
 {text:['Eine Krone für jeden!','每个人都有一顶皇冠！'],small:['Holt die gedruckten Kronen und Stifte an den Tisch.','把打印好的皇冠和蜡笔拿到桌上来。']},
 {text:['Jetzt wird geschmückt!','来装饰皇冠吧！'],small:['Malt und klebt am Tisch. Auf dem Bildschirm dürft ihr Edelsteine antippen.','在桌上涂一涂、贴一贴，也可以点屏幕上的宝石。']},
 {text:['Welche Zauberkraft hat deine Krone?','你的皇冠有什么魔法？'],small:['Zeig sie uns! Alle machen mit. Tragen ist freiwillig.','用动作变给大家看！不想戴，拿在手里也可以。']},
];
const GEMS=['💎','💖','⭐','🌸','🌼','🦋'];
const SPOTS:readonly (readonly [number,number])[]=[[200,176],[124,190],[276,190],[84,170],[316,170],[162,214],[238,214],[200,226],[110,222],[290,222],[200,130],[60,118]];
export function CraftGame({s,setS,people,frozen}:GameProps){
 const {l}=useLang();const index=Math.min(s.activityIndex,STEPS.length-1),step=STEPS[index]!;
 const next=()=>{if(index===1)hero.cheer();setS(old=>old.activityIndex>=STEPS.length-1?completeActivity(old,'craft'):{...old,activityIndex:old.activityIndex+1});};
 return <GameShell title={l('Die Kronenwerkstatt','魔法皇冠工坊')} step={index} steps={STEPS.length} className="craft-game"
  say={<><Say text={step.text} small={step.small}>{index<2&&<ParentTip>{index===0?<p>{l('Seite 1 und 2 pro Person drucken, die Vorbereitungsseite nur einmal.','每人打印前两页，成人准备页只需一份。')}</p>:<p>{l('Wachsmaler, Klebestift, große Papiersticker. Scheren bleiben bei den Erwachsenen.','准备蜡笔、胶棒和大贴纸。剪刀由大人使用。')}</p>}</ParentTip>}</Say>{index===1&&<Roles people={people} roles={{small:['Mit Mama Farben aussuchen','和妈妈一起挑颜色'],star:['Eine Krone, wie nur ihr sie erfindet','做一顶世上独一无二的皇冠'],big:['Entwerft ein Geheimzeichen','设计一个秘密记号']}}/>}{index===2&&<StarGivers s={s} setS={setS} people={people} frozen={frozen} roundKey={recordKey(s,'crown')}/>}</>}
  actions={<>{index===0&&<a className="btn soft" href={`${import.meta.env.BASE_URL}Unicorn-Crown-Craft-Kit.pdf`} target="_blank" rel="noreferrer">{l('Vorlage drucken','打印皇冠模板')}</a>}<button type="button" className="btn big" onClick={next}>{index===0?l('Wir haben alles!','都准备好啦！'):index===1?l('Fertig! Aufsetzen','做好啦！戴上'):l('Weiter fliegen','继续飞')} →</button></>}>
  <div className={`crown-toy step-${index}`}>
   <svg viewBox="0 0 400 280" role="img" aria-label={l('Unsere Zauberkrone','我们的魔法皇冠')}>
    <image href={art('crown')} width="400" height="280"/>
    {s.crownGems.map((g,i)=>{const [x,y]=SPOTS[i%SPOTS.length]!;return <SvgSpirit key={i} icon={g} x={x} y={y} size={34}/>;})}
   </svg>
   {index===1&&<div className="tray">{GEMS.map(g=><button type="button" key={g} className="tray-item" disabled={s.crownGems.length>=SPOTS.length} aria-label={g} onClick={()=>{sfx.star(s.crownGems.length);setS(old=>({...old,crownGems:[...old.crownGems,g]}));}}><Spirit icon={g}/></button>)}</div>}
  </div>
 </GameShell>;
}

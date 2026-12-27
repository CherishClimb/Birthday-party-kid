import {useState} from 'react';
import {completeActivity,type Bi} from '../game/session';
import {toppings} from '../game/content';
import {GameShell,Roles,Say,type GameProps} from '../app/parts';
import {useLang} from '../app/lang';
import {sfx} from '../audio/sfx';
import {hero} from '../world/Hero';
import {CakeArt} from '../world/CakeArt';
import {Spirit} from '../world/Spirit';
import {rain} from '../world/magic';

export function CakeGame({s,setS,people}:GameProps){
 const {l,t}=useLang();const n=s.cakeDecorations.length;const [line,setLine]=useState<Bi|null>(null);
 return <GameShell title={l('Der Zauberkuchen','会下雨的魔法蛋糕')} className="cake-game"
  say={<><Say text={line??['Was soll vom Himmel regnen?','让什么从天上掉下来？']}/>{!line&&<Roles people={people} roles={{small:['Hochgehoben fangen','大人举高高，接一接'],star:['Du bestimmst, was regnet','你来决定下什么雨'],big:['Fang mit nur einer Hand','只用一只手接']}}/>}</>}
  actions={<button type="button" className={`btn big ${n?'':'soft'}`} onClick={()=>{hero.cheer();setS(old=>completeActivity(old,'cake'));}}>{l('Fertig!','蛋糕完成啦！')} →</button>}>
  <div className="cake-toy"><CakeArt toppings={s.cakeDecorations} label={l('Unser Geburtstagskuchen','我们的生日蛋糕')}/>
   <div className="tray">{toppings.map(x=><button type="button" key={x.icon} className="tray-item" disabled={n>=12} aria-label={t(x.name)} onClick={()=>{sfx.magic();rain(x.icon);setLine(x.text);setS(old=>({...old,cakeDecorations:[...old.cakeDecorations,x.icon]}));}}><Spirit icon={x.icon}/></button>)}</div></div>
 </GameShell>;
}

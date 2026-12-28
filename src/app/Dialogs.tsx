import type {Dispatch,SetStateAction} from 'react';
import {challengeInfo,challengeList} from '../game/challenges';
import {DEFAULT_PROGRAM,dances,type Age,type Challenge,type Person,type Session} from '../game/session';
import {Avatar} from '../world/Unicorn';
import {Landmark} from '../world/Landmark';
import {Spirit} from '../world/Spirit';
import {Star} from './Icon';
import {starCount} from './parts';
import {personName,type Settings} from './settings';
import {useLang} from './lang';

type SetOpts=Dispatch<SetStateAction<Settings>>;
export type StartMode='adventure'|'dance'|'short'|number;

export function ProgramPicker({opts,setOpts,onStart}:{opts:Settings;setOpts:SetOpts;onStart:()=>void}){
 const {l,t}=useLang(),n=opts.program.length;
 const set=(program:Challenge[])=>setOpts(old=>({...old,program}));
 return <div className="program"><p>{l('Das Einhorn läuft diese Stationen der Reihe nach ab und kommt am Geburtstagsschloss an.','独角兽会按顺序飞过选好的每一站，最后到达生日城堡。')}</p>
  <div className="chips"><button className="chip" onClick={()=>set([...DEFAULT_PROGRAM])}>{l('Empfohlen','推荐路线')}</button><button className="chip" onClick={()=>set(challengeList.map(c=>c.id))}>{l('Alle','全选')}</button><button className="chip" onClick={()=>set([])}>{l('Leeren','清空')}</button></div>
  <div className="program-grid">{challengeList.map(c=>{const at=opts.program.indexOf(c.id);return <button key={c.id} role="checkbox" aria-checked={at>=0} className={`program-card ${at>=0?'on':''}`} onClick={()=>set(challengeList.filter(x=>x.id===c.id?at<0:opts.program.includes(x.id)).map(x=>x.id))}><span className="thumb"><Landmark land={c.id}/></span><b>{t(c.name)}</b><small>{t(c.story)}</small>{at>=0&&<i>{at+1}</i>}</button>;})}</div>
  <button className="btn big" disabled={!n} onClick={onStart}>{l(`Los! ${n} Stationen`,`出发！共${n}站`)}</button></div>;
}

export function Roster({opts,setOpts}:{opts:Settings;setOpts:SetOpts}){
 const {l,zh}=useLang();
 const add=(age:Age)=>setOpts(old=>({...old,people:[...old.people,{id:crypto.randomUUID(),name:'',kind:age==='adult'?'adult':'child',age,leader:age===6,color:old.people.length%8}]}));
 const update=(id:string,patch:Partial<Person>)=>setOpts(old=>({...old,people:old.people.map(p=>p.id===id?{...p,...patch}:p),...(id===old.birthdayId&&patch.name!==undefined?{name:patch.name}:{})}));
 const choose=(id:string)=>setOpts(old=>{const p=old.people.find(x=>x.id===id);return {...old,birthdayId:id,name:p?.name.trim()||old.name,people:old.people.map(x=>x.id===id&&old.shy?{...x,leader:false}:x)};});
 return <div className="roster"><p>{l('Jeder Gast bekommt ein eigenes Bild. Tippt darauf, um die Farbe zu ändern, und markiert das Geburtstagskind mit der Torte.','每位客人都有自己的小画像，点一下可以换颜色。用蛋糕标记今天的小寿星。')}</p>
  {opts.people.map((p,i)=><div className={`roster-row ${p.id===opts.birthdayId?'star':''}`} key={p.id}>
   <button className="roster-avatar" aria-label={l(`Farbe für ${personName(p,opts.people,false)} ändern`,`更换${personName(p,opts.people,true)}的颜色`)} onClick={()=>update(p.id,{color:(p.color+1)%8})}><Avatar color={p.color} crown={p.id===opts.birthdayId}/></button>
   <input aria-label={l(`Name ${i+1}`,`第${i+1}位的名字`)} placeholder={personName(p,opts.people,zh)} value={p.name} maxLength={24} onChange={e=>update(p.id,{name:e.target.value})}/>
   <select aria-label={l(`Alter ${i+1}`,`第${i+1}位的年龄`)} value={p.age} onChange={e=>{const age=e.target.value==='adult'?'adult':Number(e.target.value) as Age;update(p.id,{age,kind:age==='adult'?'adult':'child',leader:age===6?true:age==='adult'?false:p.leader});}}><option value="2">{l('2 Jahre','2岁')}</option><option value="4">{l('4 Jahre','4岁')}</option><option value="6">{l('6 Jahre','6岁')}</option><option value="adult">{l('Erwachsen','大人')}</option></select>
   <button className={`mark ${p.id===opts.birthdayId?'on':''}`} aria-pressed={p.id===opts.birthdayId} title={l('Geburtstagskind','小寿星')} aria-label={l(`${personName(p,opts.people,false)} hat Geburtstag`,`${personName(p,opts.people,true)}是小寿星`)} onClick={()=>choose(p.id===opts.birthdayId?'':p.id)}><Spirit icon="🎂"/></button>
   {p.kind==='child'?<button className={`mark ${p.leader?'on':''}`} aria-pressed={p.leader} title={l('Tanzchef','领舞小队长')} aria-label={l(`${personName(p,opts.people,false)} tanzt vor`,`${personName(p,opts.people,true)}当领舞小队长`)} onClick={()=>update(p.id,{leader:!p.leader})}><Star/></button>:<span/>}
   <button className="mark" aria-label={l(`${personName(p,opts.people,false)} entfernen`,`移除${personName(p,opts.people,true)}`)} onClick={()=>setOpts(old=>({...old,people:old.people.filter(x=>x.id!==p.id),birthdayId:old.birthdayId===p.id?'':old.birthdayId}))}>×</button></div>)}
  <div className="chips">{([[2,'+ 2 Jahre','+ 2岁'],[4,'+ 4 Jahre','+ 4岁'],[6,'+ 6 Jahre','+ 6岁'],['adult','+ Erwachsene','+ 大人']] as const).map(([age,de,cn])=><button key={age} className="chip" disabled={opts.people.length>=20} onClick={()=>add(age)}>{l(de,cn)}</button>)}</div>
  <p className="fine">{l('Torte: Geburtstagskind','蛋糕：小寿星')} · {l('Stern: tanzt freiwillig vor','星星：愿意领舞')}</p>
  <label className="field">{l('Name auf der Geburtstagskarte','生日城堡上的名字')}<input maxLength={24} value={opts.name} onChange={e=>setOpts(old=>({...old,name:e.target.value}))}/></label></div>;
}

export function MapDialog({s,people,onGo,onCastle}:{s:Session;people:Person[];onGo:(id:Challenge)=>void;onCastle:()=>void}){
 const {l,t,zh}=useLang();
 return <div className="map"><div className="program-grid">{s.playlist.map((id,i)=>{const c=challengeInfo(id),done=s.completed.includes(id);return <button key={id} className={`program-card ${done?'on':''}`} onClick={()=>onGo(id)}><span className="thumb"><Landmark land={id}/></span><b>{t(c.name)}</b><small>{done?l('Geschafft! Noch mal?','完成啦！再玩一次？'):l(`Station ${i+1}`,`第${i+1}站`)}</small>{done&&<i>✓</i>}</button>;})}
  <button className="program-card castle" onClick={onCastle}><span className="thumb"><Landmark land="finale"/></span><b>{l('Geburtstagsschloss','生日城堡')}</b><small>{l('Direkt zur Feier','直接去庆祝')}</small></button></div>
  {people.length>0&&<div className="chips stars">{people.filter(p=>p.kind==='child').map((p,i)=><span className="chip" key={p.id}><Avatar id={p.id} color={p.color}/>{personName(p,people,zh)} <Star/>{starCount(s,p.id)}</span>)}</div>}</div>;
}

export function QuickPicker({onStart}:{onStart:(mode:StartMode)=>void}){
 const {l,t}=useLang();
 return <div className="quick">{dances.map((d,i)=><button className="program-card" key={d.id} onClick={()=>onStart(i)}><span className="thumb"><Landmark land={challengeList.find(c=>c.danceIndex===i)!.id}/></span><b>{t(d.title)}</b></button>)}<button className="btn" onClick={()=>onStart('dance')}>{l('Beide Tänze','两支舞连着跳')}</button></div>;
}

export function HowTo(){
 const {l}=useLang();
 const steps=[['🌸',l('Das Einhorn fliegt von Spiel zu Spiel. Tippen lässt sie höher steigen und Blüten fangen.','独角兽从一个游戏飞到下一个。点屏幕，她就飞高，去接花瓣。')],['🍄',l('Die Figuren machen alles vor: Sucht die Zahl 2, 4 oder 6 und macht es genauso.','屏幕上的小人会示范：找到自己的数字2、4或6，跟着做就行。')],['🍓',l('Jedes Kind füttert und schmückt sein eigenes Einhorn. Es begleitet das Kind bis zum Schluss.','每个孩子喂养、打扮一只自己的独角兽，它会一直陪到最后。')],['⭐',l('Der Spielleiter vergibt die Sterne: für richtige Antworten und fürs Mittanzen. Oben rechts geht das jederzeit.','星星由主持人来发：答对的、一起跳舞的都能得到。点右上角的星星，随时都能发。')],['🏰',l('Am Schloss warten Lied, Kerzen, Glückwünsche und ein Brief.','到达城堡后，有生日歌、吹蜡烛、祝福和一封信。')]] as const;
 const food=l('Echte Beeren zum Spiel? Bitte Allergien prüfen und klein schneiden, keine ganzen Trauben oder Nüsse für die Kleinen.','想配真的水果？请先确认过敏，并切成小块；小宝宝不要吃整颗葡萄和坚果。');
 return <div className="how">{steps.map(([icon,text])=><p key={icon}><span><Spirit icon={icon}/></span>{text}</p>)}<p className="fine">{food}</p></div>;
}

export function SettingsPanel({opts,setOpts,music,inGame,onGuests,onCastle,onHome}:{opts:Settings;setOpts:SetOpts;music:{testing:boolean;setTesting:(v:boolean)=>void;choose:(f:File|undefined)=>void;fileName:string};inGame:boolean;onGuests:()=>void;onCastle:()=>void;onHome:()=>void}){
 const {l}=useLang();
 const toggle=(key:'bilingual'|'explain'|'aloud'|'short'|'reduced'|'seated'|'shy',label:string)=><label className="toggle"><input type="checkbox" checked={opts[key]} onChange={e=>setOpts(old=>({...old,[key]:e.target.checked}))}/><span/>{label}</label>;
 return <div className="settings">
  <label className="field">{l('Sprache','语言')}<select value={opts.zh?'zh':'de'} onChange={e=>setOpts(old=>({...old,zh:e.target.value==='zh'}))}><option value="de">Deutsch</option><option value="zh">中文</option></select></label>
  {toggle('explain',l('Erklärungen im Spiel','游戏里显示说明'))}
  {opts.explain&&toggle('aloud',l('Erklärungen vorlesen','把说明读出来'))}
  {toggle('bilingual',l('Beide Sprachen zeigen','同时显示中德双语'))}
  <button className="btn soft" onClick={onGuests}>{l('Gäste & Geburtstagskind','客人和小寿星')}</button>
  {toggle('shy',l('Geburtstagskind ist schüchtern','小寿星有点害羞'))}
  {opts.shy&&<p className="fine">{l('Fragt lieber „Wer mag helfen?“, statt sie vor allen aufzurufen. Einen Knopf drücken oder zuschauen ist auch Mitmachen.','问一句“谁愿意帮忙？”就好，不必在大家面前点名。按个按钮、看一看，也是参与。')}</p>}
  {toggle('short',l('Kürzere Runden','每个游戏玩短一点'))}
  {toggle('seated',l('Tanzen im Sitzen zeigen','显示坐着跳的动作'))}
  {toggle('reduced',l('Weniger Bewegung','减少画面动态'))}
  <label className="field">{l('Lautstärke','音量')}<input type="range" min="0" max="1" step=".05" value={opts.volume} onChange={e=>setOpts(old=>({...old,volume:Number(e.target.value)}))}/></label>
  <div className="chips"><button className="chip" onClick={()=>{setOpts(old=>({...old,muted:false}));music.setTesting(!music.testing);}}>{music.testing?l('Stopp','停止试听'):l('♫ Musik testen','♫ 试听音乐')}</button><label className="chip file">{music.fileName||l('Eigene Musik wählen','选择本机音乐')}<input type="file" accept="audio/*" onChange={e=>{setOpts(old=>({...old,muted:false}));music.choose(e.target.files?.[0]);}}/></label></div>
  <p className="fine">{l('Alles bleibt auf diesem Gerät. Kein Konto, keine Kamera.','所有内容只保存在本机，不需要账号或摄像头。')}</p>
  {inGame&&<div className="chips"><button className="btn soft" onClick={onCastle}>{l('Direkt zur Feier','直接去生日庆祝')}</button><button className="btn soft" onClick={onHome}>{l('Neu beginnen','回到首页重新开始')}</button></div>}
 </div>;
}

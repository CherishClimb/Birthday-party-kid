import {useEffect,useMemo,useRef,useState} from 'react';
import {registerSW} from 'virtual:pwa-register';
import {PAUSABLE,SAVE,activeCue,dances,empty,restore,skipStop,start,startAdventure,type Bi,type Session} from '../game/session';
import {arrive,challengeInfo,openChallenge} from '../game/challenges';
import {World,camera} from '../world/World';
import {Hero,type HeroPlace} from '../world/Hero';
import {MagicCanvas} from '../world/magic';
import {RunScene} from '../world/RunScene';
import {Trail} from '../world/Trail';
import type {LandId} from '../world/lands';
import {SoundGame} from '../games/SoundGame';
import {HuntGame} from '../games/HuntGame';
import {CraftGame} from '../games/CraftGame';
import {SnackGame} from '../games/SnackGame';
import {WheelGame} from '../games/WheelGame';
import {RideGame} from '../games/RideGame';
import {DanceGame,type Mood} from '../games/DanceGame';
import {hush} from '../audio/speech';
import {band,type Track} from '../audio/band';
import {Herd} from '../world/Foal';
import {Finale} from '../finale/Finale';
import {HowTo,MapDialog,ProgramPicker,QuickPicker,Roster,SettingsPanel,type StartMode} from './Dialogs';
import {Icon} from './Icon';
import {StarBank} from './StarBank';
import {LangProvider,makeLang} from './lang';
import {SETTINGS,initialSettings} from './settings';
import {useMusic} from './useMusic';

type Modal='settings'|'how'|'quick'|'party'|'program'|'map';
const read=(key:string)=>{try{return localStorage.getItem(key);}catch{return null;}};
const save=(key:string,value:unknown)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
/** Which music plays on each screen, and how loud; the listening game stays silent. */
function score(s:Session,finaleMusic:boolean,mood:Mood):{track:Track|'groove';level:number}{
 if(mood)return mood;
 switch(s.screen){
  case 'run':return {track:'groove',level:.55};case 'wheel':return {track:'groove',level:.35};
  case 'snack':case 'craft':return {track:'feed',level:.55};
  case 'hunt':return {track:'story-gallop',level:.5};case 'ride':return {track:'story-drift',level:.4};
  case 'play':{const track=dances[s.order[s.index]??0]!.id==='leaders'?'freeze':'mirror';return {track,level:s.phase==='dance'?(activeCue(s).move==='freeze'?0:1):s.phase==='settle'?.7:.25};}
  case 'finale':return {track:'groove',level:finaleMusic?.3:0};default:return {track:'groove',level:0};
 }
}

export function App(){
 const [s,setS]=useState<Session>(()=>restore(read(SAVE)));
 const [opts,setOpts]=useState(initialSettings);
 const [modal,setModal]=useState<Modal|null>(null),[pending,setPending]=useState<StartMode|null>(null);
 const [offline,setOffline]=useState(false),[finaleMusic,setFinaleMusic]=useState(true),[flying,setFlying]=useState(false);
 const [mood,setMood]=useState<Mood>(null);
 const [land,setLand]=useState<LandId>(()=>s.screen==='finale'?'finale':s.currentChallenge??'home');
 const [landmark,setLandmark]=useState<'leaving'|'away'|'coming'|'here'>(s.screen==='run'?'away':'here');
 const dialog=useRef<HTMLDialogElement>(null),pausedBefore=useRef(false);
 const lang=useMemo(()=>makeLang(opts.zh,opts.bilingual,opts.explain,opts.aloud),[opts.zh,opts.bilingual,opts.explain,opts.aloud]);const {l,t}=lang;
 const playing=PAUSABLE.includes(s.screen),frozen=s.paused||modal!==null;
 const tune=score(s,finaleMusic,mood);
 const music=useMusic({track:tune.track,level:frozen&&s.screen!=='finale'?0:tune.level,volume:opts.volume,muted:opts.muted});

 useEffect(()=>{registerSW({onOfflineReady(){setOffline(true);}});},[]);
 useEffect(()=>save(SAVE,s),[s]);
 useEffect(()=>{if(opts.muted||!opts.explain||!opts.aloud||frozen)hush();},[opts.muted,opts.explain,opts.aloud,frozen]);
 // Loops are fetched during the flight before they are needed, so the music starts on time.
 useEffect(()=>{if(s.screen==='home'||s.screen==='finale')return;const next=s.screen==='run'?s.playlist[s.runTo]:s.currentChallenge;band.preload(next==='ride'?['story-gallop','story-up','story-dodge','story-drift','story-sneak','story-still','story-party']:next==='leaders'?['freeze']:next==='partners'?['mirror']:next==='hunt'?['story-gallop']:next==='snack'||next==='craft'?['feed']:s.screen==='play'?['freeze','mirror']:[]);},[s.screen,s.runTo]);
 useEffect(()=>{save(SETTINGS,opts);document.documentElement.lang=opts.zh?'zh-CN':'de';document.title=l('Einhorn-Abenteuer · Geburtstagsfest','独角兽大冒险生日会');},[opts]);
 // During a run the scene itself decides when the next land appears.
 useEffect(()=>{
  if(s.screen==='run')return;
  camera.target=0;setLandmark('here');
  setLand(s.screen==='home'?'home':s.screen==='finale'?'finale':s.currentChallenge??(s.screen==='play'?(['leaders','partners'] as const)[s.order[s.index]??0]!:'home'));
 },[s.screen,s.currentChallenge,s.index]);
 useEffect(()=>{
  const hidden=()=>{if(!document.hidden)return;music.stop();music.setTesting(false);setS(old=>PAUSABLE.includes(old.screen)?{...old,paused:true}:old);};
  document.addEventListener('visibilitychange',hidden);return()=>document.removeEventListener('visibilitychange',hidden);
 },[]);
 useEffect(()=>{const d=dialog.current;if(modal&&!d?.open)d?.showModal();if(!modal&&d?.open)d.close();if(d)d.scrollTop=0;},[modal]);

 const open=(kind:Modal)=>{if(!modal)pausedBefore.current=s.paused;setModal(kind);music.setTesting(false);};
 const close=()=>{setModal(null);setPending(null);music.setTesting(false);setS(old=>({...old,paused:PAUSABLE.includes(old.screen)&&pausedBefore.current}));};
 const go=(change:(old:Session)=>Session)=>{pausedBefore.current=false;setModal(null);setPending(null);music.setTesting(false);setS(change);};
 const begin=(mode:StartMode)=>go(()=>mode==='adventure'?startAdventure(opts.program):start(mode==='short',typeof mode==='number'?mode:undefined));
 const requestStart=(mode:StartMode)=>{if(opts.people.length)begin(mode);else{open('party');setPending(mode);}};
 const castle=()=>go(old=>({...old,screen:'finale',currentChallenge:null,paused:false}));
 const reset=()=>go(empty);

 const place:HeroPlace=s.screen==='home'?'home':s.screen==='run'?'run':flying?'fly':s.screen==='play'||s.screen==='sound'||s.screen==='snack'?'offstage':s.screen==='finale'?'finale':'game';
 const crown=s.completed.includes('craft')||(s.screen==='craft'&&s.activityIndex>=2)||s.screen==='finale';
 const destination:LandId=s.playlist[s.runTo]??'finale';
 const stop=s.playlist[s.runTo]?challengeInfo(s.playlist[s.runTo]!):null;
 const game={s,setS,people:opts.people,frozen};
 const titles:Record<Modal,Bi>={program:['Welche Stationen heute?','今天飞去哪几站？'],party:['Wer feiert mit?','谁来参加派对？'],settings:['Einstellungen','家长设置'],quick:['Nur tanzen','只想跳舞'],how:['So geht’s','怎么玩'],map:['Unsere Zauberkarte','我们的魔法地图']};

 return <LangProvider value={lang}><Herd value={s.herd}><div className={`app screen-${s.screen} ${opts.reduced?'calm':''} ${frozen?'frozen':''}`}>
  <World land={land} landmark={landmark} reduced={opts.reduced} page={s.screen!=='run'}/>
  <Hero place={place} running={(flying||s.screen==='run'&&landmark!=='here')&&!frozen} crown={crown} still={opts.reduced||s.paused} label={l('Das Einhorn streicheln','摸摸独角兽')}/>
  <header className="topbar">
   {s.adventure&&s.screen!=='home'?<Trail s={s} travel={s.screen==='run'?(opts.short?8:13):.8}/>:<span className="spacer"/>}
   {s.screen!=='home'&&<StarBank s={s} setS={setS} people={opts.people}/>}
   <div className="tools">
    {playing&&<button className="tool" aria-label={l('Pause','暂停')} onClick={()=>setS(old=>({...old,paused:true}))}><Icon name="pause"/></button>}
    {s.adventure&&<button className="tool" aria-label={l('Karte','地图')} onClick={()=>open('map')}><Icon name="map"/></button>}
    {s.screen!=='home'&&<button className={`tool explain ${opts.explain?'':'off'}`} aria-pressed={opts.explain} aria-label={opts.explain?l('Erklärung ausschalten','关闭说明'):l('Erklärung einschalten','打开说明')} onClick={()=>setOpts(old=>({...old,explain:!old.explain}))}><Icon name={opts.explain?'bubble':'nobubble'}/></button>}
    <button className="tool text" aria-label={l('Zu Chinesisch wechseln','切换到德语')} onClick={()=>setOpts(old=>({...old,zh:!old.zh}))}>{opts.zh?'DE':'中'}</button>
    <button className="tool" aria-pressed={opts.muted} aria-label={opts.muted?l('Ton einschalten','打开声音'):l('Ton ausschalten','关闭声音')} onClick={()=>setOpts(old=>({...old,muted:!old.muted}))}><Icon name={opts.muted?'mute':'sound'}/></button>
    <button className="tool" aria-label={l('Einstellungen','家长设置')} onClick={()=>open('settings')}><Icon name="cog"/></button>
   </div>
  </header>

  {s.screen==='home'&&<main className="home">
   <h1 className="logo"><small>{opts.name.trim()?l(`${opts.name.trim()}s Geburtstag`,`${opts.name.trim()}的生日派对`):l('Geburtstagsparty','生日派对')}</small><span>{l('Einhorn-Abenteuer','独角兽大冒险')}</span></h1>
   <div className="home-actions">
    <div className="chips"><button className="chip" onClick={()=>open('program')}>{l('Stationen','选游戏')}</button><button className="chip" onClick={()=>open('party')}>{l('Gäste','小伙伴')}</button></div>
    <button className="btn giant" onClick={()=>requestStart('adventure')}>{l('Los geht’s!','出发！')}</button>
    <div className="chips"><button className="chip" onClick={()=>open('quick')}>{l('Nur tanzen','只跳舞')}</button><button className="chip" onClick={()=>open('how')}>{l('So geht’s','怎么玩')}</button></div>
    {offline&&<p className="offline">{l('Funktioniert jetzt auch offline','现在离线也能玩')}</p>}</div>
  </main>}
  {s.screen==='run'&&<RunScene key={s.runTo+':'+s.completed.length} destination={destination} frozen={frozen} short={opts.short} reduced={opts.reduced}
   stopName={stop?.name??['Geburtstagsschloss','生日城堡']}
   onLand={setLand} onLandmark={setLandmark} onStar={()=>setS(old=>({...old,sparkles:old.sparkles+1}))} onArrive={()=>setS(arrive)} onSkip={()=>setS(skipStop)}/>}
  {s.screen==='sound'&&<SoundGame {...game} short={opts.short} muted={opts.muted} volume={opts.volume} reduced={opts.reduced} seated={opts.seated} onUnmute={()=>setOpts(old=>({...old,muted:false}))}/>}
  {s.screen==='hunt'&&<HuntGame {...game} muted={opts.muted}/>}
  {s.screen==='craft'&&<CraftGame {...game}/>}
  {s.screen==='snack'&&<SnackGame {...game} muted={opts.muted}/>}
  {s.screen==='wheel'&&<WheelGame {...game} short={opts.short} muted={opts.muted} reduced={opts.reduced} seated={opts.seated} birthdayId={opts.birthdayId} onMood={setMood}/>}
  {s.screen==='ride'&&<RideGame {...game} reduced={opts.reduced} seated={opts.seated} muted={opts.muted} onMood={setMood} onLand={setLand} onLandmark={setLandmark} onFlying={setFlying}/>}
  {s.screen==='play'&&<DanceGame {...game} muted={opts.muted} onMood={setMood} seated={opts.seated} reduced={opts.reduced}/>}
  {s.screen==='finale'&&<Finale s={s} setS={setS} opts={opts} onMusic={setFinaleMusic} onHome={reset} onMore={()=>open('program')}/>}

  {s.paused&&playing&&!modal&&<button className="nap" onClick={()=>setS(old=>({...old,paused:false}))}><span><Icon name="play"/></span><b>{l('Kleine Pause. Tippen zum Weiterspielen!','休息一下，点一点继续玩！')}</b></button>}
  {music.error&&!opts.muted&&!s.paused&&<button className="chip music-note" onClick={()=>open('settings')}>{l('Musik prüfen','音乐没有响，点这里检查')}</button>}
  <MagicCanvas reduced={opts.reduced}/>

  <dialog ref={dialog} className="sheet" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===dialog.current)close();}}>{modal&&<div className="sheet-in">
   <div className="sheet-head"><h2>{t(titles[modal])}</h2><button className="tool" aria-label={l('Schließen','关闭')} onClick={close}><Icon name="close"/></button></div>
   {modal==='program'&&<ProgramPicker opts={opts} setOpts={setOpts} onStart={()=>requestStart('adventure')}/>}
   {modal==='party'&&<><Roster opts={opts} setOpts={setOpts}/><div className="sheet-foot"><button className="btn big" onClick={()=>pending!==null?begin(pending):close()}>{pending!==null?`${opts.people.length?l('Bereit, los!','准备好了，出发！'):l('Ohne Namen starten','先不填，直接出发')}`:l('Fertig','完成')}</button></div></>}
   {modal==='map'&&<MapDialog s={s} people={opts.people} onGo={id=>go(old=>openChallenge(old,id))} onCastle={castle}/>}
   {modal==='quick'&&<QuickPicker onStart={requestStart}/>}
   {modal==='how'&&<HowTo/>}
   {modal==='settings'&&<SettingsPanel opts={opts} setOpts={setOpts} music={music} inGame={s.screen!=='home'} onGuests={()=>open('party')} onCastle={castle} onHome={reset}/>}
  </div>}</dialog>
 </div></Herd></LangProvider>;
}

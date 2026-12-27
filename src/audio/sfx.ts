/** Tiny synthesised sounds: nothing to download, nothing to license, works offline. */
let ctx:AudioContext|null=null,master:GainNode|null=null,level=.7,muted=false;
const audio=()=>{
 if(!ctx){try{ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);}catch{return null;}}
 if(ctx.state==='suspended')void ctx.resume();
 master!.gain.value=muted?0:level*.55;
 return ctx;
};
export function configureSfx(volume:number,isMuted:boolean){level=volume;muted=isMuted;if(master)master.gain.value=muted?0:level*.55;}
function note(freq:number,at=0,length=.35,type:OscillatorType='sine',gain=.3,slideTo?:number,group?:AudioNode){
 const c=audio();if(!c||!master)return;
 const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;
 o.type=type;o.frequency.setValueAtTime(freq,t);if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+length);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+length);
 o.connect(g);g.connect(group??master);o.start(t);o.stop(t+length+.05);
}
const bell=(f:number,at=0,length=.7,gain=.24,group?:AudioNode)=>{note(f,at,length,'sine',gain,undefined,group);note(f*2,at,length*.6,'sine',gain*.35,undefined,group);note(f*3.01,at,length*.3,'sine',gain*.14,undefined,group);};
const SCALE=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51];
export const sfx={
 tap(){note(660,0,.1,'sine',.16,900);},
 jump(){note(300,0,.26,'triangle',.24,760);},
 star(n:number){bell(SCALE[n%SCALE.length]!,0,.5,.22);},
 cheer(){[0,2,4,5].forEach((k,i)=>bell(SCALE[k]!,i*.09,.8,.2));},
 giggle(){[880,1046,932,1174].forEach((f,i)=>note(f,i*.08,.1,'triangle',.16,f*1.12));},
 magic(){for(let i=0;i<9;i++)bell(SCALE[i%8]!*(i>5?2:1),i*.055,.6,.1);},
 arrive(){([[523,0],[659,.13],[784,.26],[1046,.4]] as const).forEach(([f,t])=>{bell(f,t,.9,.24);note(f/2,t,.4,'triangle',.12);});},
 puff(){const c=audio();if(!c||!master)return;const b=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=b;f.type='lowpass';f.frequency.value=900;g.gain.value=.5;n.connect(f);f.connect(g);g.connect(master);n.start();},
 firework(){note(200,0,.35,'sine',.1,1100);for(let i=0;i<5;i++)note(1400+Math.random()*1600,.35+i*.05,.25,'triangle',.05);},
};

/** Happy Birthday (public domain) as a music box. [scale frequency, beats, syllable group] */
const G=392,A=440,B=493.88,C=523.25,D=587.33,E=659.25,F=698.46,HG=783.99;
const SONG:readonly (readonly [number,number,number])[]=[
 [G,.75,0],[G,.25,0],[A,1,0],[G,1,0],[C,1,0],[B,2,0],[G,.75,1],[G,.25,1],[A,1,1],[G,1,1],[D,1,1],[C,2,1],
 [G,.75,2],[G,.25,2],[HG,1,2],[E,1,2],[C,1,2],[B,1,2],[A,2,2],[F,.75,3],[F,.25,3],[E,1,3],[C,1,3],[D,1,3],[C,3,3],
];
const BEAT=.56;
export function playBirthdaySong(onLine:(line:number)=>void,onEnd:()=>void):()=>void{
 const c=audio(),group=c?.createGain();if(group&&master)group.connect(master);
 const timers:number[]=[];let t=.15,line=-1;
 for(const [f,beats,l] of SONG){
  if(l!==line){line=l;const now=l;timers.push(window.setTimeout(()=>onLine(now),t*1000));}
  bell(f,t,Math.max(.7,beats*BEAT*1.5),.3,group);if(beats>=1)note(f/2,t,beats*BEAT,'triangle',.1,undefined,group);
  t+=beats*BEAT;
 }
 timers.push(window.setTimeout(onEnd,t*1000+200));
 return()=>{timers.forEach(clearTimeout);if(group)group.gain.value=0;};
}

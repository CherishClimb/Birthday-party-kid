/** Plays the seamless loops for the movement games. Stopping is immediate, so "music off" really means freeze. */
const LENGTH={freeze:32,mirror:30,feed:22.857156,'story-gallop':10.434781,'story-up':7.619063,'story-dodge':7.272719,'story-drift':12,'story-sneak':9.230781,'story-still':10,'story-party':15} as const;
export type Track=keyof typeof LENGTH;
/** Seconds per beat: the figures on screen dance in time. */
export const BEAT:Record<Track,number>={freeze:.5,mirror:.625,feed:.714,'story-gallop':.435,'story-up':.476,'story-dodge':.4545,'story-drift':1,'story-sneak':.577,'story-still':1,'story-party':.469};
const LEAD=.29; // every file carries a little of its own end in front, so the loop never clicks
let ctx:AudioContext|null=null;
const files=new Map<Track,Promise<AudioBuffer>>(),places=new Map<Track,number>();
let now:{track:Track;src:AudioBufferSourceNode;gain:GainNode;from:number;at:number}|null=null,wish:Track|null=null,loud=0;
const context=()=>{ctx??=new AudioContext();if(ctx.state==='suspended')void ctx.resume();return ctx;};
const load=(track:Track)=>{
 let f=files.get(track);
 if(!f){f=fetch(`${import.meta.env.BASE_URL}audio/${track}.mp3`).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.arrayBuffer();}).then(b=>context().decodeAudioData(b));f.catch(()=>files.delete(track));files.set(track,f);}
 return f;
};
function halt(fade:number){
 if(!now||!ctx)return;const {track,src,gain,from,at}=now,t=ctx.currentTime;
 places.set(track,(from+t-at)%LENGTH[track]);
 gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(0,t+fade);src.stop(t+fade+.02);now=null;
}
export const band={
 preload(tracks:readonly Track[]){for(const t of tracks)void load(t).catch(()=>{});},
 play(track:Track,volume:number){
  loud=volume;wish=track;
  if(now?.track===track){now.gain.gain.setTargetAtTime(volume,context().currentTime,.08);return;}
  halt(.35);
  void load(track).then(buffer=>{
   if(wish!==track||now)return;const c=context(),src=c.createBufferSource(),gain=c.createGain(),bar=BEAT[track]*(track==='mirror'?3:4);
   src.buffer=buffer;src.loop=true;src.loopStart=LEAD;src.loopEnd=LEAD+LENGTH[track];
   // After a stop the song goes on at the start of a bar, where dancing feels right.
   const from=(Math.round((places.get(track)??0)/bar)*bar)%LENGTH[track];
   gain.gain.setValueAtTime(0,c.currentTime);gain.gain.linearRampToValueAtTime(loud,c.currentTime+.06);
   src.connect(gain);gain.connect(c.destination);src.start(0,LEAD+from);now={track,src,gain,from,at:c.currentTime};
  }).catch(()=>{});
 },
 stop(){wish=null;halt(.03);},
};

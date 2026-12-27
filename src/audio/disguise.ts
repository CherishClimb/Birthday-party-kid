/** The tree stump garbles every sound: backwards, much too slow or much too fast. */
export type Trick={rate:number;reverse:boolean};
let ctx:AudioContext|null=null;const cache=new Map<string,Promise<AudioBuffer>>();
export function playDisguised(url:string,trick:Trick,volume:number,onEnd:()=>void,onError:()=>void):()=>void{
 let node:AudioBufferSourceNode|null=null,stopped=false;
 try{ctx??=new AudioContext();void ctx.resume();}catch{onError();return()=>{};}
 const audio=ctx;
 if(!cache.has(url))cache.set(url,fetch(url).then(r=>{if(!r.ok)throw new Error('sound');return r.arrayBuffer();}).then(b=>audio.decodeAudioData(b)));
 cache.get(url)!.then(clear=>{
  if(stopped)return;
  const n=Math.min(clear.length,Math.round(clear.sampleRate*6)),buffer=audio.createBuffer(1,n,clear.sampleRate),out=buffer.getChannelData(0),src=clear.getChannelData(0);
  for(let i=0;i<n;i++)out[i]=src[trick.reverse?n-1-i:i]!;
  node=audio.createBufferSource();node.buffer=buffer;node.playbackRate.value=trick.rate;
  const gain=audio.createGain();gain.gain.value=volume;node.connect(gain).connect(audio.destination);node.onended=()=>{if(!stopped)onEnd();};node.start();
 }).catch(()=>{cache.delete(url);if(!stopped)onError();});
 return()=>{stopped=true;try{node?.stop();}catch{}};
}

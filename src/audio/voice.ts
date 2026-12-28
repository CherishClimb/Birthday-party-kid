/** Plays an animal's voice just as it was recorded. Returns a function that stops it. */
let ctx:AudioContext|null=null;const cache=new Map<string,Promise<AudioBuffer>>();
export function playVoice(name:string,volume:number,onEnd:()=>void=()=>{},onError:()=>void=()=>{}):()=>void{
 let node:AudioBufferSourceNode|null=null,stopped=false;
 try{ctx??=new AudioContext();void ctx.resume();}catch{onError();return()=>{};}
 const audio=ctx;
 if(!cache.has(name))cache.set(name,fetch(`${import.meta.env.BASE_URL}sounds/${name}.mp3`).then(r=>{if(!r.ok)throw new Error('sound');return r.arrayBuffer();}).then(b=>audio.decodeAudioData(b)));
 cache.get(name)!.then(buffer=>{
  if(stopped)return;
  node=audio.createBufferSource();node.buffer=buffer;const gain=audio.createGain();gain.gain.value=volume;node.connect(gain).connect(audio.destination);
  node.onended=()=>{if(!stopped)onEnd();};node.start();
 }).catch(()=>{cache.delete(name);if(!stopped)onError();});
 return()=>{stopped=true;try{node?.stop();}catch{}};
}

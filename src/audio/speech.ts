import {useEffect,useState} from 'react';

/** Reads a line aloud. Only voices installed on this device are used, so names never leave it. */
const supported=typeof window!=='undefined'&&'speechSynthesis' in window;
const voiceFor=(zh:boolean)=>supported?speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().replace('_','-').startsWith(zh?'zh':'de')):undefined;
export function useVoice(zh:boolean){
 const [ready,setReady]=useState(()=>!!voiceFor(zh));
 useEffect(()=>{
  if(!supported)return;
  const check=()=>setReady(!!voiceFor(zh));
  check();speechSynthesis.addEventListener('voiceschanged',check);
  return()=>{speechSynthesis.removeEventListener('voiceschanged',check);speechSynthesis.cancel();};
 },[zh]);
 return ready;
}
export function speak(text:string,zh:boolean){
 const voice=voiceFor(zh);if(!voice)return;
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.92;u.pitch=1.25;
 speechSynthesis.speak(u);
}

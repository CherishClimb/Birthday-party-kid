import {useEffect,useRef,useState} from 'react';
import {configureSfx} from '../audio/sfx';

/** The background groove. `level` 0 means silence; the parent volume is applied on top. */
export function useMusic({level,volume,muted}:{level:number;volume:number;muted:boolean}){
 const audio=useRef<HTMLAudioElement|null>(null),url=useRef<string|null>(null);
 const [testing,setTesting]=useState(false),[error,setError]=useState(false),[fileName,setFileName]=useState('');
 useEffect(()=>{
  const a=new Audio(`${import.meta.env.BASE_URL}audio/einhorn-groove.mp3`);
  a.loop=true;a.preload='auto';a.onerror=()=>setError(true);audio.current=a;
  return()=>{a.pause();a.onerror=null;if(url.current)URL.revokeObjectURL(url.current);};
 },[]);
 const play=()=>{void audio.current?.play().then(()=>setError(false)).catch((e:DOMException)=>{if(e.name!=='AbortError')setError(true);});};
 const wanted=(level>0||testing)&&!muted;
 useEffect(()=>{
  const a=audio.current;if(!a)return;
  a.volume=volume*(testing?1:level);
  if(wanted)play();else a.pause();
 },[wanted,level,volume,testing]);
 useEffect(()=>configureSfx(volume,muted),[volume,muted]);
 const choose=(file:File|undefined)=>{
  const a=audio.current;if(!file||!a)return;
  a.pause();if(url.current)URL.revokeObjectURL(url.current);
  url.current=URL.createObjectURL(file);a.src=url.current;a.load();
  setFileName(file.name);setError(false);setTesting(true);
 };
 return {error,testing,setTesting,choose,fileName,stop:()=>audio.current?.pause()};
}

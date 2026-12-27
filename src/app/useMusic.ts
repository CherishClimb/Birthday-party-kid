import {useEffect,useRef,useState} from 'react';
import {band,type Track} from '../audio/band';
import {configureSfx} from '../audio/sfx';

/** Flying music is a normal file; each movement game has its own loop. A family's own song also plays for the two dances.
 *  `level` 0 means silence; the parent volume is applied on top. */
export function useMusic({level,volume,muted,track}:{level:number;volume:number;muted:boolean;track:Track|'groove'}){
 const audio=useRef<HTMLAudioElement|null>(null),url=useRef<string|null>(null);
 const [testing,setTesting]=useState(false),[error,setError]=useState(false),[fileName,setFileName]=useState('');
 useEffect(()=>{
  const a=new Audio(`${import.meta.env.BASE_URL}audio/einhorn-groove.mp3`);
  a.loop=true;a.preload='auto';a.onerror=()=>setError(true);audio.current=a;
  return()=>{a.pause();a.onerror=null;band.stop();if(url.current)URL.revokeObjectURL(url.current);};
 },[]);
 const play=()=>{void audio.current?.play().then(()=>setError(false)).catch((e:DOMException)=>{if(e.name!=='AbortError')setError(true);});};
 const file=testing||track==='groove'||!!fileName&&(track==='freeze'||track==='mirror');
 const wanted=(level>0||testing)&&!muted;
 useEffect(()=>{
  const a=audio.current;if(!a)return;
  a.volume=volume*(testing?1:level);
  if(wanted&&file)play();else a.pause();
  if(wanted&&!file)band.play(track as Track,volume*level);else band.stop();
 },[wanted,level,volume,testing,file,track]);
 useEffect(()=>configureSfx(volume,muted),[volume,muted]);
 const choose=(f:File|undefined)=>{
  const a=audio.current;if(!f||!a)return;
  a.pause();if(url.current)URL.revokeObjectURL(url.current);
  url.current=URL.createObjectURL(f);a.src=url.current;a.load();
  setFileName(f.name);setError(false);setTesting(true);
 };
 return {error,testing,setTesting,choose,fileName,stop:()=>{audio.current?.pause();band.stop();}};
}

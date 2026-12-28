/** Reads a line aloud. Only voices installed on this device are used, so names never leave it. */
const supported=typeof window!=='undefined'&&'speechSynthesis' in window;
const voiceFor=(zh:boolean)=>supported?speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().replace('_','-').startsWith(zh?'zh':'de')):undefined;
export const hush=()=>{if(supported)speechSynthesis.cancel();};
/** Says the lines one after the other, each in its own language; a new call replaces whatever is still being said. */
export function speak(lines:readonly {text:string;zh:boolean}[]){
 if(!supported)return;speechSynthesis.cancel();
 for(const {text,zh} of lines){
  const voice=voiceFor(zh);if(!voice)continue;
  const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.95;u.pitch=1.25;speechSynthesis.speak(u);
 }
}

import {memo} from 'react';
import {art} from '../art';

/** Things that exist as paintings; everything else is drawn as a figure of rose and gold light. */
const PAINTED:Record<string,string>={'🍓':'strawberry','🫐':'blueberry','🌼':'daisy','🌸':'blossom','🍪':'biscuit','🍒':'cherry','🍌':'banana','🧁':'muffin','🍎':'apple','⭐':'star','🦋':'butterfly','👑':'crown','🎂':'cake','🏰':'castle',grass:'grass',pear:'pear',cranberry:'cranberry',raisin:'raisin',leaf:'leaf',bow:'bow',crystal:'crystal'};
const cache=new Map<string,string>();
/** The goose is a young emoji; older devices show a swan instead of an empty box. */
const sketch=(icon:string)=>{const cv=document.createElement('canvas');cv.width=cv.height=24;const c=cv.getContext('2d',{willReadFrequently:true})!;c.font='18px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.fillText(icon,1,19);return c.getImageData(0,0,24,24).data.join();};
const known=(icon:string)=>icon==='🪿'&&sketch(icon)===sketch('\u{1FAFF}')?'🦢':icon;
const RAMP=[[122,58,92],[190,96,126],[238,160,172],[255,222,196],[255,250,236]] as const;
export function picture(icon:string):string{
 if(PAINTED[icon])return art(PAINTED[icon]);
 const old=cache.get(icon);if(old)return old;
 const n=256,cv=document.createElement('canvas');cv.width=cv.height=n;const c=cv.getContext('2d',{willReadFrequently:true})!;
 c.font='190px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(known(icon),n/2,n/2+12);
 const img=c.getImageData(0,0,n,n),d=img.data;let lo=1,hi=0;
 const light=(i:number)=>(d[i]!*.32+d[i+1]!*.56+d[i+2]!*.12)/255;
 for(let i=0;i<d.length;i+=4)if(d[i+3]!>200){const v=light(i);lo=Math.min(lo,v);hi=Math.max(hi,v);}
 const span=Math.max(.25,hi-lo);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4;if(!d[i+3])continue;
  // Brightness becomes light, with soft pigment blooms like a wet wash.
  const wash=Math.sin(x*.041+y*.023)*.05+Math.sin(x*.017-y*.036+2)*.06+(Math.sin(x*12.9898+y*78.233)*43758.5453%1)*.03;
  const v=Math.max(0,Math.min(.999,.16+((light(i)-lo)/span)*.8+wash))*(RAMP.length-1),k=Math.floor(v),f=v-k,a=RAMP[k]!,b=RAMP[k+1]!;
  d[i]=a[0]+(b[0]-a[0])*f;d[i+1]=a[1]+(b[1]-a[1])*f;d[i+2]=a[2]+(b[2]-a[2])*f;
 }
 c.putImageData(img,0,0);const url=cv.toDataURL();cache.set(icon,url);return url;
}
export const Spirit=memo(function Spirit({icon,className=''}:{icon:string;className?:string}){return <img className={`spirit ${className}`} src={picture(icon)} alt="" draggable={false}/>;});
/** The same picture inside an SVG, centred on a point. */
export const SvgSpirit=({icon,x,y,size}:{icon:string;x:number;y:number;size:number})=><image href={picture(icon)} x={x-size/2} y={y-size/2} width={size} height={size} className="topping" style={{transformOrigin:`${x}px ${y}px`}}/>;

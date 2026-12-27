import {useEffect,useRef} from 'react';
import {picture} from './Spirit';

/** One full-screen canvas draws every sparkle, heart, confetti and firework in the game. */
type Kind='star'|'heart'|'confetti'|'dot';
interface Bit{x:number;y:number;vx:number;vy:number;g:number;drag:number;life:number;age:number;size:number;spin:number;rot:number;kind:Kind;color:string;}
const COLORS=['#ffe7b0','#f8cdd2','#fff7ea','#eba6b6','#f4cf8c','#fff1cf'];
const bits:Bit[]=[];let calm=false;
const pick=()=>COLORS[Math.floor(Math.random()*COLORS.length)]!;
const add=(b:Partial<Bit>&{x:number;y:number})=>{if(bits.length<700)bits.push({vx:0,vy:0,g:0,drag:.98,life:1,age:0,size:10,spin:(Math.random()-.5)*6,rot:Math.random()*6,kind:'star',color:pick(),...b});};
export const magic={
 setCalm(v:boolean){calm=v;},
 burst(x:number,y:number,n=14,kind:Kind='star',power=1){
  for(let i=0;i<(calm?Math.min(n,4):n);i++){const a=Math.random()*Math.PI*2,v=(90+Math.random()*260)*power;add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:320,kind,size:7+Math.random()*11,life:.7+Math.random()*.6});}
 },
 trail(x:number,y:number){if(!calm)add({x:x+(Math.random()-.5)*34,y:y+(Math.random()-.5)*60,vx:-90-Math.random()*120,vy:-10+Math.random()*50,g:30,size:5+Math.random()*9,life:.8+Math.random()*.5});},
 confetti(n=130){
  const w=innerWidth;for(let i=0;i<(calm?18:n);i++)add({x:Math.random()*w,y:-20-Math.random()*innerHeight*.5,vx:(Math.random()-.5)*90,vy:50+Math.random()*90,g:16,drag:.995,kind:Math.random()<.16?'star':'confetti',size:9+Math.random()*9,life:5+Math.random()*3});
 },
 firework(x:number,y:number,color=pick()){
  const n=calm?8:46;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,v=(i%2?250:170)+Math.random()*30;add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:90,drag:.965,kind:i%2?'star':'dot',color:i%5===0?'#fff':color,size:i%2?11:6,life:1.3+Math.random()*.5});}
 },
};
const starPath=(c:CanvasRenderingContext2D,r:number)=>{c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.15:i%4?r*.6:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fill();};
const heartPath=(c:CanvasRenderingContext2D,r:number)=>{c.beginPath();c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.5,-r*.2,-r*.8,-r*1.2,0,-r*.4);c.bezierCurveTo(r*.8,-r*1.2,r*1.5,-r*.2,0,r*.9);c.fill();};

/** A shower of one picture: strawberries, stars, whatever the children just chose. */
export function rain(icon:string,n=20){
 for(let i=0;i<(calm?5:n);i++){
  const el=document.createElement('img');el.className='rain';el.alt='';el.src=picture(icon);el.style.left=`${(i*61+Math.random()*30)%100}%`;el.style.width=`${5+Math.random()*6}vh`;document.body.append(el);
  const drift=(Math.random()-.5)*160;
  el.animate([{transform:'translateY(-18vh) rotate(0)'},{transform:`translate(${drift}px,114vh) rotate(${drift*2.4}deg)`}],{duration:2600+Math.random()*2000,delay:Math.random()*1200,easing:'cubic-bezier(.4,.1,.8,.8)',fill:'both'}).onfinish=()=>el.remove();
 }
}
export function MagicCanvas({reduced}:{reduced:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>magic.setCalm(reduced),[reduced]);
 useEffect(()=>{
  const cv=ref.current!,c=cv.getContext('2d')!;let raf=0,last=0,dirty=false,shown=true;
  const size=()=>{const d=Math.min(1.5,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;c.setTransform(d,0,0,d,0,0);};
  size();addEventListener('resize',size);
  const frame=(now:number)=>{
   const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
   // An empty layer still costs time on every frame, so it leaves the screen when nothing sparkles.
   if(bits.length>0!==shown){shown=!shown;cv.style.display=shown?'':'none';}
   if(bits.length||dirty){
    c.clearRect(0,0,innerWidth,innerHeight);dirty=bits.length>0;
    for(let i=bits.length-1;i>=0;i--){
     const b=bits[i]!;b.age+=dt;if(b.age>=b.life||b.y>innerHeight+60){bits.splice(i,1);continue;}
     const drag=Math.pow(b.drag,dt*60);b.vx*=drag;b.vy=b.vy*drag+b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.spin*dt;
     c.save();c.globalAlpha=Math.min(1,(1-b.age/b.life)*2);c.translate(b.x,b.y);c.rotate(b.kind==='heart'?Math.sin(b.rot)*.4:b.rot);c.fillStyle=b.color;
     if(b.kind==='star')starPath(c,b.size);else if(b.kind==='heart')heartPath(c,b.size*.8);else if(b.kind==='dot'){c.beginPath();c.arc(0,0,b.size*.5,0,7);c.fill();}else{c.scale(1,.35+.65*Math.abs(Math.cos(b.rot*1.4)));const r=b.size*.8;c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.5,-r*.9,r*.7,-r*.8,r,-r*.1);c.bezierCurveTo(r*.7,r*.6,-r*.4,r*.7,-r,0);c.fill();}
     c.restore();
    }
   }
   raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
  const tap=(e:PointerEvent)=>magic.burst(e.clientX,e.clientY,7,'star',.6);
  addEventListener('pointerdown',tap,{passive:true});
  return()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('pointerdown',tap);};
 },[]);
 return <canvas className="magic-canvas" ref={ref} aria-hidden="true"/>;
}

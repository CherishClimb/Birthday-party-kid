import {useEffect,useRef,useState} from 'react';
import {art} from '../art';

/** The painting is laid on a fine net, and the net moves: legs gallop, tail and hair stream in the wind. */
const W=1100,H=548,PAD=64,COLS=72,ROWS=40,TOP=PAD/H;
const VERTEX=`precision highp float;attribute vec2 p;uniform float t,run,wind;varying vec2 uv;
vec2 turn(vec2 v,vec2 c,float a){vec2 d=(v-c)*vec2(${(W/H).toFixed(4)},1.);float s=sin(a),k=cos(a);d=vec2(d.x*k-d.y*s,d.x*s+d.y*k);return c+d/vec2(${(W/H).toFixed(4)},1.);}
float in_(float a,float b,float x){return smoothstep(a,b,x);}
void main(){vec2 q=p;float w=t*6.28318;
 float shin=in_(.80,.93,p.y)*in_(.70,.78,p.x);q=turn(q,vec2(.80,.79),shin*run*.42*sin(w-1.1));
 float fore=in_(.63,.80,p.y)*in_(.60,.70,p.x);q=turn(q,vec2(.69,.66),fore*run*.27*sin(w));
 float hock=in_(.33,.24,p.x)*in_(.46,.52,p.y)*in_(.15,.19,p.x);q=turn(q,vec2(.31,.57),hock*run*.34*sin(w+2.3));
 float hind=in_(.47,.33,p.x)*in_(.43,.52,p.y)*in_(.15,.19,p.x);q=turn(q,vec2(.45,.53),hind*run*.24*sin(w+3.4));
 float head=in_(.72,.85,p.x)*(1.-in_(.56,.68,p.y));q=turn(q,vec2(.75,.44),head*(.018+run*.035)*sin(w+.9));
 float tail=in_(.43,.08,p.x)*(1.-in_(.43,.53,p.y));float v=wind*6.28318;
 q.y+=tail*(.034+run*.03)*sin(v-p.x*10.)*(.4+tail);q.x+=tail*.012*sin(v*.8-p.y*9.);
 // The girl is solid: head, body and boot belong together and sway as one, half a beat behind the horse.
 float rider=1.-in_(.72,1.12,length((p-vec2(.632,.27))/vec2(.098,.30)));
 float hair=in_(.645,.50,p.x)*in_(.46,.52,p.x)*(1.-in_(.27,.36,p.y))*(1.-rider*.8);q.y+=hair*(.012+run*.012)*sin(v*1.5+p.x*16.);
 float mane=(1.-in_(.03,.15,distance(p*vec2(1.,.6),vec2(.80,.10))))*(1.-rider);q.y+=mane*.009*sin(v*1.7+p.x*24.);
 float seat=max(rider,hair*.9);q=turn(q,vec2(.565,.44),seat*run*.05*sin(w-.7));q.y-=seat*run*.012*(1.+sin(w+.2));
 q=turn(q,vec2(.55,.5),run*.04*sin(w+.5));q.y-=run*.022*sin(w+1.7);
 uv=vec2(p.x,(p.y+${TOP.toFixed(4)})/${(1+TOP).toFixed(4)});
 vec2 s=(q-vec2(.5,.5))*.86;gl_Position=vec4(s.x*2.,-s.y*2.,0.,1.);}`;
const FRAGMENT='precision mediump float;varying vec2 uv;uniform sampler2D pic;void main(){gl_FragColor=texture2D(pic,uv);}';

export function PaintedUnicorn({running,crown,still}:{running:boolean;crown:boolean;still:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);const [plain,setPlain]=useState(false);
 const live=useRef({running,still});live.current={running,still};
 useEffect(()=>{
  const cv=ref.current;if(!cv)return;
  const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});if(!gl){setPlain(true);return;}
  let raf=0,gone=false;
  const shader=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s;};
  const prog=gl.createProgram()!;gl.attachShader(prog,shader(gl.VERTEX_SHADER,VERTEX));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){setPlain(true);return;}
  gl.useProgram(prog);
  const net:number[]=[];const at=(x:number,y:number)=>net.push(x/COLS,-TOP+(1+TOP)*y/ROWS);
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){at(x,y);at(x+1,y);at(x,y+1);at(x+1,y);at(x+1,y+1);at(x,y+1);}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(net),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  const u={t:gl.getUniformLocation(prog,'t'),run:gl.getUniformLocation(prog,'run'),wind:gl.getUniformLocation(prog,'wind')};
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const load=(src:string)=>new Promise<HTMLImageElement>((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
  void Promise.all([load(art('unicorn')),load(art('crown'))]).then(([uni,gold])=>{
   if(gone)return;
   const flat=document.createElement('canvas');flat.width=W;flat.height=H+PAD;const c=flat.getContext('2d')!;c.drawImage(uni,0,PAD,W,H);
   if(crown){c.save();c.translate(.672*W,PAD+.052*H);c.rotate(.2);c.drawImage(gold,-50,-62,100,70);c.restore();}
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,flat);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]] as const)gl.texParameteri(gl.TEXTURE_2D,k,v);
   let last=0,phase=0,wind=0,run=.2;
   const frame=(now:number)=>{
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;const L=live.current;
    if(!L.still||!wind){
     run+=((L.running?1:.24)-run)*Math.min(1,dt*2.2);phase+=dt*(.24+run*.82);wind+=dt*(.3+run*.62)+(wind?0:.01);
     const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);
     if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;}
     gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
     gl.uniform1f(u.t,phase);gl.uniform1f(u.run,run);gl.uniform1f(u.wind,wind);gl.drawArrays(gl.TRIANGLES,0,net.length/2);
    }
    raf=requestAnimationFrame(frame);
   };
   raf=requestAnimationFrame(frame);
  }).catch(()=>{if(!gone)setPlain(true);});
  return()=>{gone=true;cancelAnimationFrame(raf);};
 },[crown]);
 return <span className="unicorn">{plain?<img src={art('unicorn')} alt=""/>:<canvas ref={ref} key={String(crown)}/>}<img className={`hero-wing ${running&&!still?'beating':''}`} src={art('wing')} alt="" draggable={false}/><i className="horn-light"/></span>;
}

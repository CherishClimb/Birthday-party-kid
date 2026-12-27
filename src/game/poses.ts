import type {Move} from './movements';
type Point=readonly [number,number];
export interface Pose {x:number;y:number;rotate:number;sx:number;sy:number;lh:Point;rh:Point;lk:Point;rk:Point;lf:Point;rf:Point;}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export function poseAt(move:Move,t:number):Pose{
 const w=(Math.sin(t*Math.PI*2)+1)/2,z=Math.sin(t*Math.PI*2);
 const p:Pose={x:0,y:0,rotate:0,sx:1,sy:1,lh:[130,268],rh:[270,268],lk:[180,317],rk:[220,317],lf:[181,360],rf:[219,360]};
 switch(move){
 case 'jump':p.y=t<.2?mix(0,25,t/.2):t<.55?mix(25,-55,(t-.2)/.35):t<.8?mix(-55,18,(t-.55)/.25):mix(18,0,(t-.8)/.2);p.lh=[125,225+p.y*.5];p.rh=[275,225+p.y*.5];break;
 case 'hop':p.y=-35*Math.max(0,z);p.rk=[256,295];p.rf=[268,315];p.lh=[115,220];p.rh=[285,220];break;
 case 'frog':p.y=mix(38,-42,w);p.lk=[140,295];p.rk=[260,295];p.lf=[165,322+32*w];p.rf=[235,322+32*w];p.lh=[160,325-70*w];p.rh=[240,325-70*w];break;
 case 'squat':p.y=38*w;p.lk=[mix(180,140,w),mix(317,293,w)];p.rk=[mix(220,260,w),mix(317,293,w)];p.lf=[181,360-p.y];p.rf=[219,360-p.y];p.lh=[140,260];p.rh=[260,260];break;
 case 'march':case 'tiny':p.lk=z>0?[162,290]:[180,317];p.lf=z>0?[155,315]:[181,360];p.rk=z<0?[238,290]:[220,317];p.rf=z<0?[245,315]:[219,360];p.lh=[132,250-25*z];p.rh=[268,250+25*z];break;
 case 'tiptoe':p.y=-12*w;p.lh=[115,225];p.rh=[285,225];break;
 case 'kick':p.rk=[252,304];p.rf=[mix(240,302,w),mix(348,300,w)];p.lh=[125,215];p.rh=[275,215];break;
 case 'kneetap':if(z>=0){p.rk=[238,283];p.rf=[250,316];p.lh=[238,283];p.rh=[280,215];}else{p.lk=[162,283];p.lf=[150,316];p.rh=[162,283];p.lh=[120,215];}break;
 case 'stomp':p.y=4*w;p.lf=[181,z>0?340:360];p.rf=[219,z<0?340:360];p.lh=[140,255];p.rh=[260,255];break;
 case 'heart':p.lh=[193,113];p.rh=[207,113];p.rotate=3*z;break;
 case 'highfive':p.lh=[116,230];p.rh=[284,142];p.rotate=-5*w;break;
 case 'hug':p.lh=[234,232];p.rh=[166,242];p.rotate=5*z;break;
 case 'arch':p.lh=[155,105];p.rh=[245,105];break;
 case 'turn':p.sx=.4+.6*Math.abs(Math.cos(t*Math.PI));p.rotate=8*z;p.lh=[125,230];p.rh=[275,230];break;
 case 'sidebend':p.rotate=18*z;p.lh=[162,111];p.rh=[255,260];break;
 case 'reach':case 'star':p.lh=[125,140-30*w];p.rh=[275,110+30*w];p.y=-8*w;break;
 case 'crawl':p.sx=.75;p.sy=.75;p.rotate=-65;p.y=65;p.lh=[130,310+12*z];p.rh=[270,310-12*z];p.lk=[145,302];p.rk=[255,302];p.lf=[155,335-12*z];p.rf=[245,335+12*z];break;
 case 'roll':p.sx=.69;p.sy=.69;p.y=85;p.rotate=75*z;p.lh=[230,242];p.rh=[170,232];p.lk=[160,290];p.rk=[240,290];p.lf=[174,312];p.rf=[226,312];break;
 case 'starfish':p.sy=.88;p.sx=.88;p.y=10;p.lh=[110,180];p.rh=[290,180];p.lk=[160,315];p.rk=[240,315];p.lf=[142,353];p.rf=[258,353];break;
 case 'kneel':p.y=45*w;p.lk=[mix(180,165,w),mix(317,310,w)];p.rk=[mix(220,235,w),mix(317,310,w)];p.lf=[mix(181,137,w),360-p.y];p.rf=[mix(219,263,w),360-p.y];p.lh=[155,260];p.rh=[245,260];break;
 case 'balloon':case 'giant':p.sx=.78+.22*w;p.sy=.78+.22*w;p.y=40*(1-w);p.lh=[mix(165,105,w),mix(260,160,w)];p.rh=[mix(235,295,w),mix(260,160,w)];break;
 case 'elephant':p.lh=[185+35*z,302];p.rh=[248,250];p.rotate=5*z;break;
 case 'monkey':p.lh=[233,205+7*z];p.rh=[167,205-7*z];p.rotate=7*z;p.lk=[170,313];p.rk=[230,313];break;
 case 'robot':p.x=(Math.floor(t*4)%2?1:-1)*10;p.lh=t<.5?[122,170]:[125,250];p.rh=t<.5?[275,250]:[278,170];p.rotate=t<.5?-6:6;break;
 case 'clap':case 'lead':p.lh=[mix(125,194,w),235];p.rh=[mix(275,206,w),235];break;
 case 'freeze':p.rotate=-12;p.lh=[132,170];p.rh=[280,235];p.rk=[252,302];p.rf=[270,327];break;
 case 'stir':p.lh=[185+28*z,260+10*Math.cos(t*2*Math.PI)];p.rh=[230+28*z,260+10*Math.cos(t*2*Math.PI)];break;
 case 'blow':p.lh=[185,195];p.rh=[215,195];p.sx=1+.02*w;break;
 case 'wings':p.lh=[110,200+40*z];p.rh=[290,200+40*z];break;
 case 'noodle':p.lh=[120+25*z,220+45*z];p.rh=[280-25*z,220-45*z];p.rotate=8*z;break;
 case 'slow':case 'wiggle':p.rotate=(move==='slow'?8:13)*z;p.x=7*z;break;
 }return p;
}

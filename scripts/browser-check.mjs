/** Plays the party in real Chrome, without a sound. Start `npm run preview -- --port 4174` first, or pass another address:
 *  node scripts/browser-check.mjs http://127.0.0.1:4174/ [folder for screenshots] [only jobs containing this text] */
import {chromium,webkit} from 'playwright-core';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const url=process.argv[2]??'http://127.0.0.1:4174/',out=process.argv[3]??'test-results/v5';await fs.mkdir(out,{recursive:true});
const people=[{id:'d',name:'Lina',kind:'child',age:2,leader:false,color:4},{id:'a',name:'Mia',kind:'child',age:4,leader:false,color:0},{id:'b',name:'Leo',kind:'child',age:6,leader:true,color:1},{id:'c',name:'Mama',kind:'adult',age:'adult',leader:false,color:2}];
// BROWSER=webkit plays it in the engine of iPhone and iPad (after `npx playwright-core install webkit`).
const safari=process.env.BROWSER==='webkit';
const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--enable-gpu','--ignore-gpu-blocklist',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
async function party(settings,size=[1280,800]){const touch=Math.min(...size)<500; // phones are played with real fingers
 const context=await browser.newContext({viewport:{width:size[0],height:size[1]},serviceWorkers:'block',...(touch?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{})});await context.addInitScript(()=>{ // nothing may come out of the speakers
  if(window.SpeechSynthesis)SpeechSynthesis.prototype.speak=()=>{};const join=AudioNode.prototype.connect,play=HTMLMediaElement.prototype.play;
  AudioNode.prototype.connect=function(to,...a){if(to instanceof AudioDestinationNode){const off=this.context.createGain();off.gain.value=0;join.call(this,off);join.call(off,to);return to;}return join.call(this,to,...a);};
  HTMLMediaElement.prototype.play=function(){this.muted=true;return play.call(this);};
 });const p=await context.newPage();p.setDefaultTimeout(35000);const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));p.on('response',r=>r.status()>=400&&errors.push(`${r.status()} ${r.url()}`));
 await p.addInitScript(()=>{window.__rang=0;let was=false;new MutationObserver(()=>{const now=!!document.querySelector('.hollow.playing');if(now&&!was)window.__rang++;was=now;}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});});
 await p.addInitScript(()=>{window.__music=[];const S=AudioBufferSourceNode.prototype,start=S.start,stop=S.stop;S.start=function(...a){if(this.loop)window.__music.push('on');return start.apply(this,a);};S.stop=function(...a){if(this.loop)window.__music.push('off');return stop.apply(this,a);};});
 await p.addInitScript(v=>{if(!localStorage.getItem('einhorn-party:settings:v3'))localStorage.setItem('einhorn-party:settings:v3',v);},JSON.stringify({people,name:'Mia',birthdayId:'a',muted:false,volume:.01,reduced:false,short:true,...settings}));
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('einhorn-party:session:v4')));
 /** A real tap: the button has to be on screen and nothing may lie on top of it. */
 const tap=async(target)=>{
  const el=(typeof target==='object'&&'click' in target?target:p.getByRole('button',{name:target})).first();await el.waitFor();
  await el.evaluate(e=>{if(e.closest('dialog'))e.scrollIntoView({block:'center'});}); // only dialogs may scroll
  let why='';for(let i=0;i<25;i++){
   const r=await el.evaluate(e=>{const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,top=document.elementFromPoint(x,y);return {x,y,ok:!!top&&(e.contains(top)||top.contains(e)&&top===e),top:top?.className?.toString?.()??'offscreen'};}).catch(()=>null);
   if(r?.ok){await (touch?p.touchscreen.tap(r.x,r.y):p.mouse.click(r.x,r.y));return;}why=r?.top??'gone';await p.waitForTimeout(100);
  }assert.fail(`cannot tap ${target} at ${size}: covered by "${why}"`);
 };
 const stars=async id=>Object.values((await state()).participation).filter(x=>x.includes(id)).length;
 const until=async(screen)=>{for(let i=0;i<220;i++){if((await state()).screen===screen)return;await p.waitForTimeout(100);}assert.fail(`never reached ${screen}, still at ${(await state()).screen}`);};
 return {p,errors,state,stars,tap,until,shot:n=>p.screenshot({path:`${out}/${n}.png`}),close:async()=>{assert.deepEqual(errors,[]);await context.close();}};
}
const go=(g,name)=>g.tap(g.p.locator(`.go-${name}`));
const figure=g=>g.p.locator('.dancer').first().evaluate(e=>e.innerHTML);
const play={
 async sound(g,shot){const total=g.short?3:5;let rang=0;for(let i=0;i<total;i++){
  await g.p.waitForFunction(n=>window.__rang>n,rang);rang=await g.p.evaluate(()=>window.__rang);if(!i)await shot('cards'); // it starts by itself, even if the test was busy just then
  assert.equal(await g.p.locator('.pic-card').count(),i?4:3);
  if(i===1){await g.tap(g.p.locator('.pic-card[data-answer=false]').first());await g.p.locator('.pic-card.gone').waitFor();assert.equal((await g.state()).revealed,false);}
  await g.p.waitForTimeout(500);await g.tap(g.p.locator('.pic-card[data-answer=true]'));
  const before=await g.stars('b');await g.tap(/^Leo/);assert.equal(await g.stars('b'),before+(i===1?2:3),'a wrong card costs one star');assert.equal(await g.p.locator('.figures .dancer').count(),3,'everybody moves like the animal');await g.p.waitForTimeout(500);if(!i)await shot('right');
  await go(g,'next');}},
 async hunt(g,shot){for(let i=0;i<7;i++){await g.p.locator('.orb:not(.found)').waitFor();await g.tap(i%2?g.p.locator('.orb'):/^找到/);await g.p.locator('.orb.found').waitFor();if(i===3){await g.p.waitForTimeout(700);await shot('found');}}await g.tap('大家都有！');await go(g,'next');},
 async craft(g){await go(g,'play');await g.tap('💎');await g.tap('🌸');await go(g,'check');await g.tap('大家都有！');await go(g,'next');},
 /** Every child picks, feeds and dresses a unicorn; it then appears everywhere under that child's name. */
 async snack(g,shot){
  await shot('picture');await go(g,'play');const kids=await g.p.locator('.queue button').count();
  for(let i=0;i<kids;i++){
   await g.p.locator('.stable').waitFor();await g.p.waitForTimeout(700);assert.equal(await g.p.locator('.stable button').count(),kids+1-i,'nobody gets a unicorn twice');if(!i)await shot('choose');
   await g.tap(g.p.locator('.stable button').nth(i%2));await g.p.locator('.charms.asleep').waitFor();
   const big=()=>g.p.locator('.big-foal .foal-size').evaluate(e=>e.getBoundingClientRect().width);await g.p.waitForTimeout(900);const was=await big();
   if(i<2){for(let n=0;n<2;n++){await g.tap(i?'变小浆果':'变大松饼');await g.p.waitForTimeout(2300);}const now=await big();assert.ok(i?now<was*.7:now>was*1.3,`super fruit changes the size (${Math.round(was)} → ${Math.round(now)})`);}
   else await g.tap(g.p.locator('.fruit').nth(4));await g.p.locator('.charms:not(.asleep)').waitFor();
   if(i===2){ // too round: grass helps, and the arrow takes back whatever was done last
    const foal=k=>g.p.locator('.big-foal .foal'+k),wait=()=>g.p.waitForTimeout(1600);await g.tap('圆滚滚饼干');await wait();assert.equal(await foal('.round').count(),1);await g.tap('青草');await wait();assert.equal(await foal('.round').count(),0);await g.tap('青草');await wait();assert.equal(await foal('.slim').count(),1);
    await g.tap('退回一步');await g.tap('退回一步');assert.equal(await foal('.round').count(),1,'two steps back it is round again');await g.tap('退回一步');assert.equal(await foal('.round').count(),0);
   }
   await g.tap(g.p.locator('.charms .tray-item').nth(i%4));await g.p.waitForTimeout(500);if(!i)await shot('dressed');
   await go(g,'check');await g.p.locator('.name-ribbon').waitFor();if(!i){await g.p.waitForTimeout(700);await shot('named');}
  }
  await g.p.locator('.herd').waitFor();assert.equal(await g.p.locator('.herd figure').count(),kids);assert.equal(Object.keys((await g.state()).herd).length,kids);
  await g.tap('大家都有！');assert.equal(await g.p.locator('.giver .avatar-pet').count(),kids,'each child is now shown with their own unicorn');await g.p.waitForTimeout(900);await shot('herd');await go(g,'next');},
 /** Every child gets a turn; the wheel then shows what to do. */
 async wheel(g,shot){const max=(await g.p.locator('.dots i').count());for(let i=0;i<max;i++){
  const kid=await g.p.locator('.queue .now').getAttribute('aria-label');if(!i)await shot('wheel');await go(g,'again');await g.p.locator('.wheel-show').waitFor({timeout:20000});await g.p.waitForTimeout(1200);
  assert.equal(await g.p.locator('.wheel-show :is(.dancer,.foal,.present)').count()>0,true);await shot(`task-${i}`);await go(g,'check');await g.tap('大家都有！');if(i<max-1){await go(g,'again');assert.notEqual(await g.p.locator('.queue .now').getAttribute('aria-label'),kid,'the next child is up');}}
  await go(g,'next');},
 async ride(g,shot){await shot('choose');await g.tap(/太空/);await g.p.waitForTimeout(3000);assert.equal(await g.p.locator('.figures .dancer').count(),3);await g.p.waitForTimeout(6000);await shot('up');await g.p.mouse.click(300,300);await g.p.locator('.meet-party').waitFor({timeout:50000});await g.p.waitForTimeout(700);await shot('party');await g.p.locator('.souvenir').waitFor({timeout:15000});const songs=await g.p.evaluate(()=>window.__music.filter(x=>x==='on').length);assert.ok(songs>=7,`the music changes with the story (${songs})`);await g.tap('大家都有！');await go(g,'next');},
 /** The rule plays by itself before the start; in every stop both the music and all figures stand still. */
 async leaders(g,shot){
  await g.p.locator('.phase-demo.is-frozen').waitFor();await shot('demo');await go(g,'play');
  for(let i=0;i<5;i++){
   await g.p.locator('.phase-dance:not(.is-frozen)').waitFor();await g.p.waitForTimeout(700);const a=await figure(g);await g.p.waitForTimeout(400);assert.notEqual(await figure(g),a,'the figures dance');if(!i)await shot('dance');
   await g.p.locator('.phase-dance.is-frozen').waitFor();await g.p.waitForTimeout(600);const still=await figure(g);assert.equal(await g.p.evaluate(()=>window.__music.at(-1)),'off','music stops');await g.p.waitForTimeout(500);assert.equal(await figure(g),still,'frozen means frozen');if(!i)await shot('frozen');}
  await g.p.locator('.phase-bloom').waitFor();await g.tap('大家都有！');await go(g,'next');},
 async partners(g,shot){await g.p.waitForTimeout(1200);await shot('demo');await go(g,'play');await g.p.waitForTimeout(2500);assert.equal(await g.p.locator('.pair').count(),3);assert.equal(await g.p.locator('.leads.mirrored').count(),0);await shot('dance');await g.p.locator('.leads.mirrored').first().waitFor();await g.p.locator('.count-along b',{hasText:'5'}).waitFor();await shot('five');await g.p.locator('.phase-bloom').waitFor();await g.tap('大家都有！');await go(g,'next');},
};
/** One flight: nothing is caught without a jump, a child who taps now and then catches plenty, and the big number shows it. */
async function fly(g,wide){
 await g.until('run');const before=(await g.state()).sparkles;await g.p.waitForTimeout(600);assert.equal((await g.state()).sparkles,before,'nothing is caught without a jump');
 for(let i=0;i<45;i++){if((await g.state()).screen!=='run'||await g.p.locator('.arrive-card').count())break;await g.p.mouse.click(wide*.75,300);await g.p.waitForTimeout(620);}
 const now=await g.state(),got=now.sparkles-before;assert.ok(got>=3,`caught only ${got} on the way to stop ${now.runTo+1}`);
 assert.equal(Number(await g.p.locator('.star-bank b').textContent()),now.sparkles+Object.values(now.participation).flat().length,'the big number counts them');
}
/** From the start button through the given stops to the castle, tapping stars on the way. */
async function journey(program,size,settings={}){
 const g=await party({program,...settings},size);g.short=settings.short!==false;const wide=size?.[0]??1280;const tag=`${program.join('-')}-${size?.[0]??1280}`;
 await g.tap(/出发/);
 for(const id of program){
  await fly(g,wide);
  await g.tap(/开始玩/);await g.shot(`${tag}-${id}`);if(id!=='sound'){await g.tap('关闭说明');await g.p.waitForTimeout(200);assert.equal(await g.p.locator('.shout').count(),0,'explanations can be switched off');await g.shot(`${tag}-${id}-quiet`);await g.tap('打开说明');} // the listening game starts with a short sound that must not be missed
{const n=await g.stars('a');await g.tap(g.p.locator('.star-bank'));await g.tap(g.p.locator('.bank-panel li button').nth(1));assert.equal(await g.stars('a'),n+1,'the host gives a star at any time');await g.tap(/收回刚才/);assert.equal(await g.stars('a'),n,'and can take it back');await g.tap(g.p.locator('.star-bank'));await g.p.locator('.bank-panel').waitFor({state:'detached'});await g.tap(g.p.locator('.star-bank'));await g.p.mouse.click(3,(size?.[1]??800)-3);await g.p.locator('.bank-panel').waitFor({state:'detached'});}await play[id](g,n=>g.shot(`${tag}-${id}-${n}`));
 }
 await fly(g,wide);await g.until('finale');const s=await g.state();assert.deepEqual(s.completed,program);
 return {...g,tag};
}
async function finale(g){
 await g.shot(`${g.tag}-castle`);await g.tap('去装饰蛋糕！');await g.p.waitForTimeout(1300);
 const outside=await g.p.evaluate(()=>[...document.querySelectorAll('.source,.big-cake,.go')].filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<0||b.right>innerWidth+1||b.bottom>innerHeight+1;}).map(e=>e.className));assert.deepEqual(outside,[],'cake and trays are all on the screen');
 const on=k=>g.p.locator(`.on-cake${k}`),centre=async x=>{const b=await x.boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
 for(let i=0;i<4;i++)await g.tap(g.p.locator('.source-candle'));assert.equal(await on('.candle').count(),4,'they put the candles on themselves');
 const foals=await g.p.locator('.source-little-foal').count();for(let i=0;i<foals;i++)await g.tap(g.p.locator('.source-little-foal').first());assert.equal(await on('.little-foal').count(),foals,'every little unicorn stands on the cake');
 const drag=async(a,b)=>{await g.p.mouse.move(...a);await g.p.mouse.down();await g.p.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,{steps:4});await g.p.mouse.move(...b,{steps:4});await g.p.mouse.up();await g.p.waitForTimeout(600);};
 const c=await g.p.locator('.big-cake').boundingBox(),spot=(x,y)=>[c.x+c.width*x,c.y+c.height*y];
 await drag(await centre(g.p.locator('.source-topping-item').first()),spot(.3,.8));assert.equal(await on('.topping-item').count(),1);
 const berry=await centre(on('.topping-item'));await drag(berry,spot(.7,.8));const moved=await centre(on('.topping-item'));assert.ok(moved[0]>berry[0]+c.width*.3,'things on the cake can be moved');
 await g.tap(g.p.locator('.source-topping-item').nth(4));await g.tap(g.p.locator('.source-topping-item').nth(2));await g.p.waitForTimeout(700);await g.shot(`${g.tag}-deco`);assert.equal((await g.state()).cake.length,7+foals);
 await go(g,'check');await g.p.locator('.lyrics .now').waitFor();await g.p.waitForTimeout(400);await g.shot(`${g.tag}-song`);
 await g.p.locator('.finale-candles').waitFor({timeout:30000});assert.equal(await g.p.locator('.candle.lit').count(),4);
 await g.tap(g.p.locator('.candle.lit').first());assert.equal(await g.p.locator('.candle.lit').count(),3);
 await g.tap(/大家一起吹/);assert.equal(await g.p.locator('.candle.lit').count(),0);await g.tap(/大家送祝福/);
 assert.equal(await g.p.locator('.blesser').count(),3,'everyone but the birthday child gives a blessing');
 await g.tap(g.p.locator('.blesser').nth(1));await g.p.locator('.blesser.given').waitFor();await g.tap(/独角兽的祝福/);await g.shot(`${g.tag}-wishes`);await g.tap(/给你的信/);
 await g.p.getByText('亲爱的Mia：').waitFor();await g.shot(`${g.tag}-letter`);await g.tap(/回到花园/);await g.until('home');
}
async function layouts(size){ // Main actions stay reachable on other screens, in both languages.
 const g=await party({zh:false,people,program:['sound','craft']},size);await g.shot(`home-de-${size[0]}`);
 for(const [name,close] of [[/Gäste/],[/Stationen/],[/So geht/]]){await g.tap(name);await g.p.waitForTimeout(400);if(String(name).includes('Stat'))await g.shot(`stops-${size[0]}`);await g.tap('Schließen');}
 await g.tap(/Los geht/);await g.p.getByRole('button',{name:'Pause',exact:true}).waitFor();await g.tap('Pause');const a=await g.state();await g.p.waitForTimeout(700);assert.equal((await g.state()).sparkles,a.sparkles);await g.tap(/Kleine Pause/);
 await g.tap(/Los geht/);await g.until('sound');await g.p.waitForTimeout(700);await g.shot(`listen-de-${size[0]}`);await g.tap(g.p.locator('.pic-card[data-answer=true]'));await g.p.waitForTimeout(700);await g.shot(`right-de-${size[0]}`);await go(g,'next');
 await g.p.reload();await g.tap(/Kleine Pause/);assert.equal((await g.state()).activityIndex,1,'progress survives a reload');
 await g.tap('Karte');await g.tap(/Kronenwerkstatt/);await g.until('craft');await g.p.waitForTimeout(700);await g.shot(`craft-de-${size[0]}`);await go(g,'play');
 const wide=await g.p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(wide<=0,`overflow ${wide}`);
}
const jobs={
 'whole party':async()=>{const g=await journey(['sound','leaders','snack','partners','hunt','ride','wheel'],[1280,800],{short:false});await finale(g);await g.close();},
 'less motion':async()=>{const g=await journey(['sound','hunt'],[1024,768],{reduced:true});await g.close();},
 // Every game on a phone, upright and sideways, in the space that is left between the bars of the browser.
 ...Object.fromEntries([[390,664],[667,331]].flatMap(size=>[['sound','leaders','snack'],['partners','hunt','wheel'],['ride','craft']].map((program,i)=>[`phone ${size.join('×')}: ${program.join(' + ')}${i===2?' + finale':''}`,async()=>{const g=await journey(program,size);if(i===2)await finale(g);await g.close();}]))),
 'small phone':async()=>{const g=await journey(['sound','craft'],[360,560]);await finale(g);await g.close();},
 ...Object.fromEntries([['sound','leaders','snack'],['partners','hunt','wheel'],['craft']].map((program,i)=>[`upright tablet: ${program.join(' + ')}${i===2?' + finale':''}`,async()=>{const g=await journey(program,[820,1180]);if(i===2)await finale(g);await g.close();}])),
 ...Object.fromEntries([[1920,1080],[1024,768],[844,340],[360,640]].map(size=>[`layout ${size.join('×')}`,()=>layouts(size)])),
};
const only=process.argv[4]?.split(',');const names=Object.keys(jobs).filter(n=>!only||only.some(x=>n.includes(x)));let failed=0;
await Promise.all([0,1,2,3].map(async()=>{for(let n;(n=names.shift());){const t=Date.now();try{await jobs[n]();console.log(`PASS ${n} (${Math.round((Date.now()-t)/1000)}s)`);}catch(e){failed++;console.log(`FAIL ${n}: ${e.message.split('\n').slice(0,3).join(' ')}`);}}}));
await browser.close();process.exit(failed?1:0);

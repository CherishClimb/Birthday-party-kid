/** Plays the party in real Chrome. Start `npm run preview -- --port 4174` first, or pass another address:
 *  node scripts/browser-check.mjs http://127.0.0.1:4174/ [folder for screenshots] [only jobs containing this text] */
import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const url=process.argv[2]??'http://127.0.0.1:4174/',out=process.argv[3]??'test-results/v5';await fs.mkdir(out,{recursive:true});
const people=[{id:'d',name:'Lina',kind:'child',age:2,leader:false,color:4},{id:'a',name:'Mia',kind:'child',age:4,leader:false,color:0},{id:'b',name:'Leo',kind:'child',age:6,leader:true,color:1},{id:'c',name:'Mama',kind:'adult',age:'adult',leader:false,color:2}];
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--enable-gpu','--ignore-gpu-blocklist',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
async function party(settings,size=[1280,800]){
 const context=await browser.newContext({viewport:{width:size[0],height:size[1]},serviceWorkers:'block'});const p=await context.newPage();p.setDefaultTimeout(35000);const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));p.on('response',r=>r.status()>=400&&errors.push(`${r.status()} ${r.url()}`));
 await p.addInitScript(v=>{if(!localStorage.getItem('einhorn-party:settings:v3'))localStorage.setItem('einhorn-party:settings:v3',v);},JSON.stringify({people,name:'Mia',birthdayId:'a',muted:true,reduced:false,short:true,...settings}));
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('einhorn-party:session:v4')));
 /** A real tap: the button has to be on screen and nothing may lie on top of it. */
 const tap=async(target)=>{
  const el=(typeof target==='object'&&'click' in target?target:p.getByRole('button',{name:target})).first();await el.waitFor();
  await el.evaluate(e=>{if(e.closest('dialog'))e.scrollIntoView({block:'center'});}); // only dialogs may scroll
  let why='';for(let i=0;i<25;i++){
   const r=await el.evaluate(e=>{const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,top=document.elementFromPoint(x,y);return {x,y,ok:!!top&&(e.contains(top)||top.contains(e)&&top===e),top:top?.className?.toString?.()??'offscreen'};}).catch(()=>null);
   if(r?.ok){await p.mouse.click(r.x,r.y);return;}why=r?.top??'gone';await p.waitForTimeout(100);
  }assert.fail(`cannot tap ${target} at ${size}: covered by "${why}"`);
 };
 const stars=async id=>Object.values((await state()).participation).filter(x=>x.includes(id)).length;
 const until=async(screen)=>{for(let i=0;i<220;i++){if((await state()).screen===screen)return;await p.waitForTimeout(100);}assert.fail(`never reached ${screen}, still at ${(await state()).screen}`);};
 return {p,errors,state,stars,tap,until,shot:n=>p.screenshot({path:`${out}/${n}.png`}),close:async()=>{assert.deepEqual(errors,[]);await context.close();}};
}
const play={
 /** Round 1 is guessed from the sound (3 stars), round 2 from the riddle (2), round 3 by the shadow in the dark (1). */
 async sound(g,shot){for(let i=0;i<3;i++){
  await g.tap('听魔法怪声');
  if(i)await g.tap('给我一个谜语');
  if(i===2){await g.tap('用光找一找');await g.p.mouse.move(200,300);await shot('dark');const wrong=g.p.locator('.shadow[data-answer=false]').first();await g.tap(wrong);await g.p.locator('.shadow.gone').waitFor();assert.equal((await g.state()).revealed,false);await g.tap(g.p.locator('.shadow[data-answer=true]'));}
  else await g.tap(/猜对啦/);
  const before=await g.stars('b');await g.tap(/^Leo/);assert.equal(await g.stars('b'),before+3-i,`round ${i+1} is worth ${3-i}`);await g.p.waitForTimeout(500);if(!i)await shot('stars');
  await g.tap(/我们来变身/);if(i===1){await g.p.waitForTimeout(900);await shot('act');}await g.tap(/下一个秘密|继续飞/);}},
 async hunt(g,shot){for(let i=0;i<7;i++){await g.tap(/^找到/);if(i===3){await g.p.waitForTimeout(1000);await shot('act');await g.tap('大家都有！');}await g.tap(/下一个颜色|飞过彩虹/);}},
 async craft(g){await g.tap(/都准备好啦/);await g.tap('💎');await g.tap('🌸');await g.tap(/戴上/);await g.tap('大家都有！');await g.tap(/继续飞/);},
 async snack(g,shot){await g.tap('小雏菊');await g.p.locator('.plate[data-fx=big]').waitFor();await g.p.waitForTimeout(700);await shot('big');await g.tap('草莓花');await g.p.locator('.plate[data-fx=float]').waitFor();await g.p.waitForTimeout(2200);await shot('float');await g.tap(/轮到我们/);await g.tap('大家都有！');await g.tap(/吃饱啦/);},
 async cake(g,shot){await g.tap('草莓');await g.tap(g.p.locator('.tray-item').nth(3));await g.p.waitForTimeout(700);await shot('rain');await g.tap(/蛋糕完成/);},
 async wheel(g){await g.tap(/转起来/);await g.tap(/继续飞/);},
 async ride(g,shot){await shot('choose');await g.tap(/太空/);await g.p.waitForTimeout(3000);await shot('1');await g.p.waitForTimeout(6500);await shot('2');await g.p.mouse.click(300,300);await g.p.locator('.meet-party').waitFor({timeout:50000});await g.p.waitForTimeout(700);await shot('3');await g.p.getByText('你在太空还遇见了谁？').waitFor({timeout:15000});await g.tap('大家都有！');await g.tap(/继续飞/);},
 async leaders(g,shot){await shot('demo');await g.tap(/开始跳/);for(let i=0;i<8&&(await g.state()).phase==='dance';i++){await g.p.waitForTimeout(700);if(i===0||i===2)await shot(`spell${i}`);const zap=g.p.getByRole('button',{name:/，变！/});if(await zap.count())await zap.first().click({timeout:3000}).catch(()=>{});}await g.p.getByText('太棒啦！跳得真好看！').waitFor();await g.tap('大家都有！');await g.tap(/继续飞/);},
 async dance(g,shot){await g.tap(/开始跳/);await g.p.waitForTimeout(2500);await shot('dance');await g.p.getByText('太棒啦！跳得真好看！').waitFor({timeout:65000});await g.tap('大家都有！');await g.tap(/继续飞/);},
};
/** From the start button through the given stops to the castle, tapping stars on the way. */
async function journey(program,size){
 const g=await party({program},size);const tag=`${program.join('-')}-${size?.[0]??1280}`;
 await g.tap(/出发/);
 for(const id of program){
  await g.until('run');const caught=(await g.state()).sparkles;await g.p.waitForTimeout(600);assert.equal((await g.state()).sparkles,caught,'nothing is caught without a jump');
  for(let i=0;i<9;i++){await g.p.mouse.click((size?.[0]??1280)*.75,(size?.[1]??800)*.25);await g.p.waitForTimeout(620);}
  await g.tap(/开始玩/);await g.shot(`${tag}-${id}`);{const n=await g.stars('a');await g.tap(g.p.locator('.star-bank'));await g.tap(g.p.locator('.bank-panel li button').nth(1));assert.equal(await g.stars('a'),n+1,'the host gives a star at any time');await g.tap(/收回刚才/);assert.equal(await g.stars('a'),n,'and can take it back');await g.tap(g.p.locator('.star-bank'));await g.p.locator('.bank-panel').waitFor({state:'detached'});await g.tap(g.p.locator('.star-bank'));await g.p.mouse.click(3,(size?.[1]??800)-3);await g.p.locator('.bank-panel').waitFor({state:'detached'});}await (play[id]??play.dance)(g,n=>g.shot(`${tag}-${id}-${n}`));
 }
 await g.until('finale');const s=await g.state();assert.deepEqual(s.completed,program);assert.ok(s.sparkles>=2*program.length,`stars caught: ${s.sparkles}`);
 return {...g,tag};
}
async function finale(g){
 await g.shot(`${g.tag}-castle`);await g.tap(/一起唱生日歌/);await g.p.locator('.lyrics .now').waitFor();await g.p.waitForTimeout(400);await g.shot(`${g.tag}-song`);
 await g.p.locator('.finale-candles').waitFor({timeout:30000});assert.equal(await g.p.locator('.candle.lit').count(),4);
 await g.tap(g.p.locator('.candle.lit').first());assert.equal(await g.p.locator('.candle.lit').count(),3);
 await g.tap(/大家一起吹/);assert.equal(await g.p.locator('.candle.lit').count(),0);await g.tap(/大家送祝福/);
 assert.equal(await g.p.locator('.blesser').count(),3,'everyone but the birthday child gives a blessing');
 await g.tap(g.p.locator('.blesser').nth(1));await g.p.locator('.blesser.given').waitFor();await g.tap(/独角兽的祝福/);await g.shot(`${g.tag}-wishes`);await g.tap(/给你的信/);
 await g.p.getByText('亲爱的Mia：').waitFor();await g.shot(`${g.tag}-letter`);await g.tap(/回到花园/);await g.until('home');
}
async function layouts(size){ // Main actions stay reachable on other screens, in both languages.
 const g=await party({zh:false,people},size);await g.shot(`home-de-${size[0]}`);
 for(const [name,close] of [[/Gäste/],[/Stationen/],[/So geht/]]){await g.tap(name);await g.p.waitForTimeout(400);if(String(name).includes('Stat'))await g.shot(`stops-${size[0]}`);await g.tap('Schließen');}
 await g.tap(/Los geht/);await g.p.getByRole('button',{name:'Pause',exact:true}).waitFor();await g.tap('Pause');const a=await g.state();await g.p.waitForTimeout(700);assert.equal((await g.state()).sparkles,a.sparkles);await g.tap(/Kleine Pause/);
 await g.tap(/Los geht/);await g.until('sound');await g.p.waitForTimeout(500);await g.shot(`listen-de-${size[0]}`);await g.tap(/Erraten/);await g.tap(/Verwandelt euch/);await g.p.waitForTimeout(700);await g.shot(`act-de-${size[0]}`);await g.tap(/Nächstes Geheimnis/);await g.shot(`sound-de-${size[0]}`);
 await g.p.reload();await g.tap(/Kleine Pause/);assert.equal((await g.state()).activityIndex,1,'progress survives a reload');
 await g.tap('Karte');await g.tap(/Kronenwerkstatt/);await g.until('craft');await g.p.waitForTimeout(700);await g.shot(`craft-de-${size[0]}`);await g.tap(/Wir haben alles/);
 const wide=await g.p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(wide<=0,`overflow ${wide}`);
}
const jobs={
 'sound + hunt':async()=>{const g=await journey(['sound','hunt']);await finale(g);await g.close();},
 'craft + snack + cake, phone':async()=>{const g=await journey(['craft','snack','cake'],[390,844]);await finale(g);await g.close();},
 'magic flight':async()=>{const g=await journey(['ride']);await g.close();},
 'magic flight, phone':async()=>{const g=await journey(['ride'],[390,844]);await g.close();},
 'hunt + wizard dance, small phone':async()=>{const g=await journey(['hunt','leaders'],[360,640]);await g.close();},
 'snack + cake, wide':async()=>{const g=await journey(['snack','cake'],[1440,810]);await g.close();},
 'wheel':async()=>{const g=await journey(['wheel']);await g.close();},
 'leader dance':async()=>{const g=await journey(['leaders']);await g.close();},
 'mirror dance, tablet':async()=>{const g=await journey(['partners'],[820,1180]);await g.close();},
 'star dance':async()=>{const g=await journey(['birthday']);await g.close();},
 ...Object.fromEntries([[1920,1080],[1024,768],[844,390],[360,640]].map(size=>[`layout ${size.join('×')}`,()=>layouts(size)])),
};
const only=process.argv[4]?.split(',');const names=Object.keys(jobs).filter(n=>!only||only.some(x=>n.includes(x)));let failed=0;
await Promise.all([0,1,2,3].map(async()=>{for(let n;(n=names.shift());){const t=Date.now();try{await jobs[n]();console.log(`PASS ${n} (${Math.round((Date.now()-t)/1000)}s)`);}catch(e){failed++;console.log(`FAIL ${n}: ${e.message.split('\n').slice(0,3).join(' ')}`);}}}));
await browser.close();process.exit(failed?1:0);

import assert from 'node:assert/strict';import fs from 'node:fs';
import {SPELLS,activeCue,advance,beginRun,dealSpells,dances,danceCues,danceDuration,cueIndex,nextStep,nextStop,empty,restore,skipStop,start,startAdventure,completeActivity,ALL_CHALLENGES,DEFAULT_PROGRAM} from '../src/game/session.ts';
import {arrive,challengeInfo,challengeList,openChallenge} from '../src/game/challenges.ts';
import {moveNames,movementInfo} from '../src/game/movements.ts';
import {poseAt} from '../src/game/poses.ts';
import {FEAST_ROLES,HUNT_ROLES,MYSTERY_ROLES,RIDE_ROLES,destinations,fruits,spinWheel,soundQuestions,toppings,treasures} from '../src/game/content.ts';
import {wheelTasksFor} from '../src/game/birthdayWheel.ts';
import {LANDS} from '../src/world/lands.ts';

/** Ages 2, 4 and 6 each have their own job, in both languages. */
const bilingual=(roles,where)=>{for(const age of ['small','star','big'])assert.ok(roles[age]?.length===2&&roles[age].every(Boolean),`${where} has something for ${age}`);};

// The journey: she runs from home through every chosen stop, in order, and ends at the birthday castle.
for(const program of [DEFAULT_PROGRAM,ALL_CHALLENGES,['wheel'],['cake','hunt']]){
 let s=startAdventure(program);
 for(const [i,id] of program.entries()){
  assert.equal(s.screen,'run');assert.equal(s.runTo,i);
  s=arrive(s);assert.equal(s.currentChallenge,id);assert.equal(s.screen,challengeInfo(id).activity==='dance'?'play':challengeInfo(id).activity);
  s=completeActivity(s,challengeInfo(id).activity);
 }
 assert.equal(s.screen,'run');assert.equal(s.runTo,program.length);assert.deepEqual(s.completed,program);
 s=arrive(s);assert.equal(s.screen,'finale');
}
{ // Skipping moves on; replaying a finished stop does not lose the way.
 let s=skipStop(startAdventure(['sound','hunt','cake']));assert.equal(s.runTo,1);assert.deepEqual(s.completed,['sound']);
 s=completeActivity(openChallenge(s,'cake'),'cake');assert.equal(nextStop(s),1);
 s=completeActivity(openChallenge(s,'sound'),'sound');assert.equal(s.runTo,1);assert.equal(s.completed.length,2);
 s=skipStop(s);assert.equal(s.runTo,3);assert.equal(skipStop(s),s);
}
for(const id of ['home',...ALL_CHALLENGES,'finale']){assert.equal(LANDS[id]?.id,id);assert.ok(LANDS[id].name.every(Boolean));assert.ok(['rose','gold','night','sea'].includes(LANDS[id].tone));}

// Dances
assert.equal(challengeList.length,ALL_CHALLENGES.length);assert.deepEqual(challengeList.map(c=>c.id),ALL_CHALLENGES);assert.equal(dances.length,3);
for(const move of Object.keys(moveNames))for(const t of [0,.25,.5,.75])assert.ok(Object.values(poseAt(move,t)).flat().every(Number.isFinite),move+' has finite geometry');
assert.notDeepEqual(poseAt('jump',.5),poseAt('hop',.5));assert.notDeepEqual(poseAt('heart',.5),poseAt('clap',.5));assert.ok(poseAt('squat',.25).y>20);assert.ok(poseAt('jump',.5).y<0);
assert.equal(movementInfo('hop',2).move,'tiptoe');assert.equal(movementInfo('roll',4,false,false).move,'hug');assert.notEqual(movementInfo('roll',4,true,true).move,'roll');
{
 // The wizard's hand is dealt fresh, never repeats a spell and always holds two freezes.
 for(let n=0;n<40;n++){const hand=dealSpells();assert.equal(hand.length,8);assert.equal(hand.filter(m=>m==='freeze').length,2);const spells=hand.filter(m=>m!=='freeze');assert.equal(new Set(spells).size,6);assert.ok(spells.every(m=>SPELLS[m].text.every(Boolean)&&SPELLS[m].icon));}
 assert.notDeepEqual(dealSpells(()=>0),dealSpells(()=>.99));
 let s=openChallenge(startAdventure(['leaders','wheel']),'leaders');assert.deepEqual(s.order,[0]);assert.deepEqual(danceCues(s).map(c=>c.move),s.spells);
 assert.deepEqual(restore(JSON.stringify(s)).spells,s.spells);assert.deepEqual(restore(JSON.stringify({...s,spells:['nope']})).spells,[]);
 s=advance(s);assert.equal(s.left,danceDuration(s));const seen=[];while(s.phase==='dance'){seen.push(activeCue(s).move);s=nextStep(s);}assert.deepEqual(seen,s.spells);
 s=advance(s);assert.equal(s.phase,'bloom');s=advance(s);assert.equal(s.screen,'run');assert.deepEqual(s.completed,['leaders']);
 for(const d of dances){assert.ok(d.beats.length>=7);assert.ok(d.beats.some(c=>c.move==='freeze'),d.id+' has a surprise stop');for(const c of d.beats)assert.ok(c.text.every(Boolean)&&moveNames[c.move]);bilingual(d.roles,d.id);}
 const final=openChallenge(startAdventure(),'birthday');assert.equal(danceCues(final).at(-1).move,'heart');const late={...advance(final),left:1};assert.equal(cueIndex(late),danceCues(late).length-1);
 let solo=start(false,1);solo=advance(advance(advance(advance(solo))));assert.equal(solo.screen,'home');
}

// Content
bilingual(MYSTERY_ROLES,'mystery');bilingual(FEAST_ROLES,'berries');
assert.equal(soundQuestions.length,5);for(const q of soundQuestions){assert.ok(q.riddle.every(Boolean)&&q.answerText.every(Boolean));assert.ok(q.trick.reverse||q.trick.rate!==1,q.file+' is disguised');assert.equal(new Set([q.icon,...q.decoys]).size,3,q.file+' has three different shadows');for(const word of q.answerText)assert.ok(!q.riddle.some(r=>r.includes(word)),q.file+' riddle does not give the answer away');assert.ok(fs.existsSync(new URL(`../public/sounds/${q.file}.mp3`,import.meta.url)));bilingual(q.act.roles,q.file);assert.ok(q.act.text.every(Boolean)&&q.act.pop);}
assert.deepEqual(treasures.map(t=>t.name[1]),['红色','橙色','黄色','绿色','蓝色','靛蓝色','紫色']);assert.equal(new Set(treasures.map(t=>t.color)).size,7);assert.equal(new Set(treasures.map(t=>t.act.icon)).size,7);treasures.forEach(t=>bilingual(t.act.roles,t.name[0]));bilingual(HUNT_ROLES,'hunt');
assert.deepEqual(destinations.map(d=>d.id),['space','sea','dino']);for(const d of destinations){assert.equal(LANDS[d.id].id,d.id);assert.equal(d.scenes.length,7);assert.equal(d.scenes.at(-1).pose,'party','every flight ends with a surprise');assert.ok(d.scenes.every(x=>x.text.every(Boolean)&&x.seconds>=6));}bilingual(RIDE_ROLES,'ride');
assert.equal(new Set(fruits.map(f=>f.fx)).size,5);assert.equal(toppings.length,6);
for(let n=0;n<12;n++){const spun=spinWheel({...empty(),screen:'wheel'},(n+.2)/12);assert.equal(spun.wheel.task,n);assert.equal(Math.floor(((360-spun.wheel.angle%360)%360)/30),n);assert.equal(spinWheel(spun,.99),spun);assert.equal(restore(JSON.stringify(spun)).wheel.spinning,false);}
for(const age of [2,4,6,'adult'])assert.equal(wheelTasksFor(age).length,12);assert.ok(wheelTasksFor(6)[2].text[1].includes('十岁'));

// Saving
{
 const s={...openChallenge(startAdventure(['craft','cake']),'cake'),completed:['craft'],sparkles:17,participation:{a:['p1']},crownGems:['💎','⭐'],cakeDecorations:['🍓','🕯️']};
 const r=restore(JSON.stringify(s));assert.equal(r.screen,'cake');assert.equal(r.paused,true);assert.equal(r.runTo,1);
 for(const key of ['sparkles','participation','crownGems','cakeDecorations','completed','playlist'])assert.deepEqual(r[key],s[key]);
 assert.equal(restore(JSON.stringify({...s,screen:'map'})).screen,'run','a 0.4 save on the old map continues with a run');
 assert.equal(restore(JSON.stringify({...s,sparkles:-4})).sparkles,0);assert.deepEqual(restore(JSON.stringify({...s,crownGems:['<b>']})).crownGems,[]);
 assert.equal(beginRun(r).screen,'run');
}
for(const bad of [null,'','{','[]',JSON.stringify({...empty(),index:6}),JSON.stringify({...empty(),left:900}),JSON.stringify({...empty(),screen:'nowhere'})])assert.equal(restore(bad).screen,'home');
console.log('PASS journey order, skipping, lands, dances, three ages in every game, wheel, flights and saved games');

import assert from 'node:assert/strict';import fs from 'node:fs';
import {SPELLS,activeCue,advance,beginRun,dealSpells,dances,danceCues,danceDuration,cueIndex,nextStep,nextStop,empty,restore,skipStop,start,startAdventure,completeActivity,ALL_CHALLENGES,DEFAULT_PROGRAM} from '../src/game/session.ts';
import {arrive,challengeInfo,challengeList,openChallenge} from '../src/game/challenges.ts';
import {moveFor,moveNames} from '../src/game/movements.ts';
import {poseAt} from '../src/game/poses.ts';
import {CHARMS,berries,destinations,spinWheel,soundQuestions,toppings,treasures} from '../src/game/content.ts';
import {wheelTasksFor} from '../src/game/birthdayWheel.ts';
import {LANDS} from '../src/world/lands.ts';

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
assert.equal(challengeList.length,ALL_CHALLENGES.length);assert.deepEqual(challengeList.map(c=>c.id),ALL_CHALLENGES);assert.equal(dances.length,2,'only the freeze dance and the mirror dance');assert.equal(DEFAULT_PROGRAM.filter(id=>['leaders','partners','ride'].includes(id)).length,3,'three movement games');
for(const move of Object.keys(moveNames))for(const t of [0,.25,.5,.75])assert.ok(Object.values(poseAt(move,t)).flat().every(Number.isFinite),move+' has finite geometry');
assert.notDeepEqual(poseAt('jump',.5),poseAt('hop',.5));assert.notDeepEqual(poseAt('heart',.5),poseAt('clap',.5));assert.ok(poseAt('squat',.25).y>20);assert.ok(poseAt('jump',.5).y<0);
assert.equal(moveFor('frog',2),'squat');assert.equal(moveFor('frog',4),'frog');assert.equal(moveFor('wiggle',6),'noodle');assert.equal(moveFor('jump',4,true),'clap');
{
 // Five surprises, never the same twice, each followed by a stop.
 for(let n=0;n<40;n++){const hand=dealSpells();assert.equal(hand.length,10);assert.ok(hand.every((m,i)=>(m==='freeze')===(i%2===1)));assert.equal(new Set(hand).size,6);assert.ok(hand.filter(m=>m!=='freeze').every(m=>SPELLS[m].text.every(Boolean)&&SPELLS[m].icon));}
 assert.notDeepEqual(dealSpells(()=>0),dealSpells(()=>.99));
 let s=openChallenge(startAdventure(['leaders','wheel']),'leaders');assert.deepEqual(s.order,[0]);assert.deepEqual(danceCues(s).map(c=>c.move),s.spells);
 assert.deepEqual(restore(JSON.stringify(s)).spells,s.spells);assert.deepEqual(restore(JSON.stringify({...s,spells:['nope']})).spells,[]);
 s=advance(s);assert.equal(s.left,danceDuration(s));const seen=[];while(s.phase==='dance'){seen.push(activeCue(s).move);s=nextStep(s);}assert.deepEqual(seen,s.spells);
 s=advance(s);assert.equal(s.phase,'bloom');s=advance(s);assert.equal(s.screen,'run');assert.deepEqual(s.completed,['leaders']);
 for(const d of dances)for(const c of d.beats){assert.ok(c.text.every(Boolean)&&moveNames[c.move]&&c.icon);assert.ok(c.text[1].length<=6,`${c.text[1]} is short enough to shout`);}
 assert.ok(!dances[1].beats.some(c=>c.move==='freeze'),'the mirror never stops');
 let solo=start(false,1);solo=advance(advance(advance(advance(solo))));assert.equal(solo.screen,'home');
}

// Content
assert.equal(soundQuestions.length,5);for(const q of soundQuestions){assert.ok(q.answerText.every(Boolean));assert.ok(q.trick.reverse||q.trick.rate!==1,q.file+' is disguised');assert.equal(new Set([q.icon,...q.decoys]).size,4,q.file+' has four different pictures');assert.ok(fs.existsSync(new URL(`../public/sounds/${q.file}.mp3`,import.meta.url)));}
assert.equal(treasures.length,7);for(const key of ['color','animal'])assert.equal(new Set(treasures.map(t=>t[key])).size,7);
assert.deepEqual(destinations.map(d=>d.id),['space','sea','dino']);for(const d of destinations){assert.equal(LANDS[d.id].id,d.id);assert.equal(d.scenes.length,7);assert.equal(d.scenes.at(-1).pose,'party','every flight ends with a party');for(const x of d.scenes){assert.ok(x.text.every(Boolean)&&x.seconds>=6&&moveNames[x.move]);assert.ok(fs.existsSync(new URL(`../public/audio/story-${x.pose}.mp3`,import.meta.url)),x.pose+' has its own music');}}
for(const track of ['freeze','mirror','feed'])assert.ok(fs.existsSync(new URL(`../public/audio/${track}.mp3`,import.meta.url)));
assert.equal(new Set(berries.map(f=>f.mane)).size,5);assert.ok(CHARMS.length>=4);assert.equal(toppings.length,6);
for(let n=0;n<12;n++){const spun=spinWheel({...empty(),screen:'wheel'},(n+.2)/12);assert.equal(spun.wheel.task,n);assert.equal(Math.floor(((360-spun.wheel.angle%360)%360)/30),n);assert.equal(spinWheel(spun,.99),spun);assert.equal(restore(JSON.stringify(spun)).wheel.spinning,false);}
for(const age of [2,4,6,'adult'])assert.equal(wheelTasksFor(age).length,12);assert.ok(wheelTasksFor(6)[2].text[1].includes('十岁'));

// Saving
{
 const s={...openChallenge(startAdventure(['craft','cake']),'cake'),completed:['craft'],sparkles:17,participation:{a:['p1']},crownGems:['💎','⭐'],cakeDecorations:['🍓','🕯️']};
 const r=restore(JSON.stringify(s));assert.equal(r.screen,'cake');assert.equal(r.paused,true);assert.equal(r.runTo,1);
 for(const key of ['sparkles','participation','crownGems','cakeDecorations','completed','playlist'])assert.deepEqual(r[key],s[key]);
 const herd={a:{look:3,mane:'rainbow',charm:'👑'},b:{look:0,mane:'rose',charm:''}};
 assert.deepEqual(restore(JSON.stringify({...s,herd})).herd,herd);assert.deepEqual(restore(JSON.stringify({...s,herd:{x:{look:1,mane:'url(x)',charm:''},y:null}})).herd,{});assert.deepEqual(restore(JSON.stringify({...s,herd:undefined})).herd,{});
 // A game saved before the star dance was removed goes on without it.
 const old=restore(JSON.stringify({...s,playlist:['craft','birthday','cake'],completed:['craft','birthday']}));assert.deepEqual(old.playlist,['craft','cake']);assert.deepEqual(old.completed,['craft']);assert.equal(old.screen,'cake');
 const inside=restore(JSON.stringify({...s,playlist:['craft','birthday'],screen:'play',currentChallenge:'birthday',order:[2]}));assert.equal(inside.screen,'run');assert.equal(inside.currentChallenge,null);assert.deepEqual(inside.participation,s.participation);
 assert.equal(restore(JSON.stringify({...s,order:[0,1,2]})).screen,'cake');
 assert.equal(restore(JSON.stringify({...s,screen:'map'})).screen,'run','a 0.4 save on the old map continues with a run');
 assert.equal(restore(JSON.stringify({...s,sparkles:-4})).sparkles,0);assert.deepEqual(restore(JSON.stringify({...s,crownGems:['<b>']})).crownGems,[]);
 assert.equal(beginRun(r).screen,'run');
}
for(const bad of [null,'','{','[]',JSON.stringify({...empty(),index:6}),JSON.stringify({...empty(),left:900}),JSON.stringify({...empty(),screen:'nowhere'})])assert.equal(restore(bad).screen,'home');
console.log('PASS journey order, skipping, lands, dances, moves for three ages, sounds, music files, wheel, flights and saved games');

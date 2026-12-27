import {memo} from 'react';
import {challengeInfo} from '../game/challenges';
import type {Challenge} from '../game/session';
import {art} from '../art';
import {landOf,type LandId} from './lands';
import {Spirit} from './Spirit';

const EXTRA:Partial<Record<LandId,string>>={space:'🪐',sea:'🐠',dino:'🦕',home:'🌸'};
/** What waits at the end of a flight: a moon of light with its picture inside, or the castle itself. */
export const Landmark=memo(function Landmark({land}:{land:LandId}){
 if(land==='finale')return <img className="castle-art" src={art('castle')} alt="" draggable={false}/>;
 const page=landOf(land).plate;
 if(page)return <span className={`moon-gate view view-${page}`} style={{backgroundImage:`url(${art(page)})`}}><i/></span>;
 return <span className="moon-gate"><i/><Spirit icon={EXTRA[land]??challengeInfo(land as Challenge).icon}/></span>;
});

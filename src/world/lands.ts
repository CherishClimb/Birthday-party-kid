import type {Bi,Challenge} from '../game/session.ts';

export type LandId='home'|Challenge|'finale'|'space'|'sea'|'dino';
export type Tone='rose'|'gold'|'night'|'sea';
export interface Land{
 id:LandId;name:Bi;
 /** Which wash the painted sky and forest are seen in. */
 tone:Tone;
 forest:boolean;
 /** A full storybook page instead of the travelling landscape. */
 plate?:'stump'|'berries';
}
const land=(id:LandId,de:string,zh:string,tone:Tone,forest=true,plate?:Land['plate']):Land=>({id,name:[de,zh],tone,forest,plate});
export const LANDS:Record<LandId,Land>={
 home:land('home','Rosenwald','玫瑰森林','rose'),
 sound:land('sound','Der alte Baumstumpf','老树洞','night',true,'stump'),
 hunt:land('hunt','Regenbogental','彩虹山谷','gold'),
 craft:land('craft','Goldene Lichtung','金色林间','gold'),
 leaders:land('leaders','Mondlichtung','月光林地','night'),
 partners:land('partners','Spiegelsee','镜湖','sea'),
 snack:land('snack','Beerenwiese','浆果草地','gold',true,'berries'),
 birthday:land('birthday','Sternenwald','星星森林','night'),
 wheel:land('wheel','Rosenwald','玫瑰森林','rose'),
 cake:land('cake','Rosenlichtung','玫瑰花园','rose'),
 ride:land('ride','Wolkenhafen','云海','rose',false),
 space:land('space','Sternenmeer','星海','night',false),
 sea:land('sea','Unterwasserwelt','海底世界','sea',false),
 dino:land('dino','Dinoland','恐龙岛','gold'),
 finale:land('finale','Geburtstagsschloss','生日城堡','rose',false),
};
export const landOf=(id:LandId):Land=>LANDS[id]??LANDS.home;

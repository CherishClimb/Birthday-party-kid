/** Every painted picture in the game, by file name. Rebuilt from the storybook paintings. */
const files=import.meta.glob<string>('./art/*.webp',{eager:true,query:'?url',import:'default'});
export const art=(name:string)=>files[`./art/${name}.webp`]??'';

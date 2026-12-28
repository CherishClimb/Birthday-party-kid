/** Fine line icons for the grown-ups' controls. */
const PATHS={
 bubble:'M4.5 5h15v10.5H12l-4 3.5v-3.5H4.5ZM8 8.8h8M8 11.8h5',nobubble:'M4.5 5h15v10.5H12l-4 3.5v-3.5H4.5ZM4 20.5 20.5 3',
 pause:'M9 6v12M15 6v12',play:'M8 5.5 18 12 8 18.5Z',map:'M4 7l5-2 6 2 5-2v12l-5 2-6-2-5 2ZM9 5v12M15 7v12',sound:'M5 10v4h3l4 4V6l-4 4ZM15.5 9.5q2 2.5 0 5M18 7q4 5 0 10',mute:'M5 10v4h3l4 4V6l-4 4ZM16 10l4 4M20 10l-4 4',
 close:'M7 7l10 10M17 7 7 17',cog:'M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8ZM12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2 18 18M18 6l-1.8 1.8M7.8 16.2 6 18',next:'M5 12h13M12.5 6 18.5 12l-6 6',again:'M18.5 9A7 7 0 1 0 19 14M19 4.5V9h-4.5',check:'M5 12.5 10 17.5 19.5 7',undo:'M8 6 4 10l4 4M4 10h9a5 5 0 0 1 0 10h-2',
} as const;
export const Icon=({name}:{name:keyof typeof PATHS})=><svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} fill={name==='play'?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
export const Star=()=><svg className="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 14.9 8.6 22.2 9.3 16.7 14.2 18.3 21.4 12 17.6 5.7 21.4 7.3 14.2 1.8 9.3 9.1 8.6Z" fill="#f0c266" stroke="#b9843c" strokeWidth="1" strokeLinejoin="round"/><path d="M12 4.6 13.9 9.6" stroke="#fff3d2" strokeWidth="1.3" strokeLinecap="round"/></svg>;

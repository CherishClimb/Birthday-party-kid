import React from 'react';
import {createRoot} from 'react-dom/client';
import './styles/base.css';
import './styles/world.css';
import './styles/games.css';
import './styles/finale.css';
import {App} from './app/App';
import {SAVE} from './game/session';

class Boundary extends React.Component<{children:React.ReactNode},{bad:boolean}>{
 state={bad:false};
 static getDerivedStateFromError(){return {bad:true};}
 render(){return this.state.bad?<main className="recovery"><h1>魔法打了个盹<br/>Eine kleine Zauberpause</h1><button className="btn" onClick={()=>location.reload()}>重新打开 · Neu laden</button><button className="btn soft" onClick={()=>{try{localStorage.removeItem(SAVE);}catch{}location.reload();}}>重新开始 · Neu beginnen</button></main>:this.props.children;}
}
createRoot(document.getElementById('root')!).render(<Boundary><App/></Boundary>);

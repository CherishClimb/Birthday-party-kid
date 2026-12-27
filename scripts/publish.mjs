/** Puts the finished build (dist/) online: it becomes the only content of the gh-pages branch.
 *  Run `npm run build` first, then `node scripts/publish.mjs`. */
import {execFileSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const git=(args,cwd)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
const root=git(['rev-parse','--show-toplevel']),remote=git(['remote','get-url','origin'],root),dist=path.join(root,'dist');
if(!fs.existsSync(path.join(dist,'index.html')))throw new Error('dist/ is missing: run "npm run build" first');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'birthday-site-'));
try{
 // The pictures of the old version are not used any more and stay at home.
 fs.cpSync(dist,folder,{recursive:true,filter:from=>path.relative(dist,from)!=='art'});
 fs.writeFileSync(path.join(folder,'.nojekyll'),'');
 git(['init','-q','-b','gh-pages'],folder);for(const key of ['user.name','user.email'])git(['config',key,git(['config',key],root)],folder);git(['add','-A'],folder);
 git(['commit','-q','-m',`Publish ${git(['rev-parse','--short','HEAD'],root)}`],folder);
 git(['push','--force',remote,'gh-pages'],folder);
 console.log('Published to the gh-pages branch. The page updates within a minute or two.');
}finally{fs.rmSync(folder,{recursive:true,force:true});}

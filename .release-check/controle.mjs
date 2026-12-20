import {spawnSync} from 'node:child_process';
import {existsSync, readdirSync, unlinkSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(process.argv[2] || '.next/static');
const home=dirname(fileURLToPath(import.meta.url));
const cli=join(home,'node_modules/bla-agents/dist/cli.js');
if (!existsSync(join(root,'chunks'))) throw Error('Dossier Next.js attendu avec chunks');
function check(dir){
 for(const f of readdirSync(dir,{withFileTypes:true})){
  if(process.env.VERCEL==='1' && root===resolve('.next/static') && f.isFile() && /\.(js|css)\.map$/i.test(f.name)){
    unlinkSync(join(dir,f.name));
    continue;
  }
  if(f.isSymbolicLink() || /\.map(?:\.gz|\.br)?$/i.test(f.name)) throw Error('Publication bloquée : '+join(dir,f.name));
  if(f.isDirectory()) check(join(dir,f.name));
 }
}
check(root);
const scan=spawnSync(process.execPath,[cli,'inspect-release',root,'--json'],{encoding:'utf8',timeout:120000,maxBuffer:16000000});
if(scan.status!==0) throw Error('Analyse BLA impossible');
const result=JSON.parse(scan.stdout);
console.log(root,result.status,result.filesInspected,result.findings.length);
if(result.status!=='complete'||!result.filesInspected||result.findings.length||result.limitations.length) process.exitCode=1;


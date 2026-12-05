import {readdirSync} from 'node:fs';import {spawnSync} from 'node:child_process';import path from 'node:path';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(dir,x.name)):[path.join(dir,x.name)]);}
const files=[...readdirSync('.').filter(x=>x.endsWith('.mjs')),...['public','scripts','tests'].flatMap(walk).filter(x=>/\.(mjs|js)$/.test(x))];
for(const file of files){const r=spawnSync(process.execPath,['--check',file],{stdio:'inherit'});if(r.status!==0)process.exit(r.status||1);}
console.log(files.length+' JavaScript dosyası sözdizimi kontrolünden geçti.');

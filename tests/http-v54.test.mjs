import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
test('isolated HTTP server: security headers, admin access, cross-origin writes, logout', {timeout:30000},async t=>{
 const dir=await mkdtemp(path.join(tmpdir(),'td-v54-test-'));
 const child=spawn(process.execPath,['server.mjs'],{env:{PATH:process.env.PATH,HOME:process.env.HOME||dir,NODE_ENV:'test',PORT:'0',DATA_DIR:dir,ADMIN_PATH:'test-panel-v54',ADMIN_PASSWORD:'test-only-password-long',SESSION_SECRET:'test-only-session-secret-at-least-24'},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve));}await rm(dir,{recursive:true,force:true});});
 let output='';const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Isolated server did not start')),15000);child.stdout.on('data',b=>{output+=b.toString();const m=output.match(/ThreeDee hazır\. Port: (\d+)/);if(m){clearTimeout(timer);resolve(Number(m[1]));}});child.stderr.on('data',b=>{output+=b.toString();});child.once('error',e=>{clearTimeout(timer);reject(e);});child.once('exit',code=>{clearTimeout(timer);reject(Error('Isolated server exit '+code+' '+output.slice(-1000)));});});
 const base='http://127.0.0.1:'+port;const req=(p,method='GET',body,cookie,origin)=>fetch(base+p,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...(origin?{Origin:origin}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const health=await req('/health');assert.equal(health.status,200);assert.equal(health.headers.get('x-content-type-options'),'nosniff');assert.match(health.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.equal((await req('/api/admin')).status,401);assert.equal((await req('/api/support/admin/notices')).status,401);assert.equal((await req('/api/custom-designs/mine')).status,401);assert.equal((await req('/api/login','POST',{password:'test-only-password-long'},null,'https://example.invalid')).status,403);
 const login=await req('/api/login','POST',{password:'test-only-password-long'},null,base);assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];assert.equal((await req('/api/admin','GET',undefined,cookie)).status,200);assert.equal((await req('/api/logout','POST',{},cookie,base)).status,200);assert.equal((await req('/api/admin','GET',undefined,cookie)).status,401);assert.equal((await req('/')).status,200);assert.equal((await req('/hesabim')).status,200);assert.equal((await req('/sitemap.xml')).status,200);
});

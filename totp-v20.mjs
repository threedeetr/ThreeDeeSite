import {createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function makeSecret(){let bits=0,v=0,out='';for(const b of randomBytes(20)){v=(v<<8)|b;bits+=8;while(bits>=5){out+=alphabet[(v>>>(bits-5))&31];bits-=5;}}return out;}
function decode(s){let bits=0,v=0,out=[];for(const c of s){const n=alphabet.indexOf(c);if(n<0)throw Error('TOTP anahtarı geçersiz');v=(v<<5)|n;bits+=5;if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8;}}return Buffer.from(out);}
export function codeFor(s,t){const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(t));const h=createHmac('sha1',decode(s)).update(b).digest();return String((h.readUInt32BE(h.at(-1)&15)&0x7fffffff)%1000000).padStart(6,'0');}
export function matchCode(s,code,now=Date.now()){if(typeof code!=='string'||!/^\d{6}$/.test(code))return null;const t=Math.floor(now/30000);for(const n of [t,t-1,t+1])if(timingSafeEqual(Buffer.from(codeFor(s,n)),Buffer.from(code)))return n;return null;}

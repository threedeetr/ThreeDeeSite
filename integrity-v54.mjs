export function makeSerial(){let tail=Promise.resolve();return fn=>{const p=tail.then(fn);tail=p.catch(()=>{});return p;};}

export function createVersionedStore({request,endpoint,onConflict=()=>{},clock=Date.now}){
 const query=id=>endpoint+'?id=eq.'+encodeURIComponent(id);
 const read=async id=>{const rows=await (await request(query(id)+'&select=payload,updated_at')).json();if(!Array.isArray(rows)||rows.length>1)throw Error('Depolama yanıtı geçersiz.');if(rows.length&&(!rows[0].updated_at||!Number.isFinite(Date.parse(rows[0].updated_at))))throw Error('Depolama sürümü eksik.');return rows[0]||null;};
 const conflict=id=>{onConflict(id);const e=Error('Veri başka bir sunucuda değişti. Eski kayıtla işlem yapılmadı. Lütfen tekrar dene.');e.status=503;throw e;};
 function record(id){let version,loaded=false;
  async function load(){const row=await read(id);version=row?.updated_at??null;loaded=true;return row?.payload??null;}
  async function save(payload){if(!loaded)throw Error('Kayıt yüklenmeden yazılamaz.');const previous=version;const ts=new Date(Math.max(clock(),previous?Date.parse(previous)+1:0)).toISOString();const opts={method:previous===null?'POST':'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(previous===null?{id,payload,updated_at:ts}:{payload,updated_at:ts})};let response;try{response=await request(previous===null?endpoint+'?select=updated_at':query(id)+'&updated_at=eq.'+encodeURIComponent(previous)+'&select=updated_at',opts);}catch(e){if(e.httpStatus===409)return conflict(id);throw e;}const rows=await response.json();if(!Array.isArray(rows)||rows.length!==1||typeof rows[0].updated_at!=='string')return conflict(id);version=rows[0].updated_at;}
  return {load,save};
 }
 return {record,read:async id=>(await read(id))?.payload??null};
}

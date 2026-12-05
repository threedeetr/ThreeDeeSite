import {randomUUID} from 'node:crypto';
const types=['product','basket_percent','basket_fixed','quantity','shipping','coupon'];
const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
export function validateCampaign(b,products,fail,old){
 const title=String(b.title||'').trim().slice(0,100),type=b.type;
 if(!title||!types.includes(type))fail('Kampanya adı ve türü gerekli.');
 const value=Number(b.value),minimum=Number(b.minimum||0),quantity=Number(b.quantity||1);
 if(type!=='shipping'&&!num(value,.01,['product','basket_percent','quantity','coupon'].includes(type)?99:1000000))fail('İndirim değeri geçersiz. Yüzde en fazla 99.');
 if(!num(minimum,0,10000000)||!Number.isInteger(quantity)||quantity<1||quantity>1000)fail('Sepet koşulu geçersiz.');
 if(type==='shipping'&&minimum<=0)fail('Ücretsiz kargo için alt tutar gir.');
 if(!['all','selected'].includes(b.scope))fail('Ürün kapsamı seç.');
 const ids=b.scope==='all'?[]:[...new Set(Array.isArray(b.productIds)?b.productIds:[])];
 if(b.scope==='selected'&&(!ids.length||ids.length>1000||ids.some(id=>!products.some(p=>p.id===id))))fail('Geçerli ürünler seç.');
 if(type==='shipping'&&b.scope!=='all')fail('Kargo kampanyası tüm mağazaya uygulanır.');
 const code=type==='coupon'?String(b.code||'').trim().toUpperCase():'';
 if(type==='coupon'&&!/^[A-Z0-9_-]{2,30}$/.test(code))fail('Geçerli kupon kodu gir.');
 const start=String(b.start||''),end=String(b.end||'');
 const dateOk=s=>!s||(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s);
 if(!dateOk(start)||!dateOk(end)||(start&&end&&start>end))fail('Tarih aralığı geçersiz.');
 const restricted=['coupon','basket_percent','basket_fixed'].includes(type);const maxUses=restricted?Number(b.maxUses||0):0,perMember=restricted?Number(b.perMember||0):0,firstOrder=restricted&&b.firstOrder===true;if(!Number.isSafeInteger(maxUses)||maxUses<0||maxUses>1000000||!Number.isSafeInteger(perMember)||perMember<0||perMember>1000)fail('Kampanya kullanım sınırı geçersiz.');
 if(b.enabled===true&&b.confirmed!==true)fail('Kampanya koşullarını kontrol edip onayla.');
 return {id:old?.id||randomUUID(),title,type,value:type==='shipping'?0:value,minimum:type==='product'?0:minimum,quantity:type==='quantity'?quantity:1,scope:b.scope,productIds:ids,code,start,end,maxUses,perMember,firstOrder,enabled:b.enabled===true,confirmed:b.confirmed===true};
}
export function activeCampaigns(db,now=Date.now()){
 const date=new Date(now+3*3600000).toISOString().slice(0,10);
 return (db.campaigns||[]).filter(c=>c.enabled&&c.confirmed&&(!c.start||date>=c.start)&&(!c.end||date<=c.end));
}
export const applies=(c,p)=>c.scope==='all'||c.productIds.includes(p.id);
const tl=n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(n)+' TL';
export function campaignText(c){const scope=c.scope==='selected'?'Seçili ürünlerde ':'';const minimum=c.minimum?tl(c.minimum)+' ve üzeri ':'';if(c.firstOrder) return scope+minimum+'ilk siparişte '+(c.type==='basket_fixed'?tl(c.value):'%'+c.value)+' indirim'+(c.type==='coupon'?' · '+c.code:'')+' (üyelik ve kullanım koşulları geçerli)';switch(c.type){case 'product':return scope+'%'+c.value+' ürün indirimi';case 'basket_percent':return scope+minimum+'sepette %'+c.value+' indirim';case 'basket_fixed':return scope+minimum+'sepette '+tl(c.value)+' indirim';case 'quantity':return scope+c.quantity+' adet ve üzeri '+minimum+'%'+c.value+' indirim';case 'shipping':return tl(c.minimum)+' ve üzeri siparişlerde ücretsiz kargo';case 'coupon':return scope+minimum+c.code+' koduyla %'+c.value+' indirim';default:return '';}}
export function publicCatalogue(db,now=Date.now()){
 const active=activeCampaigns(db,now);const products=db.products.map(p=>{
 if(!p.active||p.stock!=='available'||!p.price)return p;
 const eligible=active.filter(c=>applies(c,p));const discount=eligible.filter(c=>c.type==='product').sort((a,b)=>b.value-a.value)[0];
 const price=discount?Math.round(p.price*100*(1-discount.value/100))/100:p.price;
 const conditional=eligible.filter(c=>c.type!=='product');
 return {...p,...(discount&&price>0&&price<p.price?{oldPrice:p.price,price,discountPercent:discount.value}:{}),campaignNotes:conditional.map(campaignText)};
 });
 return {...db,products,publicCampaigns:active.filter(c=>c.scope==='all'||db.products.some(p=>p.active&&applies(c,p))).map(c=>({id:c.id,text:campaignText(c),type:c.type}))};
}
export function createCampaignHandler({getDb,mutate,json,body,fail}){return async(req,res,p,m)=>{
 const base='/api/admin/campaigns';if(p===base&&m==='GET'){json(res,200,{campaigns:getDb().campaigns||[],products:getDb().products.map(({id,name,active,price})=>({id,name,active,price}))});return true;}
 const match=p.match(/^\/api\/admin\/campaigns\/([a-f0-9-]{36})$/);
 if(p===base&&m==='POST'||match&&m==='PUT'){const b=await body(req);const result=await mutate(d=>{d.campaigns??=[];const index=match?d.campaigns.findIndex(c=>c.id===match[1]):-1;if(match&&index<0)fail('Kampanya bulunamadı.',404);if(!match&&d.campaigns.length>=100)fail('En fazla 100 kampanya.');const c=validateCampaign(b,d.products,fail,d.campaigns[index]);if(c.type==='coupon'&&d.campaigns.some(x=>x.id!==c.id&&x.type==='coupon'&&x.code===c.code&&x.enabled&&c.enabled))fail('Bu kupon kodu başka bir etkin kampanyada kullanılıyor.',409);if(index>=0)d.campaigns[index]=c;else d.campaigns.push(c);return c;});json(res,200,{campaign:result});return true;}
 if(match&&m==='DELETE'){await mutate(d=>{d.campaigns=(d.campaigns||[]).filter(c=>c.id!==match[1]);});json(res,200,{ok:true});return true;}return false;
};}

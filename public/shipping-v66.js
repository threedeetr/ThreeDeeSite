// Official carrier pages. Only Sürat's observed number parameter is prefilled.
export const carriers=Object.freeze({
 yurtici:{name:'Yurtiçi Kargo',url:'https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula'},
 aras:{name:'Aras Kargo',url:'https://www.araskargo.com.tr/'},
 dhl:{name:'DHL eCommerce (MNG)',url:'https://www.dhlecommerce.com.tr/gonderitakip'},
 surat:{name:'Sürat Kargo',url:'https://www.suratkargo.com.tr/KargoTakip/'},
 ptt:{name:'PTT Kargo',url:'https://www.ptt.gov.tr/tr'},
 hepsijet:{name:'hepsiJET',url:'https://www.hepsijet.com/'},
 other:{name:'Diğer',url:''}
});
export function trackingUrl(carrier,number){if(!Object.hasOwn(carriers,carrier))return '';const url=carriers[carrier].url;if(carrier!=='surat')return url;const u=new URL(url);u.searchParams.set('kargotakipno',number);return u.href;}
export function validateShipment(input,fail){const carrier=input?.carrier;if(typeof carrier!=='string'||!Object.hasOwn(carriers,carrier))fail('Kargo firması seç.',400);const number=typeof input.number==='string'?input.number.trim():'';if(!/^[A-Za-z0-9][A-Za-z0-9 -]{1,78}[A-Za-z0-9]$/.test(number))fail('Geçerli kargo takip numarası gir (3–80 karakter).',400);const otherName=typeof input.otherName==='string'?input.otherName.trim():'';if(carrier==='other'&&(!otherName||otherName.length>80||/[<>\x00-\x1f]/.test(otherName)))fail('Kargo firması adını yaz.',400);return {carrier,name:carrier==='other'?otherName:carriers[carrier].name,number,url:trackingUrl(carrier,number)};}
export function applyShipping(order,input,nextStatus,fail,now=Date.now()){const moving=['shipped','delivered'].includes(nextStatus),wasMoving=['shipped','delivered'].includes(order.status);if(input.shipment!==undefined&&input.shipment!==null){if(!moving)fail('Kargo bilgileri yalnız kargoya verilen veya teslim edilen siparişe eklenebilir.',409);const next=validateShipment(input.shipment,fail);order.shipmentV66=next;order.tracking=next.number;}else if(!wasMoving&&nextStatus==='shipped'){fail('Kargoya vermeden önce kargo firması ve takip numarası gir.',409);}else if(moving&&!order.shipmentV66&&input.tracking!==undefined&&String(input.tracking)!==String(order.tracking||'')){fail('Takip bilgisini güncellemek için kargo firması ve takip numarası seç.',409);}
 const at=new Date(now).toISOString();if(nextStatus==='shipped'&&order.status!=='shipped')order.shippedAt??=at;if(nextStatus==='delivered'&&order.status!=='delivered')order.deliveredAt??=at;return order;}
export function shippingChanged(a,b){return JSON.stringify(a.shipmentV66||a.tracking||'')!==JSON.stringify(b.shipmentV66||b.tracking||'');}

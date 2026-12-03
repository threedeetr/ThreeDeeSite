// Sort a filtered copy of the catalogue; unknown prices remain at the end.
export function sortProducts(rows,mode,ratings={},sales={}){
 const result=rows.slice();
 if(mode==='price-asc'||mode==='price-desc')result.sort((a,b)=>a.price==null?(b.price==null?0:1):b.price==null?-1:(mode==='price-asc'?1:-1)*(a.price-b.price));
 if(mode==='rating')result.sort((a,b)=>(ratings[b.id]?.average||0)-(ratings[a.id]?.average||0)||(ratings[b.id]?.count||0)-(ratings[a.id]?.count||0));
 if(mode==='sales')result.sort((a,b)=>(sales[b.id]||0)-(sales[a.id]||0));
 return result;
}

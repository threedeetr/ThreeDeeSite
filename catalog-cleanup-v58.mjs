// Remove obsolete external store fields without touching stock, prices or orders.
export function stripExternalStoreFields(db){
 if(db.settings){delete db.settings.shopUrl;delete db.settings.multiUrl;}
 for(const p of db.products||[])delete p.shopUrl;
 return db;
}

// Keep two local snapshots per account and world, apart from localStorage quota.
let db;
function connect(){
 if(!db)db=new Promise((resolve,reject)=>{
   const r=indexedDB.open('vszs-rescue',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('copies');
   r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result);
 });
 return db;
}
export async function copies120(key){
 const database=await connect();
 return new Promise((resolve,reject)=>{
   const r=database.transaction('copies').objectStore('copies').get(key);
   r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);
 });
}
export async function backup120(key,raw){
 try{
   const database=await connect();
   const store=database.transaction('copies','readwrite').objectStore('copies');
   if(raw===null){store.delete(key);return;}
   const q=store.get(key);
   q.onsuccess=()=>{
     const prev=q.result||[];
     if(prev.length&&Date.now()-prev[0].at<300000)return;
     store.put([{at:Date.now(),raw},...prev.slice(0,1)],key);
   };
 }catch{/* private browsing may disable IndexedDB */}
}

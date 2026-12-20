// The ticket is local to one authenticated session. Room codes are private invitations.
export class Rooms {
 constructor(db,coop,save,load,notify){
   Object.assign(this,{db,coop,save,load,notify});
   this.chain=Promise.resolve();this.code=null;
 }
 async call(op,room,payload){
   if(!this.db)throw Error('Keine Cloud-Verbindung');
   const {data,error}=await this.db.rpc('dauerwelt',{op,room,ticket:this.ticket,payload});
   if(error)throw Error(error.message);
   return data;
 }
 snapshot(){
   const data=this.save();delete data.profile;return data;
 }
 async open(code,name){
   this.ticket=crypto.randomUUID();
   const result=code?await this.call('join',code,null):await this.call('create','',this.snapshot());
   this.code=code||result.code;
   try{localStorage.setItem('vszs-room',this.code);}catch{}
   if(result.host){
     if(!await this.coop.host(this.code,name))throw Error('Verbindung fehlgeschlagen. Nach 32 Sekunden erneut versuchen.');
     if(result.data)this.load(result.data);
     this.timer=setInterval(()=>this.commit(),10000);
   }else{
     const r=await this.coop.join(this.code,name);
     if(r.error)throw Error('Raum belegt oder Übergabe läuft. In 32 Sekunden erneut versuchen.');
     this.load(r.snap);
   }
 }
 commit(leaving=false){
   if(leaving)clearInterval(this.timer);
   this.chain=this.chain.then(async()=>{
     if(!this.coop.isHost)return false;
     try{
       await this.call(leaving?'release':'save',this.code,this.snapshot());
       return true;
     }catch(e){
       this.notify('Dauerwelt konnte nicht speichern · '+e.message,true);
       if(e.message.includes('abgelaufen')){
         clearInterval(this.timer);this.coop.leave();this.lost();
       }
       return false;
     }
   });
   return this.chain;
 }
 lost(){
   if(this.reconnecting)return;
   this.reconnecting=true;
   this.notify('Hostwechsel · Welt wird neu verbunden.');
   const u=new URL(location.href);u.searchParams.set('join',this.code);u.searchParams.set('recover','1');
   setTimeout(()=>location.replace(u),1300);
 }
}

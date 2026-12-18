import { createClient } from 'npm:@supabase/supabase-js@2.95.3'
const url = Deno.env.get('SUPABASE_URL')!
const role = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const headers = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Cache-Control':'no-store'}
const reply = (data: object) => Response.json(data,{headers})
const fail = (error:string) => reply({error})
const hex = (bytes:Uint8Array) => Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
const hash = async (s:string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))))
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers})
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>2048)return fail('input')
 try{
  const client=createClient(url,role,{auth:{persistSession:false,autoRefreshToken:false}})
  const jwt=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if(!jwt)return fail('session')
  const {data:{user},error}=await client.auth.getUser(jwt)
  if(error||!user)return fail('session')
  const {action,name,password,code}=await req.json()
  const codes=client.from('spielkonto_codes')
  if(action==='issue'){
    const spielname=user.app_metadata.spielname
    if(!spielname||user.is_anonymous)return fail('session')
    const secret=hex(crypto.getRandomValues(new Uint8Array(16)))
    const {error}=await codes.upsert({user_id:user.id,spielname,digest:await hash(secret)},{onConflict:'user_id'})
    if(error)return fail('server')
    return reply({code:secret})
  }
  if(typeof name!=='string'||!/^[a-z0-9][a-z0-9_]{2,19}$/.test(name))return fail('name')
  if(typeof password!=='string'||password.length<12||new TextEncoder().encode(password).length>72||!password.trim())return fail('password')
  if(action==='create'&&user.is_anonymous){
    // One account per guest session, including concurrent calls. Never accept an ID from the client.
    const h=await hash('spielkonto:'+user.id)
    const id=[h.slice(0,8),h.slice(8,12),'4'+h.slice(13,16),'8'+h.slice(17,20),h.slice(20,32)].join('-')
    const {error}=await client.auth.admin.createUser({id,email:name+'@spieler.invalid',email_confirm:true,password,app_metadata:{spielname:name}})
    if(error)return fail(error.code==='email_exists'||error.code==='user_already_exists'?'taken':error.code==='weak_password'?'password':'create')
    return reply({ok:true})
  }
  if(action==='reset'){
    if(typeof code!=='string'||!/^[a-f0-9]{32}$/.test(code))return fail('code')
    // Claim the code once, atomically, even if two devices submit at the same time.
    const digest=await hash(code)
    const {data,error}=await codes.delete().eq('spielname',name).eq('digest',digest).select('user_id').maybeSingle()
    if(error)return fail('server')
    if(!data)return fail('code')
    const {error:changed}=await client.auth.admin.updateUserById(data.user_id,{password})
    if(changed){
      await client.from('spielkonto_codes').insert({user_id:data.user_id,spielname:name,digest})
      return fail(changed.code==='weak_password'||changed.code==='same_password'?'password':'server')
    }
    return reply({ok:true})
  }
  return fail('input')
 }catch{return fail('server')}
})

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalog,unlockTech} from '../src/catalog.js';
import {loginError} from '../src/signin.js';
import {BUILDINGS} from '../src/data.js';
test('search covers all groups, filter requires both research and stock',()=>{
 const known=new Set(['wand','schiene']);
 const items=(q,ready=false)=>catalog(0,q,new Set(),known,k=>k==='wand',ready);
 assert.ok(items('gleis').includes('schiene'));
 assert.ok(!items('gleis',true).length);
 assert.deepEqual(items('holz',true),['wand']);
 assert.ok(items('bruecke').includes('bruecke'));
 for(const k of Object.keys(BUILDINGS))assert.ok(unlockTech(k),k);
});
test('favorites retain order and ignore unknown keys',()=>{
 const results=catalog(-1,'',new Set(['wand','nichts','boden']),new Set(['wand','boden']),()=>true,false);
 assert.deepEqual(results,['wand','boden']);
});
test('authentication messages distinguish delivery and verification failures',()=>{
 assert.match(loginError({status:429}),/Warte/);
 assert.match(loginError({code:'otp_expired'}),/abgelaufen/);
 assert.match(loginError({code:'email_address_not_authorized'}),/Maildienst/);
 assert.match(loginError({status:400},true),/Bestätigung/);
});

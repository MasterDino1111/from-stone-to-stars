import test from 'node:test';
import assert from 'node:assert/strict';
import {mailPause,reserveMail} from '../src/signin.js';

test('tabs share a bounded retry time without writing account data',()=>{
 const old=globalThis.localStorage;
 let value;
 try{
   globalThis.localStorage={setItem(k,v){value=v;},getItem(){return value;}};
   const first=reserveMail();
   assert.equal(mailPause(first-1),first);
   assert.equal(mailPause(first),0);
   const limited=reserveMail(300000);
   assert.equal(mailPause(limited-220000),limited);
   assert.equal(value,String(limited));
   value='Infinity';
   assert.equal(mailPause(),0);
 }finally{if(old)globalThis.localStorage=old;else delete globalThis.localStorage;}
});

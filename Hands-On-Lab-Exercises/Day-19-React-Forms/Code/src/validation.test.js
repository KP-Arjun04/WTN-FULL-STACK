import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistration } from './validation.js';
const valid={name:'Maya',roll:'12',email:'maya@example.com',department:'Computing',gender:'F'};
test('accepts complete registration',()=>assert.equal(validateRegistration(valid),''));
test('rejects missing name, invalid roll and email',()=>{
  for(const changes of [{name:''},{roll:'abc'},{email:'bad'},{department:''},{gender:''}])
    assert.notEqual(validateRegistration({...valid,...changes}),'');
});

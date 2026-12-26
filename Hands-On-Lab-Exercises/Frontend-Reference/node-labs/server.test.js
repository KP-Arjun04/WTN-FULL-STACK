import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from './server.js';
test('serves a student and reports missing records',async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {
    const base='http://127.0.0.1:'+server.address().port;
    const response=await fetch(base+'/students/1');
    assert.equal((await response.json()).studentName,'Maya');
    assert.equal((await fetch(base+'/students/99')).status,404);
  } finally { await new Promise(resolve=>server.close(resolve)); }
});

const test=require('node:test');
const assert=require('node:assert/strict');
const {generate,publicPem,readPublic,encrypt,decrypt}=require('../static/app.js');
const pair=generate();
test('Export and import public PEM',async()=>{
  const keys=await pair;
  const key=await readPublic(await publicPem(keys.publicKey));
  assert.equal(key.algorithm.modulusLength,2048);
  const text='Halo, Dion! 🌿';
  assert.equal(await decrypt(keys.privateKey,await encrypt(key,text)),text);
});
test('Private key stays non-extractable',async()=>{
  assert.equal((await pair).privateKey.extractable,false);
});
test('Two encryptions recover the same text',async()=>{
  const {publicKey,privateKey}=await pair;
  const results=await Promise.all([1,2].map(()=>encrypt(publicKey,'KRIPTO')));
  assert.notEqual(...results);
  for(const c of results)assert.equal(await decrypt(privateKey,c),'KRIPTO');
});
test('Limit counts UTF-8 bytes',async()=>{
  const {publicKey,privateKey}=await pair;
  const text='é'.repeat(95);
  assert.equal(await decrypt(privateKey,await encrypt(publicKey,text)),text);
  await assert.rejects(encrypt(publicKey,text+'a'),RangeError);
  await assert.rejects(encrypt(publicKey,''),RangeError);
});
test('Different recipient cannot open message',async()=>{
  const c=await encrypt((await pair).publicKey,'demo');
  await assert.rejects(decrypt((await generate()).privateKey,c));
});
test('Reject malformed public key',async()=>{await assert.rejects(readPublic('invalid'))});

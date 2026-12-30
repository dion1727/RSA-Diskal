'use strict';
const algorithm = {name:'RSA-OAEP',hash:'SHA-256'};
const encode = text => new TextEncoder().encode(text);
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const un64 = text => Uint8Array.from(atob(text.replace(/\s/g,'')),char=>char.charCodeAt(0));

async function generate() {
  return crypto.subtle.generateKey({...algorithm,modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},false,['encrypt','decrypt']);
}
async function publicPem(key) {
  const body=b64(await crypto.subtle.exportKey('spki',key));
  return ['-----BEGIN PUBLIC KEY-----',...body.match(/.{1,64}/g),'-----END PUBLIC KEY-----'].join('\n');
}
async function readPublic(text) {
  const data=un64(text.replace('-----BEGIN PUBLIC KEY-----','').replace('-----END PUBLIC KEY-----',''));
  const key=await crypto.subtle.importKey('spki',data,algorithm,false,['encrypt']);
  if(key.algorithm.modulusLength!==2048) throw Error('Key size');
  return key;
}
async function encrypt(key,text) {
  const data=encode(text);
  if(!data.length || data.length>190) throw RangeError('Isi pesan 1–190 byte UTF-8.');
  return b64(await crypto.subtle.encrypt({name:algorithm.name},key,data));
}
async function decrypt(key,text) {
  const bytes=await crypto.subtle.decrypt({name:algorithm.name},key,un64(text));
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
}
if(typeof module!=='undefined') module.exports={generate,publicPem,readPublic,encrypt,decrypt};
if(typeof document!=='undefined') {
  const el=id=>document.getElementById(id);
  let keys;
  function show(){
    const links=[...document.querySelectorAll('nav a')];
    const link=links.find(a=>a.hash===location.hash)||links[0];
    links.forEach(a=>a.classList.toggle('active',a===link));
    document.querySelectorAll('section').forEach(s=>s.hidden='#'+s.id!==link.hash);
    el('title').textContent=link.textContent;
    el('notice').textContent='';
    window.scrollTo(0,0);
  }
  window.onhashchange=show;
  show();
  function action(button,fn){
    button.onclick=async()=>{
      button.disabled=true;
      try{el('notice').textContent=await fn()||''}
      catch(e){el('notice').textContent=e instanceof RangeError?e.message:'Operasi gagal. Periksa masukan dan kunci yang digunakan.'}
      finally{button.disabled=false}
    };
  }
  const needKey='Buat pasangan kunci di menu Kunci saya terlebih dahulu.';
  action(el('generate'),async()=>{
    if(keys&&!confirm('Ganti kunci? Pesan lama tidak dapat dibuka lagi dengan kunci baru.'))return;
    const pair=await generate();
    const pem=await publicPem(pair.publicKey);
    if(!el('recipient').value||el('recipient').value===el('pub').value)el('recipient').value=pem;
    keys=pair;
    el('pub').value=pem;
    el('state').textContent='Kunci aktif di tab ini';
    el('generate').textContent='Ganti pasangan kunci';
    for(const id of ['cipher','plain','one','two'])el(id).value='';
    el('verdict').textContent='';
    return 'Pasangan kunci siap digunakan.';
  });
  action(el('own'),()=>{if(!keys)return needKey;el('recipient').value=el('pub').value});
  el('message').oninput=()=>{el('size').textContent=encode(el('message').value).length+' / 190 byte';el('cipher').value=''};
  el('recipient').oninput=()=>el('cipher').value='';
  el('input').oninput=()=>el('plain').value='';
  action(el('seal'),async()=>{
    el('cipher').value='';
    const key=await readPublic(el('recipient').value);
    el('cipher').value=await encrypt(key,el('message').value);
  });
  action(el('test'),()=>{
    if(!el('cipher').value)return 'Enkripsi teks terlebih dahulu.';
    el('input').value=el('cipher').value;
    el('plain').value='';
    location.hash='decrypt';
  });
  action(el('open'),async()=>{
    el('plain').value='';
    if(!keys)return 'Gunakan tab penerima yang membuat kunci.';
    el('plain').value=await decrypt(keys.privateKey,el('input').value);
  });
  action(el('run'),async()=>{
    if(!keys)return needKey;
    const pair=keys,text=el('sample').value;
    const a=await encrypt(pair.publicKey,text),b=await encrypt(pair.publicKey,text);
    el('one').value=a;el('two').value=b;
    const match=await decrypt(pair.privateKey,a)===text && await decrypt(pair.privateKey,b)===text;
    el('verdict').textContent=a!==b&&match?'Hasil A dan B berbeda. Keduanya kembali ke pesan asli.':'Periksa hasil eksperimen.';
  });
  document.querySelectorAll('[data-copy]').forEach(b=>action(b,async()=>{
    const field=el(b.dataset.copy);
    if(!field.value)return 'Belum ada hasil untuk disalin.';
    try{await navigator.clipboard.writeText(field.value);return 'Tersalin.'}
    catch{field.select();return 'Teks dipilih. Tekan Ctrl+C atau Cmd+C.'}
  }));
}

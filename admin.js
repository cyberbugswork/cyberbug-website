const $=i=>document.getElementById(i),C=window.CFG||{},say=t=>$('msg').textContent=t;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
if(!C.url)say('Add your Supabase URL and key to config.js first.');
const db=supabase.createClient(C.url,C.key);let edit=null;
const btn=(t,f)=>el('button',{className:'btn',textContent:t,onclick:f});
async function show(){
 const{data:{session}}=await db.auth.getSession();$('login').hidden=!!session;$('panel').hidden=true;if(!session)return;
 const{data:ok}=await db.rpc('is_admin');if(!ok){await db.auth.signOut();$('login').hidden=false;return say('This account is not an admin.')}
 $('panel').hidden=false;
 const a=await db.from('items').select().order('created_at'),b=await db.from('orders').select().order('created_at',{ascending:false});
 $('items').replaceChildren(...(a.data||[]).map(x=>el('div',{className:'card'},x.image_url?el('img',{src:x.image_url,alt:''}):'',el('h3',{textContent:x.title}),el('p',{textContent:x.kind}),
  btn('Edit',()=>{edit=x.id;$('h').textContent='Edit item';$('kind').value=x.kind;$('title').value=x.title;$('desc').value=x.description||'';$('price').value=x.price||'';$('f').scrollIntoView()}),' ',
  btn('Delete',()=>del('items',x.id)))));
 $('orders').replaceChildren(...(b.data||[]).map(o=>el('div',{className:'card'},el('h3',{textContent:o.name}),el('p',{textContent:o.contact}),el('p',{textContent:o.services}),el('p',{textContent:o.message}),btn('Delete',()=>del('orders',o.id)))))}
let armed;
async function del(t,id){if(armed!==t+id){armed=t+id;return say('Press Delete again to confirm.')}const{error}=await db.from(t).delete().eq('id',id);say(error?error.message:'Deleted.');show()}
$('login').onsubmit=async e=>{e.preventDefault();const{error}=await db.auth.signInWithPassword({email:$('em').value,password:$('pw').value});say(error?error.message:'');show()};
$('out').onclick=async()=>{await db.auth.signOut();show()};
$('f').onreset=()=>{edit=null;$('h').textContent='Add item'};
$('f').onsubmit=async e=>{e.preventDefault();say('Saving...');
 const row={kind:$('kind').value,title:$('title').value,description:$('desc').value,price:$('price').value},file=$('img').files[0];
 if(file){const path=crypto.randomUUID()+'.'+file.type.split('/')[1],up=await db.storage.from('images').upload(path,file);if(up.error)return say(up.error.message);row.image_url=db.storage.from('images').getPublicUrl(path).data.publicUrl}
 const{error}=await(edit?db.from('items').update(row).eq('id',edit):db.from('items').insert(row));
 if(error)return say(error.message);say('Saved.');$('f').reset();show()};
show();

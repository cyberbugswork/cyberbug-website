const $=i=>document.getElementById(i),C=window.CFG||{},db=C.url&&window.supabase?supabase.createClient(C.url,C.key):null,cart=new Set;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const io=new IntersectionObserver(a=>a.forEach(x=>x.isIntersecting&&x.target.classList.add('on')));
function card(x,service){
 const d=el('div',{className:'card rv'});
 if(x.image_url)d.append(el('img',{src:x.image_url,alt:x.title,loading:'lazy'}));
 d.append(el('h3',{textContent:x.title}),el('p',{textContent:x.description||''}));
 if(service){const b=el('button',{className:'btn',textContent:'Add to request'});
  b.onclick=()=>{cart.has(x.title)?cart.delete(x.title):cart.add(x.title);b.textContent=cart.has(x.title)?'Added (remove)':'Add to request';$('list').textContent=[...cart].join(', ')||'No services added yet.'};
  d.append(el('p',{textContent:x.price||'Price on request'}),b)}
 d.onpointermove=e=>{if(e.pointerType!='mouse')return;const r=d.getBoundingClientRect();d.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*14}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*14}deg)`};
 d.onpointerleave=()=>d.style.transform='';io.observe(d);return d}
async function load(){
 let items=['Full-stack web development','UI/UX design (Figma)','Responsive websites and web apps','Canva and graphic design','CV and document design','PowerPoint presentations','Typing services','IT support and troubleshooting','Website maintenance and bug fixing','AI image generation','AI video generation'].map(title=>({kind:'service',title}));
 items.push({kind:'project',title:'Your project goes here',description:'Add real work and images from the admin page.'});
 if(db){const{data,error}=await db.from('items').select().order('created_at');if(!error)items=data}
 for(const x of items)$(x.kind=='service'?'s':'p').append(card(x,x.kind=='service'));
 if(!$('p').children.length)$('p').textContent='New work is coming soon.'}
load();
$('f').onsubmit=async e=>{e.preventDefault();
 const o={name:$('n').value,contact:$('t').value,services:[...cart].join(', '),message:$('m').value};
 const wa='https://wa.me/94704372438?text='+encodeURIComponent(`Hello Cyber Bugs, I am ${o.name} (${o.contact}). Services: ${o.services}. ${o.message}`);
 const ok=db&&!(await db.from('orders').insert(o)).error;
 $('msg').replaceChildren(ok?'Request saved. You can also ':'To send your request, ',el('a',{href:wa,target:'_blank',className:'btn',textContent:'send it on WhatsApp'}))};
if(window.THREE)try{
 const cv=$('c'),r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),sc=new THREE.Scene,cam=new THREE.PerspectiveCamera(50,1,.1,100),g=new THREE.Group;cam.position.z=9;sc.add(g);
 const geo=new THREE.IcosahedronGeometry(2.6,1);
 g.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo),new THREE.LineBasicMaterial({color:0x12a5ff})),new THREE.Points(geo,new THREE.PointsMaterial({color:0xff3b4e,size:.18})));
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3.5,.02,8,90),new THREE.MeshBasicMaterial({color:0x38f2d0}));ring.rotation.x=1.2;g.add(ring);
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let mx=0;onpointermove=e=>mx=e.clientX/innerWidth-.5;
 (function draw(){const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();g.position.x=w>700?2.8:0;if(!still){g.rotation.y+=.004;g.rotation.x+=(mx-g.rotation.x)*.02}r.render(sc,cam);if(!still)requestAnimationFrame(draw)})()}catch(e){}

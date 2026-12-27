const $=id=>document.getElementById(id);
const CFG=window.CFG||{};
const db=CFG.url&&CFG.key&&window.supabase?window.supabase.createClient(CFG.url,CFG.key):null;
const selectedServices=new Set();
const whatsappNumber="94704372438";

function syncSelectedServices(){
  document.querySelectorAll(".service-add").forEach(button=>{
    const chosen=selectedServices.has(button.dataset.service);
    button.classList.toggle("selected",chosen);
    button.innerHTML=chosen?'Added to enquiry <span>✓</span>':'Add to enquiry <span>↗</span>';
  });
  const select=$("serviceSelect");
  if(select&&selectedServices.size===1){
    const service=[...selectedServices][0];
    const option=[...select.options].find(o=>o.text===service);
    if(option)select.value=service;
  }else if(select&&selectedServices.size>1){select.value="Something else";}
}

document.querySelectorAll(".service-add").forEach(button=>{
  button.addEventListener("click",()=>{
    const service=button.dataset.service;
    selectedServices.has(service)?selectedServices.delete(service):selectedServices.add(service);
    syncSelectedServices();
    $("contact").scrollIntoView({behavior:"smooth",block:"start"});
  });
});

document.querySelectorAll(".filter").forEach(button=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll(".filter").forEach(item=>item.classList.toggle("active",item===button));
    const filter=button.dataset.filter;
    document.querySelectorAll(".service-card").forEach(card=>{
      card.hidden=filter!=="all"&&card.dataset.category!==filter;
    });
  });
});

const menuToggle=$("menuToggle"),mainNav=$("mainNav");
menuToggle.addEventListener("click",()=>{
  const open=mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");
});
mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
  mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");
}));
$("year").textContent=new Date().getFullYear();

$("contactForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const name=$("name").value.trim(),contact=$("contactInfo").value.trim();
  const service=$("serviceSelect").value||[...selectedServices].join(", ")||"Not specified";
  const message=$("message").value.trim();
  if(!name||!contact||!message)return;
  const text="Hello Cyber Bugs!%0A%0AName: "+encodeURIComponent(name)+
    "%0AContact: "+encodeURIComponent(contact)+
    "%0AService: "+encodeURIComponent(service)+
    "%0AProject details: "+encodeURIComponent(message);
  const url="https://wa.me/"+whatsappNumber+"?text="+text;
  const status=$("formStatus");
  status.textContent="Opening WhatsApp with your enquiry…";
  // Open synchronously from the form submit gesture so popup blockers do not interfere.
  const whatsappWindow=window.open(url,"_blank","noopener,noreferrer");
  if(db){
    try{
      const result=await db.from("orders").insert({name,contact,services:service,message});
      if(result.error)console.warn("Enquiry backup was not saved:",result.error.message);
    }catch(error){console.warn("Enquiry backup unavailable.",error);}
  }
  status.textContent=whatsappWindow?"WhatsApp opened with your enquiry. Please press Send to deliver your message.":"Please allow pop-ups to open WhatsApp, or use the WhatsApp contact link on this page.";
});

// Optional Supabase-managed service additions and portfolio projects.
async function loadStudioItems(){
  if(!db)return;
  try{
    const {data,error}=await db.from("items").select("*").order("created_at");
    if(error||!Array.isArray(data))return;
    const known=new Set([...document.querySelectorAll(".service-card h3")].map(el=>el.textContent.trim().toLowerCase()));
    data.filter(item=>item.kind==="service"&&item.title&&!known.has(item.title.trim().toLowerCase())).forEach(item=>{
      const card=document.createElement("article");card.className="service-card";card.dataset.category="tech";
      const top=document.createElement("div");top.className="service-top";
      const icon=document.createElement("span");icon.className="service-icon";icon.textContent="✳";
      const number=document.createElement("span");number.className="service-number";number.textContent="EXTRA / SERVICE";
      top.append(icon,number);
      const title=document.createElement("h3");title.textContent=item.title;
      const desc=document.createElement("p");desc.textContent=item.description||"Ask us about this service.";
      const add=document.createElement("button");add.className="service-add";add.dataset.service=item.title;add.innerHTML='Add to enquiry <span>↗</span>';
      add.addEventListener("click",()=>{selectedServices.has(item.title)?selectedServices.delete(item.title):selectedServices.add(item.title);syncSelectedServices();$("contact").scrollIntoView({behavior:"smooth"});});
      card.append(top,title,desc,add);$("serviceGrid").append(card);
    });
  }catch(error){console.warn("Optional studio content unavailable.",error);}
}
loadStudioItems();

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
  if($("website")&&$("website").value.trim())return;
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
      const result=await db.from("orders").insert({name,contact,services:service,message,website:""});
      if(result.error)console.warn("Enquiry backup was not saved:",result.error.message);
    }catch(error){console.warn("Enquiry backup unavailable.",error);}
  }
  status.textContent=whatsappWindow?"WhatsApp opened with your enquiry. Please press Send to deliver your message.":"Please allow pop-ups to open WhatsApp, or use the WhatsApp button on this page.";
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
    const portfolio=$("portfolioGrid");
    const projectItems=data.filter(item=>item.kind==="project");
    projectItems.forEach((item,index)=>{
      const card=document.createElement("article");card.className="portfolio-card";
      if(item.image_url){const image=document.createElement("img");image.src=item.image_url;image.alt=item.title;image.loading="lazy";card.append(image);}
      const overlay=document.createElement("div");overlay.className="portfolio-overlay";
      const label=document.createElement("span");label.textContent="CYBER BUGS PROJECT";
      const title=document.createElement("h3");title.textContent=item.title;
      const description=document.createElement("p");description.textContent=item.description||"A project from the Cyber Bugs studio.";
      overlay.append(label,title,description);card.append(overlay);
      const number=document.createElement("b");number.className="portfolio-index";number.textContent=String(index+7).padStart(2,"0");card.append(number);
      portfolio.append(card);
    });
  }catch(error){console.warn("Optional studio content unavailable.",error);}
}
loadStudioItems();

/* Guided studio helper with transparent, curated responses. */
const assistantPanel=$("assistantPanel"),assistantLaunch=$("assistantLaunch"),assistantMessages=$("assistantMessages");
function assistantReply(question){const q=question.toLowerCase();if(/service|offer|what can/.test(q))return "We help with websites, responsive apps, Figma UI/UX, graphic design, CVs, documents, presentations, typing, IT support, website maintenance, AI images and AI video. Browse Services to add items to your enquiry.";if(/quote|price|cost|budget/.test(q))return "Every project is different. Share your requirements and preferred timeline through the enquiry form or WhatsApp and our team can discuss a suitable quote.";if(/time|long|duration|deadline/.test(q))return "Timelines depend on scope and complexity. Tell us your target date and requirements so we can discuss a realistic schedule before work begins.";if(/contact|whatsapp|email|reach/.test(q))return "Use the WhatsApp button on this page or email cyberbugs.work@gmail.com. We would be happy to hear about your project.";if(/image|video|ai/.test(q))return "Our AI creative services include AI-assisted image generation and video concepts. Tell us the style, subject, format and where you plan to use the content.";if(/hello|hi|hey/.test(q))return "Hello! 👋 Tell me what you are planning, or choose a quick question. I can point you to the right service and enquiry channel.";return "Thanks for sharing that. Send your requirements through the WhatsApp button or email cyberbugs.work@gmail.com for a project-specific answer.";}
function addAssistantMessage(text,user){const bubble=document.createElement("div");bubble.className="assistant-bubble"+(user?" user":"");bubble.textContent=text;assistantMessages.append(bubble);assistantMessages.scrollTop=assistantMessages.scrollHeight;}
async function askAssistant(question){if(!question.trim())return;addAssistantMessage(question,true);const pending=document.createElement("div");pending.className="assistant-bubble";pending.textContent="One moment…";assistantMessages.append(pending);assistantMessages.scrollTop=assistantMessages.scrollHeight;try{const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:question})});if(!response.ok)throw new Error("AI endpoint unavailable");const data=await response.json();pending.textContent=data.reply||assistantReply(question);}catch(error){pending.textContent=assistantReply(question);}assistantMessages.scrollTop=assistantMessages.scrollHeight;}
assistantLaunch.addEventListener("click",()=>{assistantPanel.hidden=!assistantPanel.hidden;assistantLaunch.setAttribute("aria-expanded",String(!assistantPanel.hidden));});
$("assistantClose").addEventListener("click",()=>{assistantPanel.hidden=true;assistantLaunch.setAttribute("aria-expanded","false");});
$("assistantQuick").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>askAssistant(button.dataset.question)));
$("assistantForm").addEventListener("submit",event=>{event.preventDefault();const field=$("assistantText");askAssistant(field.value);field.value="";});

/* Motion, accessibility and conversion polish */
document.querySelectorAll(".service-card,.portfolio-card,.review-card,.steps article,.contact-form-wrap").forEach(node=>node.classList.add("reveal-on-scroll"));
if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});
 document.querySelectorAll(".reveal-on-scroll").forEach(node=>revealObserver.observe(node));
}else document.querySelectorAll(".reveal-on-scroll").forEach(node=>node.classList.add("is-visible"));

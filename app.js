(() => {
  const cfg = window.PARTNERFLOW_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const demoRecords = [
    {enquiry_id:"PF-1042",full_name:"Maya Chen",business_email:"maya@northstarlabs.example",company_name:"Northstar Labs",country:"United States",enquiry_type:"Technology",estimated_budget:"$15,000–$25,000",ai_priority:"High",ai_category:"Technology partnership",review_status:"Pending",created_at:"2026-12-13",partnership_details:"Looking to integrate an AI-powered analytics layer into our partner platform."},
    {enquiry_id:"PF-1041",full_name:"Oliver Grant",business_email:"oliver@cedarandco.example",company_name:"Cedar & Co.",country:"United Kingdom",enquiry_type:"Distribution",estimated_budget:"$5,000–$10,000",ai_priority:"Medium",ai_category:"Distribution",review_status:"Pending",created_at:"2026-12-12",partnership_details:"Exploring regional distribution opportunities for our new product line."},
    {enquiry_id:"PF-1040",full_name:"Aisha Rahman",business_email:"aisha@brightpath.example",company_name:"BrightPath Retail",country:"United Arab Emirates",enquiry_type:"Strategic partnership",estimated_budget:"$25,000+",ai_priority:"High",ai_category:"Strategic partnership",review_status:"Approved",created_at:"2026-12-11",partnership_details:"Interested in a joint go-to-market pilot across two retail markets."},
    {enquiry_id:"PF-1039",full_name:"Lucas Meyer",business_email:"lucas@fieldwork.example",company_name:"Fieldwork Studio",country:"Germany",enquiry_type:"Reseller",estimated_budget:"$2,500–$5,000",ai_priority:"Low",ai_category:"Reseller",review_status:"More information",created_at:"2026-12-10",partnership_details:"Would like reseller terms and onboarding documentation."},
    {enquiry_id:"PF-1038",full_name:"Sofia Patel",business_email:"sofia@orbithealth.example",company_name:"Orbit Health",country:"Canada",enquiry_type:"Technology",estimated_budget:"$10,000–$15,000",ai_priority:"Medium",ai_category:"Technology partnership",review_status:"Pending",created_at:"2026-12-09",partnership_details:"Seeking a secure data integration partner for a pilot."},
    {enquiry_id:"PF-1037",full_name:"Ethan Brooks",business_email:"ethan@monopeak.example",company_name:"MonoPeak",country:"Australia",enquiry_type:"Other",estimated_budget:"Not specified",ai_priority:"Low",ai_category:"General enquiry",review_status:"Rejected",created_at:"2026-12-08",partnership_details:"General vendor introduction; outside current partnership focus."}
  ];
  let records = [...demoRecords];
  let liveMode = false;
  let supabase = null;
  let toastTimer;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const val = (o, ...keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k]; return ""; };
  const initials = (name) => String(name || "NA").split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();
  const dateLabel = (d) => { if (!d) return "—"; const dt = new Date(d); return Number.isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
  const normStatus = (s) => { const t=String(s||"Pending").toLowerCase(); if(t.includes("approv"))return "Approved"; if(t.includes("reject"))return "Rejected"; if(t.includes("more")||t.includes("information"))return "More information"; return "Pending"; };
  const priorityClass = (p) => String(p||"Low").toLowerCase();
  const statusClass = (s) => normStatus(s).toLowerCase().replace(/\s+/g,"-");
  function normalize(r) {
    return {
      ...r,
      enquiry_id:val(r,"enquiry_id","Enquiry ID","id"),
      full_name:val(r,"full_name","Full Name","name") || "Unnamed contact",
      business_email:val(r,"business_email","Business Email","email"),
      company_name:val(r,"company_name","Company Name") || "Company not provided",
      country:val(r,"country","Country"),
      enquiry_type:val(r,"enquiry_type","Enquiry Type") || "General",
      estimated_budget:val(r,"estimated_budget","Estimated Budget"),
      ai_priority:val(r,"ai_priority","AI Priority","priority") || "Low",
      ai_category:val(r,"ai_category","AI Category","category") || "Enquiry",
      review_status:normStatus(val(r,"review_status","Review Status","status")),
      created_at:val(r,"created_at","submission_date","Submission Date","createdAt"),
      partnership_details:val(r,"partnership_details","Partnership Details","details"),
      suggested_reply:val(r,"suggested_reply","Suggested Reply","reply")
    };
  }
  function showToast(msg) { const t=$("toast"); t.textContent=msg; t.classList.remove("hidden"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.add("hidden"),4200); }
  function setMode(live) {
    liveMode=live;
    $("modePill").classList.toggle("live",live);
    $("modePill").innerHTML=live?'<i></i> LIVE DATA':'<i></i> DEMO DATA';
    $("modeToggle").textContent=live?"View sample data":"View live data";
    $("demoNotice").classList.toggle("hidden",live);
    $("connectionDot").classList.toggle("live",live);
    $("connectionLabel").textContent=live?"Supabase mode":"Demo workspace";
    $("connectionHint").textContent=live?"Live records":"Sample data only";
    render();
  }
  async function loadLive() {
    const key=cfg.supabaseAnonKey;
    if (!window.supabase || !cfg.supabaseUrl || !key || key.includes("PASTE_")) {
      throw new Error("Add your Supabase anon/publishable key in config.js first.");
    }
    supabase=window.supabase.createClient(cfg.supabaseUrl,key);
    const {data,error}=await supabase.from(cfg.tableName||"Partner").select("*").limit(100);
    if(error) throw error;
    records=(data||[]).map(normalize);
    setMode(true);
    showToast("Loaded "+records.length+" live record(s) from Supabase.");
  }
  function counts() {
    const pending=records.filter(r=>r.review_status==="Pending").length;
    const high=records.filter(r=>String(r.ai_priority).toLowerCase()==="high").length;
    const approved=records.filter(r=>r.review_status==="Approved").length;
    $("totalStat").textContent=String(records.length).padStart(2,"0");
    $("reviewStat").textContent=String(pending).padStart(2,"0");
    $("priorityStat").textContent=String(high).padStart(2,"0");
    $("approvedStat").textContent=String(approved).padStart(2,"0");
    $("navCount").textContent=pending;
  }
  function partnerCell(r) { return '<div class="partner-cell"><span class="partner-avatar">'+esc(initials(r.full_name))+'</span><div><div class="partner-name">'+esc(r.full_name)+'</div><div class="partner-company">'+esc(r.company_name)+'</div></div></div>'; }
  function row(r,wide=false) {
    return '<tr><td>'+partnerCell(r)+'</td>'+(wide?'<td>'+esc(r.enquiry_type)+'</td>':'<td>'+esc(r.enquiry_type)+'</td>')+'<td><span class="priority '+priorityClass(r.ai_priority)+'">'+esc(r.ai_priority)+'</span></td><td><span class="status '+statusClass(r.review_status)+'">'+esc(r.review_status)+'</span></td><td>'+esc(dateLabel(r.created_at))+'</td>'+(wide?'<td><button class="text-btn" data-detail="'+esc(r.enquiry_id)+'">Details →</button></td>':'')+'</tr>';
  }
  function render() {
    counts();
    const recent=[...records].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,5);
    $("recentRows").innerHTML=recent.length?recent.map(r=>row(r)).join(""):'<tr><td colspan="5">No enquiries yet.</td></tr>';
    const q=($("searchInput")?.value||"").toLowerCase();
    const sf=$("statusFilter")?.value||"all";
    const pf=$("priorityFilter")?.value||"all";
    const filtered=records.filter(r=>(sf==="all"||r.review_status===sf)&&(pf==="all"||String(r.ai_priority).toLowerCase()===pf.toLowerCase())&&[r.full_name,r.company_name,r.business_email,r.enquiry_id].join(" ").toLowerCase().includes(q));
    $("allRows").innerHTML=filtered.map(r=>row(r,true)).join("");
    $("emptyState").classList.toggle("hidden",filtered.length>0);
    const pending=records.filter(r=>r.review_status==="Pending");
    $("reviewList").innerHTML=pending.length?pending.map(r=>'<article class="review-card"><div><h3>'+esc(r.company_name)+' <span class="priority '+priorityClass(r.ai_priority)+'">'+esc(r.ai_priority)+'</span></h3><p>'+esc(r.full_name)+' · '+esc(r.enquiry_type)+' · '+esc(r.country)+'<br>'+esc(r.partnership_details||"No partnership details provided.")+'</p><div class="review-meta"><span class="status pending">Pending review</span><span class="partner-company">'+esc(dateLabel(r.created_at))+'</span></div></div><div class="review-actions"><button class="approve" data-review="Approved" data-id="'+esc(r.enquiry_id)+'">Approve</button><button class="reject" data-review="Rejected" data-id="'+esc(r.enquiry_id)+'">Reject</button></div></article>').join(""):'<div class="panel empty-state">Your review queue is clear.</div>';
    const top=[...records].sort((a,b)=>(b.ai_priority==="High")-(a.ai_priority==="High"))[0];
    $("topOpportunity").textContent=top?top.company_name:"No enquiries yet";
    $("topOpportunityText").textContent=top?top.enquiry_type+" · "+top.ai_priority+" priority":"Submit an enquiry to see insights.";
    const typeCounts={}; records.forEach(r=>typeCounts[r.enquiry_type]=(typeCounts[r.enquiry_type]||0)+1);
    $("commonType").textContent=Object.entries(typeCounts).sort((a,b)=>b[1]-a[1])[0]?.[0]||"—";
    $("actionList").innerHTML=pending.slice(0,3).map(r=>'<div class="action-item"><span class="action-check">↗</span><div class="action-copy"><strong>Review '+esc(r.company_name)+'</strong><small>'+esc(r.ai_priority)+' priority · '+esc(r.enquiry_type)+'</small></div><button data-open-review="1">Review →</button></div>').join("")||'<div class="action-item"><span class="action-check">✓</span><div class="action-copy"><strong>Nothing waiting for review</strong><small>New enquiries will appear here.</small></div></div>';
  }
  function switchView(view) {
    ["overview","enquiries","reviews"].forEach(v=>$(v+"View").classList.toggle("hidden",v!==view));
    document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
    $("crumb").textContent=view==="overview"?"Overview":view==="enquiries"?"Enquiries":"Review queue";
  }
  function openModal() { $("enquiryModal").classList.remove("hidden"); $("formError").classList.add("hidden"); }
  function closeModal() { $("enquiryModal").classList.add("hidden"); }
  async function submitEnquiry(e) {
    e.preventDefault();
    const form=e.currentTarget;
    const fd=new FormData(form);
    const payload={
      enquiry_id:"PF-"+Date.now().toString().slice(-7),
      full_name:fd.get("full_name").trim(),
      business_email:fd.get("business_email").trim(),
      company_name:fd.get("company_name").trim(),
      country:fd.get("country").trim(),
      enquiry_type:fd.get("enquiry_type"),
      estimated_budget:fd.get("estimated_budget").trim(),
      phone:fd.get("phone").trim(),
      company_website:fd.get("company_website").trim(),
      partnership_details:fd.get("partnership_details").trim(),
      consent:true,
      source:"PartnerFlow dashboard"
    };
    const err=$("formError"),btn=$("submitEnquiry");
    if(!liveMode){ showToast("Sample mode: switch to live data before submitting a real enquiry."); err.textContent="Switch to live data to submit this enquiry to your connected workflow."; err.classList.remove("hidden"); return; }
    if(!cfg.n8nWebhookUrl){err.textContent="Add your n8n webhook URL in config.js.";err.classList.remove("hidden");return;}
    btn.disabled=true;btn.textContent="Sending…";err.classList.add("hidden");
    try {
      const res=await fetch(cfg.n8nWebhookUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      if(!res.ok) throw new Error("Webhook returned HTTP "+res.status);
      closeModal();form.reset();showToast("Enquiry sent to n8n. Refreshing Supabase records…");
      setTimeout(async()=>{try{await loadLive();}catch(e){showToast("Webhook accepted. Supabase refresh failed: "+e.message);}},1800);
    } catch(error) {
      err.textContent="Could not send enquiry: "+error.message+". Check the Cloudflare tunnel and n8n CORS settings.";err.classList.remove("hidden");
    } finally {btn.disabled=false;btn.innerHTML='Submit enquiry <span>→</span>';}
  }
  async function updateReview(id,status) {
    if(!liveMode){records=records.map(r=>String(r.enquiry_id)===String(id)?{...r,review_status:status}:r);render();showToast("Demo record updated. No database was changed.");return;}
    if(!supabase){showToast("Load live data first.");return;}
    const row=records.find(r=>String(r.enquiry_id)===String(id));
    const key=row&&row.id!==undefined?"id":"enquiry_id";
    const match=row&&row.id!==undefined?row.id:id;
    const {error}=await supabase.from(cfg.tableName||"Partner").update({"review_status":status}).eq(key,match);
    if(error){showToast("Could not update review: "+error.message);return;}
    records=records.map(r=>String(r.enquiry_id)===String(id)?{...r,review_status:status}:r);render();showToast("Review status updated in Supabase.");
  }
  document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.go)));
  $("modeToggle").addEventListener("click",async()=>{if(liveMode){records=[...demoRecords];setMode(false);}else{try{await loadLive();}catch(e){showToast(e.message);}}});
  $("newEnquiryBtn").addEventListener("click",openModal);$("newEnquiryBtn2").addEventListener("click",openModal);
  $("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);
  $("enquiryModal").addEventListener("click",e=>{if(e.target===$("enquiryModal"))closeModal();});
  $("enquiryForm").addEventListener("submit",submitEnquiry);
  $("searchInput").addEventListener("input",render);$("statusFilter").addEventListener("change",render);$("priorityFilter").addEventListener("change",render);
  document.addEventListener("click",e=>{const b=e.target.closest("[data-review]");if(b)updateReview(b.dataset.id,b.dataset.review);const go=e.target.closest("[data-open-review]");if(go)switchView("reviews");});
  render();
})();
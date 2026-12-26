/* Passwordless app entry with optional student passwords and a protected admin area.
   Local-only protection: data and password hashes remain in this browser. */
(()=> {
"use strict";
const $=id=>document.getElementById(id);
const USERS="tutorLocalAuthV1",PROFILES="tutorProfilesV1",ADMIN_UNLOCK="tutorAdminUnlockedV1",ACTIVE_SESSION="tutorActiveProfileSessionV1";
const enc=new TextEncoder();
const hex=b=>Array.from(b).map(x=>x.toString(16).padStart(2,"0")).join("");
async function hash(p,s){const k=await crypto.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveBits"]);const v=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(s),iterations:150000,hash:"SHA-256"},k,256);return hex(new Uint8Array(v));}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||"null")||d}catch{return d}};
let profileStore=read(PROFILES,{activeId:"admin",users:[]});
if(!Array.isArray(profileStore.users))profileStore.users=[];
if(!profileStore.users.some(u=>u.id==="admin"))profileStore.users.unshift({id:"admin",name:"Admin",role:"admin",progress:{xp:0,done:0}});
let authUsers=read(USERS,[]);
if(!Array.isArray(authUsers))authUsers=[];
if(!authUsers.some(u=>u.id==="admin"))authUsers.unshift({id:"admin",name:"Admin",role:"admin",username:"admin",salt:null,hash:null});
function saveProfiles(){localStorage.setItem(PROFILES,JSON.stringify(profileStore));}
function saveAuth(){localStorage.setItem(USERS,JSON.stringify(authUsers));}
let active=profileStore.users.find(u=>u.id===sessionStorage.getItem(ACTIVE_SESSION))||profileStore.users.find(u=>u.id==="admin")||profileStore.users[0];
if(!active)active=profileStore.users[0];
function activate(id){const u=profileStore.users.find(x=>x.id===id);if(!u)return;profileStore.activeId=id;sessionStorage.setItem(ACTIVE_SESSION,id);saveProfiles();if(id!=="admin")sessionStorage.removeItem(ADMIN_UNLOCK);location.reload();}
async function verifyAndActivate(u){const rec=authUsers.find(x=>x.id===u.id);if(rec?.hash){const vals=await appDialog("Student Login / విద్యార్థి లాగిన్",[{label:"Enter your student password",minLength:1}],"ఖాతా: "+u.name);if(!vals)return false;if(await hash(vals[0],rec.salt)!==rec.hash){alert("పాస్‌వర్డ్ తప్పు. మళ్లీ ప్రయత్నించండి.");return false;}}activate(u.id);return true;}
function appendLoginChooser(parent){const wrap=document.createElement("div");wrap.className="account-choice-list";wrap.hidden=true;const toggle=document.createElement("button");toggle.type="button";toggle.className="secondary";toggle.style.cssText="display:block;width:100%;margin:10px 0";toggle.textContent="Existing Student Login / ఇప్పటికే ఖాతా ఉందా?";toggle.onclick=()=>{wrap.hidden=!wrap.hidden;};parent.append(toggle);profileStore.users.filter(u=>u.id!=="admin"&&u.role!=="admin").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="secondary";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left";b.textContent="Login: "+u.name;b.onclick=()=>verifyAndActivate(u);wrap.append(b);});if(!wrap.children.length){const p=document.createElement("p");p.textContent="ఇంకా స్టూడెంట్ ఖాతాలు లేవు.";wrap.append(p);}parent.append(wrap);}
function note(node,msg){if(node)node.textContent=msg;}function appDialog(title,fields,message=""){return new Promise(resolve=>{const old=$("tutorInAppDialog");old?.remove();const shade=document.createElement("div");shade.id="tutorInAppDialog";shade.style.cssText="position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:18px;background:#142b35a8";const card=document.createElement("form");card.style.cssText="width:min(100%,390px);padding:22px;border-radius:20px;background:#fff;box-shadow:0 20px 60px #0004;color:#253342";const h=document.createElement("h2");h.textContent=title;h.style.margin="0 0 10px";card.append(h);if(message){const p=document.createElement("p");p.textContent=message;card.append(p);}const inputs=[];fields.forEach(f=>{const label=document.createElement("label");label.textContent=f.label;label.style.cssText="display:block;margin:12px 0;font-weight:650;font-size:14px";const input=document.createElement("input");input.type=f.type||"password";input.autocomplete="new-password";input.required=true;input.minLength=f.minLength||1;input.placeholder=f.placeholder||"";input.style.cssText="display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:13px;border:1px solid #cbd9dc;border-radius:11px;font:inherit";label.append(input);card.append(label);inputs.push(input);});const error=document.createElement("p");error.style.cssText="color:#b42335;min-height:20px";card.append(error);const actions=document.createElement("div");actions.style.cssText="display:flex;gap:10px;justify-content:flex-end";const cancel=document.createElement("button");cancel.type="button";cancel.className="secondary";cancel.textContent="Cancel / రద్దు";const submit=document.createElement("button");submit.type="submit";submit.className="primary";submit.textContent="Continue / కొనసాగించు";actions.append(cancel,submit);card.append(actions);shade.append(card);document.body.append(shade);inputs[0]?.focus();const finish=v=>{shade.remove();resolve(v);};cancel.onclick=()=>finish(null);shade.onclick=e=>{if(e.target===shade)finish(null);};card.onsubmit=e=>{e.preventDefault();const vals=inputs.map(x=>x.value);if(vals.some(x=>!x)){error.textContent="Please fill in all fields.";return;}finish(vals);};});}

function makeSection(id,title){const el=document.createElement("section");el.id=id;el.className="auth-admin-tools";const h=document.createElement("h3");h.textContent=title;el.append(h);return el;}
function addAccountUI(){
 const drawer=$("profileDrawer");if(!drawer)return;
 if(active.id==="admin"||active.role==="admin"){
  const add=makeSection("addUserSection","➕ Create Student Account / స్టూడెంట్ ఖాతా క్రియేట్ చేయండి");
  const nameLabel=document.createElement("label");nameLabel.className="auth-label";nameLabel.textContent="Student name / విద్యార్థి పేరు";
  const name=document.createElement("input");name.id="addUserName";name.maxLength=40;name.autocomplete="off";nameLabel.append(name);
  const passLabel=document.createElement("label");passLabel.className="auth-label";passLabel.textContent="Student password (optional) / పాస్‌వర్డ్ (ఐచ్ఛికం)";
  const pass=document.createElement("input");pass.id="addUserPassword";pass.type="password";pass.minLength=6;pass.autocomplete="new-password";pass.placeholder="Leave blank for no password";passLabel.append(pass);
  const create=document.createElement("button");create.type="button";create.className="primary";create.textContent="Create Student Account / ఖాతా సృష్టించండి";
  const status=document.createElement("p");status.setAttribute("role","status");
  create.onclick=async()=>{create.disabled=true;try{const n=name.value.trim(),p=pass.value;if(!n){note(status,"విద్యార్థి పేరు నమోదు చేయండి.");create.disabled=false;return;}if(p&&p.length<6){note(status,"పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి.");create.disabled=false;return;}if(profileStore.users.some(x=>x.name.toLowerCase()===n.toLowerCase())){note(status,"ఈ పేరు ఇప్పటికే ఉంది.");create.disabled=false;return;}const id="stu_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);const salt=p?hex(crypto.getRandomValues(new Uint8Array(16))):null;const passwordHash=p?await hash(p,salt):null;profileStore.users.push({id,name:n,role:"student",progress:{xp:0,done:0},createdAt:Date.now()});authUsers.push({id,name:n,role:"student",salt,hash:passwordHash});profileStore.activeId=id;saveAuth();saveProfiles();sessionStorage.setItem(ACTIVE_SESSION,id);active=profileStore.users.find(x=>x.id===id);name.value="";pass.value="";note(status,"ఖాతా సృష్టించబడింది. ప్రొఫైల్ తెరుస్తున్నాం...");try{if(typeof window.activateTutorProfileLive==="function"&&window.activateTutorProfileLive(id)){const d=$("profileDrawer");if(d){d.replaceChildren();addAccountUI();}create.disabled=false;return;}}catch(liveError){console.warn("Live profile switch failed; using safe reload",liveError);}location.reload();}catch(err){console.error("Student account creation failed",err);note(status,"ఖాతా సృష్టించలేకపోయాం: "+(err?.message||"దయచేసి మళ్లీ ప్రయత్నించండి."));create.disabled=false;}};
  add.append(nameLabel,passLabel,create,status);drawer.append(add);
  appendLoginChooser(drawer);
 }else{
  const own=makeSection("myAccountSummary","My Account / నా అకౌంట్");const line=document.createElement("p");line.textContent="Signed in as: "+active.name+" · User";own.append(line);drawer.append(own);
  appendLoginChooser(drawer);
 }
 const adminTab=$("adminTabButton");if(adminTab){adminTab.classList.remove("hidden");adminTab.onclick=async()=>{
  if(sessionStorage.getItem(ADMIN_UNLOCK)!=="yes"){
   let rec=authUsers.find(x=>x.id==="admin");
   if(!rec||!rec.hash){
    const vals=await appDialog("Set Admin Password / Admin పాస్‌వర్డ్ సెట్ చేయండి",[{label:"New Admin password (min 6 characters)",minLength:6},{label:"Confirm Admin password",minLength:6}]);
    if(!vals)return;if(vals[0].length<6){alert("Password must be at least 6 characters.");return;}if(vals[0]!==vals[1]){alert("Passwords do not match.");return;}
    const salt=hex(crypto.getRandomValues(new Uint8Array(16)));rec={id:"admin",name:"Admin",role:"admin",salt,hash:await hash(vals[0],salt)};authUsers=authUsers.filter(x=>x.id!=="admin");authUsers.push(rec);saveAuth();
   }else{
    const vals=await appDialog("Admin Verification / అడ్మిన్ ధృవీకరణ",[{label:"Enter Admin password",minLength:1}],"Admin Panel access is restricted.");
    if(!vals)return;if(await hash(vals[0],rec.salt)!==rec.hash){alert("Incorrect Admin password.");return;}
   }
   sessionStorage.setItem(ADMIN_UNLOCK,"yes");
  }
  if(active.id!=="admin")activate("admin");
  const panel=$("adminPanel");if(panel){panel.classList.remove("hidden");adminTab.setAttribute("aria-expanded","true");}
  if(window.refreshAdminPanel)window.refreshAdminPanel();
 };}
 if(active.id==="admin"||active.role==="admin"){const adminLock=document.createElement("button");adminLock.type="button";adminLock.className="secondary";adminLock.textContent="🔒 Lock Admin";adminLock.style.cssText="width:100%;margin-top:8px";adminLock.onclick=()=>{sessionStorage.removeItem(ADMIN_UNLOCK);$("adminPanel")?.classList.add("hidden");alert("Admin Panel locked.");};drawer.append(adminLock);}
}

window.deleteTutorStudent=async id=>{if((active.id!=="admin"&&active.role!=="admin")||sessionStorage.getItem(ADMIN_UNLOCK)!=="yes")return;const u=profileStore.users.find(x=>x.id===id);if(!u||u.id==="admin"||u.role==="admin")return;const adminRec=authUsers.find(x=>x.id==="admin");if(!adminRec?.hash||!adminRec.salt){alert("Admin password నమోదు కాలేదు. ముందుగా Admin Panel‌లో పాస్‌వర్డ్ సెట్ చేయండి.");return;}const vals=await appDialog("Admin Password Required / అడ్మిన్ పాస్‌వర్డ్",[{label:"Enter Admin password",type:"password",minLength:1}],"మీరు "+u.name+" ఖాతాను తొలగించబోతున్నారు. నిర్ధారణ కోసం Admin password నమోదు చేయండి.");if(!vals)return;if(await hash(vals[0],adminRec.salt)!==adminRec.hash){alert("Admin password తప్పు. ఖాతా తొలగించలేదు.");return;}profileStore.users=profileStore.users.filter(x=>x.id!==id);authUsers=authUsers.filter(x=>x.id!==id);saveProfiles();saveAuth();if(typeof window.refreshAdminPanel==="function")window.refreshAdminPanel();const list=$("accountChooser");if(list){list.remove();addAccountUI();}};
function appConfirm(title,message){
 return new Promise(resolve=>{
  $("tutorInAppDialog")?.remove();
  const shade=document.createElement("div");shade.id="tutorInAppDialog";shade.className="tutor-modal-shade";
  const card=document.createElement("section");card.className="tutor-modal-card";
  const mark=document.createElement("div");mark.className="tutor-modal-icon";mark.textContent="⚠️";
  const h=document.createElement("h2");h.textContent=title;
  const p=document.createElement("p");p.textContent=message;
  const actions=document.createElement("div");actions.className="tutor-modal-actions";
  const cancel=document.createElement("button");cancel.type="button";cancel.className="secondary";cancel.textContent="వద్దు";
  const yes=document.createElement("button");yes.type="button";yes.className="danger";yes.textContent="అవును, తొలగించు";
  actions.append(cancel,yes);card.append(mark,h,p,actions);shade.append(card);document.body.append(shade);
  const finish=v=>{shade.remove();resolve(v);};cancel.onclick=()=>finish(false);yes.onclick=()=>finish(true);shade.onclick=e=>{if(e.target===shade)finish(false);};
 });
}
function addStudentSelfTools(){
 if(active.role!=="student")return;
 const drawer=$("profileDrawer");if(!drawer)return;
 const sec=makeSection("myAccountTools","My Account / నా అకౌంట్");
 const info=document.createElement("p");info.textContent="మీ ఖాతాను తొలగిస్తే మీ పేరు మరియు మొత్తం ప్రోగ్రెస్ ఈ పరికరం నుంచి శాశ్వతంగా తొలగిపోతాయి.";
 const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="ఖాతాను తొలగించు / Delete my account";del.style.cssText="width:100%;min-height:48px;margin-top:8px";
 const status=document.createElement("p");status.className="profile-message";status.setAttribute("role","status");
 del.onclick=async()=>{del.disabled=true;try{
  const rec=authUsers.find(x=>x.id===active.id);
  if(rec?.hash){
   const vals=await appDialog("🔐 పాస్‌వర్డ్ ధృవీకరణ",[{label:"మీ ఖాతా పాస్‌వర్డ్ నమోదు చేయండి",type:"password",minLength:1,placeholder:"పాస్‌వర్డ్"}],"భద్రత కోసం మీ పాస్‌వర్డ్‌ను మళ్లీ నమోదు చేయండి.");
   if(!vals)return;
   if(await hash(vals[0],rec.salt)!==rec.hash){note(status,"పాస్‌వర్డ్ తప్పు. ఖాతా తొలగించలేదు.");return;}
  }
  const ok=await appConfirm("ఖాతాను శాశ్వతంగా తొలగించాలా?","మీ ఖాతా, పాస్‌వర్డ్ రికార్డు మరియు నేర్చుకున్న ప్రోగ్రెస్ తొలగిపోతాయి. ఈ చర్యను వెనక్కి తీసుకోలేరు.");
  if(!ok)return;
  profileStore.users=profileStore.users.filter(x=>x.id!==active.id);authUsers=authUsers.filter(x=>x.id!==active.id);saveProfiles();saveAuth();
  profileStore.activeId="admin";sessionStorage.setItem(ACTIVE_SESSION,"admin");saveProfiles();location.reload();
 }catch(err){console.error("Student self-delete failed",err);note(status,"తొలగించలేకపోయాం. మళ్లీ ప్రయత్నించండి.");}finally{del.disabled=false;}};
 sec.append(info,del,status);drawer.append(sec);
}
document.body.classList.remove("auth-required");
$("authGate")?.remove();
$("adminSecurityPanel")?.classList.add("hidden");
$("adminPanel")?.classList.add("hidden");
$("profileCreateRow")?.classList.add("hidden");
const legacySelect=$("profileSelect");if(legacySelect){legacySelect.disabled=true;legacySelect.closest(".profile-row")?.classList.add("hidden");}
const tools=document.querySelector(".profile-tools");if(tools){tools.replaceChildren();const label=document.createElement("span");label.textContent=active.name+(active.role==="admin"?" · Admin":"");tools.append(label);}
addAccountUI();addStudentSelfTools();
$("adminTabButton")?.classList.remove("hidden");
if((active.id==="admin"||active.role==="admin")&&typeof refreshAdminPanel==="function")refreshAdminPanel();
if((active.id==="admin"||active.role==="admin")&&sessionStorage.getItem(ADMIN_UNLOCK)==="yes"){$("adminPanel")?.classList.remove("hidden");$("adminTabButton")?.setAttribute("aria-expanded","true");}
})();
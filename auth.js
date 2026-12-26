/* Passwordless app entry with optional student passwords and a protected admin area.
   Local-only protection: data and password hashes remain in this browser. */
(()=> {
"use strict";
const $=id=>document.getElementById(id);
const USERS="tutorLocalAuthV1",PROFILES="tutorProfilesV1",ADMIN_UNLOCK="tutorAdminUnlockedV1";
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
let active=profileStore.users.find(u=>u.id===profileStore.activeId)||profileStore.users.find(u=>u.role==="student")||profileStore.users[0];
if(!active)active=profileStore.users[0];
function activate(id){const u=profileStore.users.find(x=>x.id===id);if(!u)return;profileStore.activeId=id;saveProfiles();if(id!=="admin")sessionStorage.removeItem(ADMIN_UNLOCK);location.reload();}
function note(node,msg){if(node)node.textContent=msg;}function appDialog(title,fields,message=""){return new Promise(resolve=>{const old=$("tutorInAppDialog");old?.remove();const shade=document.createElement("div");shade.id="tutorInAppDialog";shade.style.cssText="position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:18px;background:#142b35a8";const card=document.createElement("form");card.style.cssText="width:min(100%,390px);padding:22px;border-radius:20px;background:#fff;box-shadow:0 20px 60px #0004;color:#253342";const h=document.createElement("h2");h.textContent=title;h.style.margin="0 0 10px";card.append(h);if(message){const p=document.createElement("p");p.textContent=message;card.append(p);}const inputs=[];fields.forEach(f=>{const label=document.createElement("label");label.textContent=f.label;label.style.cssText="display:block;margin:12px 0;font-weight:650;font-size:14px";const input=document.createElement("input");input.type=f.type||"password";input.autocomplete="new-password";input.required=true;input.minLength=f.minLength||1;input.placeholder=f.placeholder||"";input.style.cssText="display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:13px;border:1px solid #cbd9dc;border-radius:11px;font:inherit";label.append(input);card.append(label);inputs.push(input);});const error=document.createElement("p");error.style.cssText="color:#b42335;min-height:20px";card.append(error);const actions=document.createElement("div");actions.style.cssText="display:flex;gap:10px;justify-content:flex-end";const cancel=document.createElement("button");cancel.type="button";cancel.className="secondary";cancel.textContent="Cancel / రద్దు";const submit=document.createElement("button");submit.type="submit";submit.className="primary";submit.textContent="Continue / కొనసాగించు";actions.append(cancel,submit);card.append(actions);shade.append(card);document.body.append(shade);inputs[0]?.focus();const finish=v=>{shade.remove();resolve(v);};cancel.onclick=()=>finish(null);shade.onclick=e=>{if(e.target===shade)finish(null);};card.onsubmit=e=>{e.preventDefault();const vals=inputs.map(x=>x.value);if(vals.some(x=>!x)){error.textContent="Please fill in all fields.";return;}finish(vals);};});}

function makeSection(id,title){const el=document.createElement("section");el.id=id;el.className="auth-admin-tools";const h=document.createElement("h3");h.textContent=title;el.append(h);return el;}
function addAccountUI(){
 const drawer=$("profileDrawer");if(!drawer)return;
 if(active.role==="admin"){
  const section=makeSection("accountChooser","👤 Student Accounts / విద్యార్థుల ఖాతాలు");
  const current=document.createElement("p");current.textContent="Signed in as: "+active.name+" · Admin";section.append(current);
  const list=document.createElement("div");list.className="account-choice-list";
  profileStore.users.filter(u=>u.role==="student").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="secondary";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left";b.textContent="Open student: "+u.name+(u.id===active.id?" ✓":"");b.onclick=async()=>{activate(u.id);};list.append(b);});
  if(!list.children.length){const empty=document.createElement("p");empty.textContent="No student accounts yet.";list.append(empty);}
  section.append(list);
  const add=makeSection("addUserSection","➕ Add Student Account");
  const nameLabel=document.createElement("label");nameLabel.className="auth-label";nameLabel.textContent="Student name";
  const name=document.createElement("input");name.id="addUserName";name.maxLength=40;name.autocomplete="off";nameLabel.append(name);
  const passLabel=document.createElement("label");passLabel.className="auth-label";passLabel.textContent="Optional student password";
  const pass=document.createElement("input");pass.id="addUserPassword";pass.type="password";pass.minLength=6;pass.autocomplete="new-password";pass.placeholder="Leave blank for no password";passLabel.append(pass);
  const create=document.createElement("button");create.type="button";create.className="primary";create.textContent="Create student account";
  const status=document.createElement("p");status.setAttribute("role","status");
  create.onclick=async()=>{const n=name.value.trim(),p=pass.value;if(!n){note(status,"Enter the student name.");return;}if(p&&p.length<6){note(status,"Password must be at least 6 characters, or leave it blank.");return;}if(profileStore.users.some(x=>x.name.toLowerCase()===n.toLowerCase())){note(status,"This name already exists.");return;}const id="stu_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);profileStore.users.push({id,name:n,role:"student",progress:{xp:0,done:0},createdAt:Date.now()});const salt=p?hex(crypto.getRandomValues(new Uint8Array(16))):null;authUsers.push({id,name:n,role:"student",salt,hash:p?await hash(p,salt):null});saveAuth();saveProfiles();note(status,"Student account created.");name.value="";pass.value="";list.replaceChildren();profileStore.users.filter(u=>u.role==="student").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="secondary";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left";b.textContent="Open student: "+u.name;b.onclick=()=>activate(u.id);list.append(b);});};
  add.append(nameLabel,passLabel,create,status);section.append(add);drawer.append(section);
 }else{
  const own=makeSection("myAccountSummary","My Account");const line=document.createElement("p");line.textContent="Signed in as: "+active.name+" · User";own.append(line);drawer.append(own);
 }
 const adminTab=$("adminTabButton");if(adminTab){adminTab.classList.remove("hidden");adminTab.onclick=async()=>{
  // Once verified in this browser tab, opening or refreshing statistics must not ask again.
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
 if(active.role==="admin"){const adminLock=document.createElement("button");adminLock.type="button";adminLock.className="secondary";adminLock.textContent="🔒 Lock Admin";adminLock.style.cssText="width:100%;margin-top:8px";adminLock.onclick=()=>{sessionStorage.removeItem(ADMIN_UNLOCK);$("adminPanel")?.classList.add("hidden");alert("Admin Panel locked.");};drawer.append(adminLock);}
}
function addAccountUIRefresh(list){profileStore.users.filter(u=>u.role==="student").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="secondary";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left";b.textContent="వాడండి / Use: "+u.name;b.onclick=async()=>{const rec=authUsers.find(x=>x.id===u.id);if(rec?.hash){const p=prompt("ఈ స్టూడెంట్ అకౌంట్ పాస్‌వర్డ్ నమోదు చేయండి:");if(p===null)return;if(await hash(p,rec.salt)!==rec.hash){alert("పాస్‌వర్డ్ తప్పు.");return;}}activate(u.id);};list.append(b);});}
window.deleteTutorStudent=async id=>{if(active.role!=="admin"||sessionStorage.getItem(ADMIN_UNLOCK)!=="yes")return;const u=profileStore.users.find(x=>x.id===id);if(!u||u.role!=="student")return;const ok=await appDialog("Delete student / విద్యార్థి ఖాతా తొలగించు",[{label:"Type DELETE to confirm",type:"text"}],"This permanently deletes "+u.name+" and their progress from this browser.");if(!ok||ok[0]!=="DELETE"){if(ok)alert("Confirmation text did not match.");return;}profileStore.users=profileStore.users.filter(x=>x.id!==id);authUsers=authUsers.filter(x=>x.id!==id);saveProfiles();saveAuth();if(typeof refreshAdminPanel==="function")refreshAdminPanel();const list=$("accountChooser");if(list){list.remove();addAccountUI();}};
function addStudentSelfTools(){
 if(active.role!=="student")return;const drawer=$("profileDrawer");if(!drawer)return;const sec=makeSection("myAccountTools","My Account / నా అకౌంట్");const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="Delete my account / నా అకౌంట్ తొలగించు";const status=document.createElement("p");del.onclick=async()=>{const rec=authUsers.find(x=>x.id===active.id);if(rec?.hash){const p=prompt("మీ పాస్‌వర్డ్ నమోదు చేయండి:");if(p===null)return;if(await hash(p,rec.salt)!==rec.hash){note(status,"పాస్‌వర్డ్ తప్పు. తొలగించలేదు.");return;}}if(!confirm("మీ అకౌంట్ మరియు దాని మొత్తం ప్రోగ్రెస్ శాశ్వతంగా తొలగించాలా?"))return;profileStore.users=profileStore.users.filter(x=>x.id!==active.id);authUsers=authUsers.filter(x=>x.id!==active.id);saveProfiles();saveAuth();profileStore.activeId="admin";saveProfiles();location.reload();};sec.append(del,status);drawer.append(sec);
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
if(active.role==="admin"&&typeof refreshAdminPanel==="function")refreshAdminPanel();
if(active.role==="admin"&&sessionStorage.getItem(ADMIN_UNLOCK)==="yes"){$("adminPanel")?.classList.remove("hidden");$("adminTabButton")?.setAttribute("aria-expanded","true");}
})();
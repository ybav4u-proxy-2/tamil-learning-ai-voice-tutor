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
function note(node,msg){if(node)node.textContent=msg;}
function makeSection(id,title){const el=document.createElement("section");el.id=id;el.className="auth-admin-tools";const h=document.createElement("h3");h.textContent=title;el.append(h);return el;}
function addAccountUI(){
 const drawer=$("profileDrawer");if(!drawer)return;
 const section=makeSection("accountChooser","👤 Accounts / అకౌంట్లు");
 const current=document.createElement("p");current.textContent="ప్రస్తుతం: "+active.name+(active.role==="admin"?" · Admin":" · Student");section.append(current);
 const list=document.createElement("div");list.className="account-choice-list";
 profileStore.users.filter(u=>u.role==="student").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="secondary";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left";b.textContent="వాడండి / Use: "+u.name+(u.id===active.id?" ✓":"");b.onclick=async()=>{const rec=authUsers.find(x=>x.id===u.id);if(rec?.hash){const p=prompt("ఈ స్టూడెంట్ అకౌంట్ పాస్‌వర్డ్ నమోదు చేయండి:");if(p===null)return;if(await hash(p,rec.salt)!==rec.hash){alert("పాస్‌వర్డ్ తప్పు.");return;}}activate(u.id);};list.append(b);});
 section.append(list);
 const add=makeSection("addUserSection","➕ Add User / యూజర్ జోడించండి");
 const nameLabel=document.createElement("label");nameLabel.className="auth-label";nameLabel.textContent="Student name / విద్యార్థి పేరు";
 const name=document.createElement("input");name.id="addUserName";name.maxLength=40;name.autocomplete="off";nameLabel.append(name);
 const passLabel=document.createElement("label");passLabel.className="auth-label";passLabel.textContent="Optional password / కావాలంటే పాస్‌వర్డ్";
 const pass=document.createElement("input");pass.id="addUserPassword";pass.type="password";pass.minLength=6;pass.autocomplete="new-password";pass.placeholder="ఖాళీగా ఉంచితే పాస్‌వర్డ్ ఉండదు";passLabel.append(pass);
 const create=document.createElement("button");create.type="button";create.className="primary";create.textContent="Add User / యూజర్ జోడించు";
 const status=document.createElement("p");status.setAttribute("role","status");
 create.onclick=async()=>{const n=name.value.trim(),p=pass.value;if(!n){note(status,"విద్యార్థి పేరు నమోదు చేయండి.");return;}if(p&&p.length<6){note(status,"పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి లేదా ఖాళీగా ఉంచండి.");return;}if(profileStore.users.some(x=>x.name.toLowerCase()===n.toLowerCase())){note(status,"ఈ పేరు ఇప్పటికే ఉంది.");return;}const id="stu_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);const user={id,name:n,role:"student",progress:{xp:0,done:0},createdAt:Date.now()};profileStore.users.push(user);if(p){const salt=hex(crypto.getRandomValues(new Uint8Array(16)));authUsers.push({id,name:n,role:"student",salt,hash:await hash(p,salt)});saveAuth();}else authUsers.push({id,name:n,role:"student",salt:null,hash:null});saveAuth();saveProfiles();note(status,"అకౌంట్ సృష్టించబడింది.");name.value="";pass.value="";list.replaceChildren();addAccountUIRefresh(list);};
 add.append(nameLabel,passLabel,create,status);section.append(add);drawer.append(section);
 const adminTab=$("adminTabButton");if(adminTab){adminTab.classList.remove("hidden");adminTab.onclick=async()=>{let rec=authUsers.find(x=>x.id==="admin");if(!rec||!rec.hash){const p=prompt("మొదట Admin పాస్‌వర్డ్ సెట్ చేయండి (కనీసం 6 అక్షరాలు):");if(p===null)return;if(p.length<6){alert("కనీసం 6 అక్షరాలు ఇవ్వండి.");return;}const c=prompt("Admin పాస్‌వర్డ్ మళ్లీ నమోదు చేయండి:");if(c!==p){alert("పాస్‌వర్డ్‌లు సరిపోలలేదు.");return;}const salt=hex(crypto.getRandomValues(new Uint8Array(16)));rec={id:"admin",name:"Admin",role:"admin",salt,hash:await hash(p,salt)};authUsers=authUsers.filter(x=>x.id!=="admin");authUsers.push(rec);saveAuth();}else{const p=prompt("Admin Panel తెరవడానికి Admin పాస్‌వర్డ్ నమోదు చేయండి:");if(p===null)return;if(await hash(p,rec.salt)!==rec.hash){alert("Admin పాస్‌వర్డ్ తప్పు.");return;}}
 sessionStorage.setItem(ADMIN_UNLOCK,"yes");if(active.id!=="admin")activate("admin");const panel=$("adminPanel");if(panel){panel.classList.toggle("hidden");adminTab.setAttribute("aria-expanded",String(!panel.classList.contains("hidden")));}if(typeof refreshAdminPanel==="function")refreshAdminPanel();};}
 const adminLock=document.createElement("button");adminLock.type="button";adminLock.className="secondary";adminLock.textContent="🔒 Admin Lock";adminLock.style.cssText="width:100%;margin-top:8px";adminLock.onclick=()=>{sessionStorage.removeItem(ADMIN_UNLOCK);$("adminPanel")?.classList.add("hidden");alert("Admin Panel locked.");};section.append(adminLock);
}
function addAccountUIRefresh(list){profileStore.users.filter(u=>u.role==="student").forEach(u=>{const b=document.createElement("button");b.type="button";b.className="secondary";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left";b.textContent="వాడండి / Use: "+u.name;b.onclick=async()=>{const rec=authUsers.find(x=>x.id===u.id);if(rec?.hash){const p=prompt("ఈ స్టూడెంట్ అకౌంట్ పాస్‌వర్డ్ నమోదు చేయండి:");if(p===null)return;if(await hash(p,rec.salt)!==rec.hash){alert("పాస్‌వర్డ్ తప్పు.");return;}}activate(u.id);};list.append(b);});}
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
if(active.role==="admin"&&sessionStorage.getItem(ADMIN_UNLOCK)==="yes"){$("adminPanel")?.classList.remove("hidden");$("adminTabButton")?.setAttribute("aria-expanded","true");}
})();
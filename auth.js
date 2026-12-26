/* Local-only account layer. This is convenience access control, not server-grade security. */
(()=> {
"use strict";
const $=id=>document.getElementById(id);
const USERS="tutorLocalAuthV1",SESSION="tutorLocalSessionV1",PROFILES="tutorProfilesV1";
const enc=new TextEncoder();
const hex=b=>Array.from(b).map(x=>x.toString(16).padStart(2,"0")).join("");
async function hash(p,s){const k=await crypto.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveBits"]);const v=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(s),iterations:150000,hash:"SHA-256"},k,256);return hex(new Uint8Array(v));}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||"null")||d}catch{return d}};
let profileStore=read(PROFILES,{activeId:"admin",users:[{id:"admin",name:"Admin",role:"admin",progress:{xp:0,done:0}}]});
let authUsers=read(USERS,[]);
if(!authUsers.length){const admin=profileStore.users.find(u=>u.role==="admin")||profileStore.users[0];admin.id="admin";admin.role="admin";profileStore.users=profileStore.users.filter(u=>u.role!=="admin"||u.id==="admin");if(!profileStore.users.some(u=>u.id==="admin"))profileStore.users.unshift(admin);localStorage.setItem(PROFILES,JSON.stringify(profileStore));}
function saveProfiles(){localStorage.setItem(PROFILES,JSON.stringify(profileStore));}
function field(label,id,type="text"){return '<label class="auth-label">'+label+'<input id="'+id+'" type="'+type+'" autocomplete="'+(type==="password"?"current-password":"username")+'" required></label>';}
function shell(){document.body.classList.add("auth-required");const box=document.createElement("div");box.id="authGate";box.innerHTML='<div class="auth-card"><div class="auth-logo">தமிழ்</div><h1 id="authTitle">Tamil Tutor</h1><p id="authIntro">Sign in to continue</p><div id="authFields"></div><p id="authMessage" role="status"></p><div id="authActions"></div><small class="auth-note">Local accounts are stored only on this device/browser. This is not server-grade security.</small></div>';document.body.append(box);return box;}
const gate=shell(),fields=$("authFields"),actions=$("authActions");
function msg(t){$("authMessage").textContent=t;}
function button(label,fn){const b=document.createElement("button");b.type="button";b.className="primary auth-submit";b.textContent=label;b.onclick=fn;actions.append(b);}
function input(label,id,type){const l=document.createElement("label");l.className="auth-label";l.textContent=label;const x=document.createElement("input");x.id=id;x.type=type||"text";x.autocomplete=type==="password"?"current-password":"username";x.required=true;l.append(x);fields.append(l);return x;}
function showSetup(){ $("authTitle").textContent="Set up Admin account";$("authIntro").textContent="Create the first administrator password for this device.";fields.replaceChildren();actions.replaceChildren();input("Admin username","setupName","text").value="admin";input("Create password (at least 6 characters)","setupPass","password");input("Confirm password","setupConfirm","password");button("Create Admin account",async()=>{const p=$("setupPass").value,c=$("setupConfirm").value,n=$("setupName").value.trim()||"admin";if(p.length<6){msg("Use at least 6 characters.");return;}if(p!==c){msg("Passwords do not match.");return;}const salt=hex(crypto.getRandomValues(new Uint8Array(16)));authUsers=[{id:"admin",username:n.toLowerCase(),name:"Admin",role:"admin",salt,hash:await hash(p,salt)}];localStorage.setItem(USERS,JSON.stringify(authUsers));startSession("admin");});}
function showLogin(){ $("authTitle").textContent="Tamil Tutor Login";$("authIntro").textContent="Sign in with your account.";fields.replaceChildren();actions.replaceChildren();input("Username","loginName","text");input("Password","loginPass","password");button("Login",async()=>{const n=$("loginName").value.trim().toLowerCase(),p=$("loginPass").value;const u=authUsers.find(x=>x.username===n);if(!u||await hash(p,u.salt)!==u.hash){msg("Incorrect username or password.");return;}startSession(u.id);});}
function startSession(id){const u=authUsers.find(x=>x.id===id);if(!u)return;profileStore=read(PROFILES,profileStore);profileStore.activeId=id;saveProfiles();sessionStorage.setItem(SESSION,JSON.stringify({id,role:u.role,at:Date.now()}));location.reload();}
function addLogout(){const tools=document.querySelector(".profile-tools");if(!tools)return;tools.replaceChildren();const name=document.createElement("span");const u=authUsers.find(x=>x.id===session.id);name.textContent=(u?.name||"User")+" · "+(u?.role==="admin"?"Admin":"Student");const b=document.createElement("button");b.className="secondary";b.textContent="Log out";b.onclick=()=>{sessionStorage.removeItem(SESSION);location.reload();};tools.append(name,b);}
function adminTools(){const panel=$("adminPanel");if(!panel)return;let wrap=document.getElementById("localStudentAdmin");if(!wrap){wrap=document.createElement("section");wrap.id="localStudentAdmin";wrap.className="auth-admin-tools";wrap.innerHTML='<h3>Create student account</h3><label class="auth-label">Student name<input id="newStudentName" maxlength="40"></label><label class="auth-label">Username<input id="newStudentUser" maxlength="30"></label><label class="auth-label">Temporary password<input id="newStudentPass" type="password" minlength="6"></label><button id="createStudentAccount" class="primary" type="button">Create student</button><p id="studentCreateMsg" role="status"></p>';panel.prepend(wrap);}
$("createStudentAccount").onclick=async()=>{const name=$("newStudentName").value.trim(),username=$("newStudentUser").value.trim().toLowerCase(),password=$("newStudentPass").value;if(!name||!/^[a-z0-9._-]{3,30}$/.test(username)||password.length<6){$("studentCreateMsg").textContent="Enter a name, username (3–30 letters/numbers/._-), and password (6+ characters).";return;}if(authUsers.some(u=>u.username===username)){$("studentCreateMsg").textContent="That username already exists.";return;}const id="stu_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),salt=hex(crypto.getRandomValues(new Uint8Array(16)));const user={id,name,role:"student",progress:{xp:0,done:0},createdAt:Date.now()};profileStore.users.push(user);saveProfiles();authUsers.push({id,username,name,role:"student",salt,hash:await hash(password,salt)});localStorage.setItem(USERS,JSON.stringify(authUsers));$("studentCreateMsg").textContent="Student account created."; $("newStudentName").value=$("newStudentUser").value=$("newStudentPass").value="";if(typeof refreshAdminPanel==="function")refreshAdminPanel();};}
function studentTools(){const drawer=$("profileDrawer");if(!drawer)return;const wrap=document.createElement("section");wrap.className="auth-student-tools";wrap.innerHTML='<h3>My account</h3><p>Delete your account and all learning progress stored on this device.</p><button id="deleteMyAccount" class="danger" type="button">Delete my account</button><p id="deleteAccountMsg" role="status"></p>';drawer.append(wrap);$("deleteMyAccount").onclick=async()=>{const pass=prompt("Enter your password to verify account deletion:");if(pass===null)return;const u=authUsers.find(x=>x.id===session.id);if(!u||await hash(pass,u.salt)!==u.hash){$("deleteAccountMsg").textContent="Password did not match. Nothing was deleted.";return;}if(!confirm("Permanently delete your account and all your XP, completed lessons and progress on this device? This cannot be undone."))return;profileStore=read(PROFILES,profileStore);profileStore.users=profileStore.users.filter(x=>x.id!==session.id);saveProfiles();authUsers=authUsers.filter(x=>x.id!==session.id);localStorage.setItem(USERS,JSON.stringify(authUsers));sessionStorage.removeItem(SESSION);alert("Your account and local learning data have been deleted.");location.reload();};}
let session=null;try{session=JSON.parse(sessionStorage.getItem(SESSION)||"null")}catch{}
if(!authUsers.length){showSetup();return;}
if(!session||!authUsers.some(u=>u.id===session.id)){sessionStorage.removeItem(SESSION);showLogin();return;}
profileStore=read(PROFILES,profileStore);
if(profileStore.activeId!==session.id){sessionStorage.removeItem(SESSION);showLogin();return;}
const current=authUsers.find(u=>u.id===session.id);
if(!current||current.role!==session.role){sessionStorage.removeItem(SESSION);showLogin();return;}
document.body.classList.remove("auth-required");gate.remove();addLogout();
const select=$("profileSelect");if(select){select.disabled=true;select.closest(".profile-row")?.classList.add("hidden");}
$("profileCreateRow")?.classList.add("hidden");
$("adminSecurityPanel")?.classList.add("hidden");
if(current.role==="admin"){
 adminTools();
 const tab=$("adminTabButton");
 if(tab){tab.classList.remove("hidden");tab.onclick=()=>{$("adminPanel").classList.toggle("hidden");tab.setAttribute("aria-expanded",String(!$("adminPanel").classList.contains("hidden")));};}
 $("adminPanel")?.classList.add("hidden");
}else{$("adminPanel")?.classList.add("hidden");$("adminTabButton")?.classList.add("hidden");studentTools();}

})();

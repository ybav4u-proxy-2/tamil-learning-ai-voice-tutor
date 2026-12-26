(()=>{
const $=id=>document.getElementById(id);
let level="beginner",items=[],index=0,pronunciationVisible=false,recognition=null,attempts=[],currentScore=null,perfectCelebrated=false;
let rookieCanvas=null,rookieCtx=null,rookieInk=null,rookieInkCtx=null,rookieDrawing=false,rookieHasInk=false,rookieDpr=1;
const PROFILE_KEY="tutorProfilesV1";
let profileStore=JSON.parse(localStorage.getItem(PROFILE_KEY)||"null");
if(!profileStore||!Array.isArray(profileStore.users)||!profileStore.users.length){
 const legacy=JSON.parse(localStorage.getItem("tutorProgress")||'{"xp":0,"done":0}');
 profileStore={activeId:"admin",users:[{id:"admin",name:"Admin",role:"admin",progress:legacy,createdAt:Date.now()}]};
 localStorage.setItem(PROFILE_KEY,JSON.stringify(profileStore));
}
if(!profileStore.users.some(u=>u.role==="admin"))profileStore.users[0].role="admin";
const ACTIVE_SESSION_KEY="tutorActiveProfileSessionV1";
let activeProfile=profileStore.users.find(u=>u.id===sessionStorage.getItem(ACTIVE_SESSION_KEY))||profileStore.users.find(u=>u.id==="admin")||profileStore.users[0];
if(!activeProfile.progress)activeProfile.progress={xp:0,done:0};
let saved=activeProfile.progress;
function persistProfiles(){profileStore.activeId=activeProfile.id;localStorage.setItem(PROFILE_KEY,JSON.stringify(profileStore));}
function save(){activeProfile.progress=saved;persistProfiles();$("xp").textContent=saved.xp;$("done").textContent=saved.done;refreshAdminPanel();}
const ADMIN_PIN_KEY="tutorAdminPinV1";let adminUnlocked=true;let pinFailures=0;let pinBlockedUntil=0;
function bytesToHex(bytes){return Array.from(bytes).map(b=>b.toString(16).padStart(2,"0")).join("");}
async function hashAdminPin(pin,salt){const enc=new TextEncoder();const key=await crypto.subtle.importKey("raw",enc.encode(pin),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:120000,hash:"SHA-256"},key,256);return bytesToHex(new Uint8Array(bits));}
function showPinMode(){const admin=activeProfile.id==="admin"||activeProfile.role==="admin";$("adminSecurityPanel").classList.add("hidden");$("adminPanel").classList.add("hidden");$("profileCreateRow").classList.toggle("hidden",!admin||!adminUnlocked);$("pinSetupBox").classList.toggle("hidden",!admin||!!localStorage.getItem(ADMIN_PIN_KEY));$("pinUnlockBox").classList.toggle("hidden",!admin||!localStorage.getItem(ADMIN_PIN_KEY)||adminUnlocked);$("pinUnlockedBox").classList.toggle("hidden",!admin||!adminUnlocked);$("adminPinStatus").textContent=admin?(adminUnlocked?"అన్‌లాక్ అయింది":"PIN ద్వారా రక్షించబడింది"):"";if(!admin)adminUnlocked=false;}
$("saveAdminPin").addEventListener("click",async()=>{const pin=$("newAdminPin").value,confirm=$("confirmAdminPin").value;if(!/^\d{6}$/.test(pin)){$("pinMessage").textContent="ఖచ్చితంగా 6 అంకెల PIN ఇవ్వండి.";return;}if(pin!==confirm){$("pinMessage").textContent="రెండు PINలు సరిపోలలేదు.";return;}if(!crypto.subtle){$("pinMessage").textContent="ఈ బ్రౌజర్‌లో సురక్షిత PIN హాషింగ్ అందుబాటులో లేదు.";return;}const salt=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));const hash=await hashAdminPin(pin,salt);localStorage.setItem(ADMIN_PIN_KEY,JSON.stringify({salt,hash}));$("newAdminPin").value="";$("confirmAdminPin").value="";adminUnlocked=true;$("pinMessage").textContent="మీ Admin PIN సెట్ అయింది.";showPinMode();refreshAdminPanel();});
$("unlockAdmin").addEventListener("click",async()=>{if(Date.now()<pinBlockedUntil){$("pinMessage").textContent="కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.";return;}const pin=$("adminPinEntry").value,record=JSON.parse(localStorage.getItem(ADMIN_PIN_KEY)||"null");if(!/^\d{6}$/.test(pin)||!record){$("pinMessage").textContent="సరైన 6 అంకెల PIN నమోదు చేయండి.";return;}const hash=await hashAdminPin(pin,record.salt);$("adminPinEntry").value="";if(hash===record.hash){adminUnlocked=true;pinFailures=0;$("pinMessage").textContent="Admin ప్యానెల్ అన్‌లాక్ అయింది.";showPinMode();refreshAdminPanel();}else{pinFailures++;if(pinFailures>=5){pinBlockedUntil=Date.now()+60000;pinFailures=0;$("pinMessage").textContent="5 సార్లు తప్పు PIN. 1 నిమిషం లాక్ అయింది.";}else $("pinMessage").textContent="PIN తప్పు. మళ్లీ ప్రయత్నించండి."; }});
$("lockAdmin").addEventListener("click",()=>{adminUnlocked=false;showPinMode();});
$("changeAdminPin").addEventListener("click",()=>{adminUnlocked=false;localStorage.removeItem(ADMIN_PIN_KEY);$("pinMessage").textContent="కొత్త PIN సెట్ చేయండి.";showPinMode();});
function refreshAdminPanel(){
 try{
  const latest=JSON.parse(localStorage.getItem(PROFILE_KEY)||"null");
  if(latest&&Array.isArray(latest.users)){profileStore=latest;}
  const wanted=sessionStorage.getItem(ACTIVE_SESSION_KEY);
  activeProfile=(profileStore.users||[]).find(u=>u.id===wanted)||(profileStore.users||[]).find(u=>u.id==="admin")||(profileStore.users||[])[0];
  if(!activeProfile)return;
  if(!activeProfile.progress)activeProfile.progress={xp:0,done:0};saved=activeProfile.progress;
  const admin=activeProfile.id==="admin"||activeProfile.role==="admin";
  const put=(id,value)=>{const el=$(id);if(el)el.textContent=String(value);};
  put("activeProfileLabel",activeProfile.name+(admin?" · Admin":""));
  const select=$("profileSelect");if(select){select.replaceChildren();(profileStore.users||[]).forEach(u=>{const o=document.createElement("option");o.value=u.id;o.textContent=u.name+(u.role==="admin"?" (Admin)":"");select.append(o);});select.value=activeProfile.id;}
  put("xp",saved.xp||0);put("done",saved.done||0);
  if(!admin)return;
  const users=profileStore.users||[];
  const totals=users.reduce((a,u)=>({xp:a.xp+Number(u.progress?.xp||0),done:a.done+Number(u.progress?.done||0)}),{xp:0,done:0});
  put("adminUsers",users.length);
  const lessonData=window.TUTOR_LESSONS||{};const lessonCount=Array.isArray(lessonData)?lessonData.reduce((n,l)=>n+(Array.isArray(l?.sets)?l.sets.length:0),0):Object.values(lessonData).reduce((n,l)=>n+(Array.isArray(l?.sets)?l.sets.length:0),0);
  put("adminLessons",lessonCount);put("adminXP",totals.xp);put("adminDone",totals.done);
  const list=$("adminUserList");if(list){list.replaceChildren();users.forEach(u=>{const row=document.createElement("div");row.className="admin-user";const name=document.createElement("span");name.textContent=u.name+(u.role==="admin"?" · Admin":"");const stats=document.createElement("small");stats.textContent=(u.progress?.xp||0)+" XP · "+(u.progress?.done||0)+" పూర్తి";row.append(name,stats);if(u.id!=="admin"&&u.role!=="admin"){const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="🗑 Delete / తొలగించు";del.style.cssText="display:block;flex:0 0 100%;width:100%;margin-top:9px;padding:11px 14px;font-size:14px;cursor:pointer";del.addEventListener("click",()=>{if(typeof window.deleteTutorStudent==="function")window.deleteTutorStudent(u.id);});row.append(del);}list.append(row);});}
  const status=$("adminRefreshStatus");if(status)status.textContent="డేటా తాజాగా అప్‌డేట్ అయింది.";
 }catch(err){console.error("Admin panel refresh error:",err);const status=$("adminRefreshStatus");if(status)status.textContent="డేటా చదవడంలో సమస్య: "+(err?.message||"మళ్లీ ప్రయత్నించండి.");}
}
// Expose the same refresh function to auth.js for immediate Admin-panel updates.
window.activateTutorProfileLive=function(id){const latest=JSON.parse(localStorage.getItem(PROFILE_KEY)||"null");if(latest&&Array.isArray(latest.users))profileStore=latest;const user=profileStore.users.find(u=>u.id===id);if(!user)return false;if(!user.progress)user.progress={xp:0,done:0};activeProfile=user;saved=user.progress;sessionStorage.setItem(ACTIVE_SESSION_KEY,id);$("xp").textContent=saved.xp||0;$("done").textContent=saved.done||0;$("activeProfileLabel").textContent=user.name+(user.id==="admin"?" · Admin":"");show("home");return true;};
window.refreshAdminPanel=refreshAdminPanel;
$("profileSelect").addEventListener("change",e=>{e.preventDefault();});
$("addProfileBtn").addEventListener("click",()=>{if(activeProfile.role!=="admin"||!adminUnlocked)return;const name=$("newProfileName").value.trim();if(!name){$("profileMessage").textContent="ముందుగా యూజర్ పేరు నమోదు చేయండి.";return;}if(profileStore.users.some(u=>u.name.toLowerCase()===name.toLowerCase())){$("profileMessage").textContent="ఈ పేరు ఇప్పటికే ఉంది.";return;}const id="u"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const user={id,name,role:"student",progress:{xp:0,done:0},createdAt:Date.now()};profileStore.users.push(user);persistProfiles();sessionStorage.setItem(ACTIVE_SESSION_KEY,id);if(window.activateTutorProfileLive)window.activateTutorProfileLive(id);$("newProfileName").value="";$("profileMessage").textContent=name+" ప్రొఫైల్‌లోకి వెళ్లారు.";refreshAdminPanel();});

$("refreshAdminStats").addEventListener("click",()=>{const btn=$("refreshAdminStats");if(btn){btn.disabled=true;btn.textContent="Refreshing...";}refreshAdminPanel();if(btn){btn.disabled=false;btn.textContent="↻ Refresh / రిఫ్రెష్";}});
const LANG_KEY="tutorAppLanguage";function applyAppLanguage(lang){localStorage.setItem(LANG_KEY,lang==="en"?"en":"te");if(window.applyTutorUILanguage)window.applyTutorUILanguage(lang);}$("languageSelect").addEventListener("change",e=>applyAppLanguage(e.target.value));
function show(id){["home","levelView","lesson","complete"].forEach(x=>$(x).classList.toggle("hidden",x!==id));window.scrollTo(0,0);}
function openLevel(){show("levelView");const heading=$("levelHeading");heading.textContent=({rookie:"🔤 Rookie — తమిళ అక్షరాల పునాది",beginner:"🌱 Beginner — ప్రాథమిక పాఠాలు",intermediate:"🌿 Intermediate — మధ్యస్థ పాఠాలు",advanced:"🚀 Advanced — ఉన్నత పాఠాలు"})[level]||"పాఠాలు";const error=$("levelError");if(error){error.classList.add("hidden");error.textContent="";}try{buildCollections();if(!$("courseCollections").children.length)throw new Error("ఈ స్థాయికి పాఠాలు లేవు.");const cards=$("courseCollections").querySelectorAll(".course-item");if(!cards.length)throw new Error("పాఠాల బటన్లు తయారు కాలేదు.");}catch(err){console.error("Level lesson loading failed:",err);if(error){error.textContent="పాఠాలు చూపించలేకపోయింది: "+(err&&err.message?err.message:"తెలియని సమస్య")+". ఇంటర్నెట్/పేజీని Refresh చేసి మళ్లీ ప్రయత్నించండి.";error.classList.remove("hidden");}}}
function card(title,desc,list){const safeList=Array.isArray(list)?list.filter(x=>x&&x.ta&&x.te):[];const b=document.createElement("button");b.type="button";b.className="course-item";b.setAttribute("aria-label",title+" — "+safeList.length+" పాఠాలు");const count=document.createElement("span");count.className="course-count";count.textContent=safeList.length+" పాఠాలు";const h=document.createElement("b");h.textContent=title;const p=document.createElement("small");p.textContent=desc;b.append(h,p,count);b.addEventListener("click",()=>{if(!safeList.length){const e=$("levelError");if(e){e.textContent="ఈ విభాగంలో ప్రస్తుతం పాఠాలు లేవు.";e.classList.remove("hidden");}return;}startSet(title,safeList);});return b;}
function buildCollections(){
const root=$("courseCollections");root.replaceChildren();
const levelTitle={rookie:"🔤 Rookie పాఠాలు",beginner:"🌱 Beginner పాఠాలు",intermediate:"🌿 Intermediate పాఠాలు",advanced:"🚀 Advanced పాఠాలు"};
const group=document.createElement("div");group.className="collection-group";const h=document.createElement("h3");h.textContent=levelTitle[level];group.append(h);
if(level==="rookie"){
const make=(kind,label,desc)=>TUTOR_COURSE.alphabet.filter(x=>x[2]===kind).map(x=>({ta:x[0],say:x[1],te:label,note:desc,rookieKind:kind}));
const vowels=make("అచ్చులు","తమిళ అచ్చు","అచ్చును గుర్తించి, చేతితో రాయండి.");
const cons=make("హల్లులు","తమిళ హల్లు","హల్లును గుర్తించి, చేతితో రాయండి.");
const combos=TUTOR_COURSE.combinations.map(x=>({ta:x[0],say:x[1],te:"అక్షరాల కలయిక",note:"కలయికను గుర్తించి, చేతితో రాయండి.",rookieKind:"గుణింతాలు"}));
group.append(card("12 అచ్చులు","அ முதல் ஔ வரை • వినడం, పలకడం, రాయడం",vowels),card("18 హల్లులు","மெய்யெழுத்துகள் • వినడం, పలకడం, రాయడం",cons),card("అక్షరాల కలయికలు","உயிர்மெய் • గుర్తించడం, పలకడం, రాయడం",combos));root.append(group);return;
}
const lessonSets=(window.TUTOR_LESSONS&&TUTOR_LESSONS[level]&&Array.isArray(TUTOR_LESSONS[level].sets))?TUTOR_LESSONS[level].sets:[];lessonSets.forEach(s=>group.append(card(s.title,s.subtitle,s.items||[])));if(lessonSets.length)root.append(group);
if(level==="beginner"){
const a=document.createElement("div");a.className="collection-group";const ah=document.createElement("h3");ah.textContent="🔤 తమిళ అక్షరాలు";a.append(ah);
const vowels=TUTOR_COURSE.alphabet.filter(x=>x[2]==="అచ్చులు").map(x=>({ta:x[0],say:x[1],te:"తమిళ అచ్చు",note:"అక్షరాన్ని గమనించి పలకండి."}));
const cons=TUTOR_COURSE.alphabet.filter(x=>x[2]==="హల్లులు").map(x=>({ta:x[0],say:x[1],te:"తమిళ హల్లు",note:"ఈ హల్లును పలికి గుర్తుంచుకోండి."}));
const combos=TUTOR_COURSE.combinations.map(x=>({ta:x[0],say:x[1],te:"உயிர்மெய் కలయిక",note:"హల్లు మరియు అచ్చు కలిసిన రూపం."}));
a.append(card("12 తమిళ అచ్చులు","அ முதல் ஔ வரை",vowels),card("18 తమిళ హల్లులు","மெய்யெழுத்துகள்",cons),card("உயிர்மெய் కలయికలు","க, கா, கி, கீ మొదలైనవి",combos));root.append(a);
}
const words=document.createElement("div");words.className="collection-group";const wh=document.createElement("h3");wh.textContent="📚 పదజాలం";words.append(wh);
const vocab=TUTOR_COURSE.words.map(x=>({ta:x[0],say:x[1],te:x[2],note:"పదాన్ని వినండి, అర్థాన్ని గుర్తుంచుకోండి."}));words.append(card("రోజువారీ ముఖ్య పదాలు","కుటుంబం, ఇల్లు, ఆహారం, ప్రయాణం",vocab));root.append(words);
const sentences=document.createElement("div");sentences.className="collection-group";const sh=document.createElement("h3");sh.textContent="💬 వాక్యాల సాధన";sentences.append(sh);
["beginner","intermediate","advanced"].forEach(l=>{const arr=TUTOR_COURSE.sentences.filter(x=>x[3]===l).map(x=>({ta:x[0],say:x[1],te:x[2],note:"వాక్యాన్ని ముందుగా వినండి. తర్వాత మీరే పలకండి."}));sentences.append(card(({beginner:"ప్రాథమిక వాక్యాలు",intermediate:"మధ్యస్థ వాక్యాలు",advanced:"ఉన్నత వాక్యాలు"})[l],arr.length+" వాక్యాలు",arr));});root.append(sentences);
}
function stopRecognition(){if(recognition){try{recognition.abort();}catch(e){}recognition=null;}}
function startSet(title,list){const valid=Array.isArray(list)?list.filter(x=>x&&typeof x.ta==="string"&&typeof x.te==="string"):[];if(!valid.length){const e=$("levelError");if(e){e.textContent="ఈ పాఠంలో చూపించడానికి సరైన అంశాలు లేవు. మరో పాఠాన్ని ఎంచుకోండి.";e.classList.remove("hidden");}show("levelView");return;}stopRecognition();items=valid;index=0;attempts=[];currentScore=null;$("activeTitle")&&($("activeTitle").textContent=title);show("lesson");try{render();}catch(err){console.error("Lesson render failed:",err);show("levelView");const e=$("levelError");if(e){e.textContent="పాఠం తెరవడంలో సమస్య వచ్చింది: "+(err&&err.message?err.message:"తెలియని సమస్య");e.classList.remove("hidden");}}}
function normalize(s){return (s||"").normalize("NFC").toLowerCase().replace(/[\p{P}\p{S}\s]/gu,"");}
function similarity(a,b){
a=normalize(a);b=normalize(b);if(!a||!b)return 0;if(a===b)return 100;
const prev=Array.from({length:b.length+1},(_,i)=>i);let row;
for(let i=1;i<=a.length;i++){row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));for(let j=0;j<row.length;j++)prev[j]=row[j];}
return Math.min(99,Math.round((1-(prev[b.length]/Math.max(a.length,b.length)))*100));
}
function playAchievementSound(){
try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC();const now=ctx.currentTime;[659.25,783.99,1046.5].forEach((freq,i)=>{const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(freq,now+i*.13);gain.gain.setValueAtTime(.0001,now+i*.13);gain.gain.exponentialRampToValueAtTime(.16,now+i*.13+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.13+.22);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+i*.13);osc.stop(now+i*.13+.24);});setTimeout(()=>ctx.close().catch(()=>{}),900);}catch(e){console.warn("Achievement sound unavailable",e);}
}
function scoreTranscript(transcript){
const expected=items[index].ta;const exact=normalize(transcript)===normalize(expected);const score=exact?100:similarity(transcript,expected);currentScore={transcript,score,passed:score>=55,exact};
const old=attempts[index];if(!old||score>old.score)attempts[index]=currentScore;
if(exact&&!perfectCelebrated){perfectCelebrated=true;playAchievementSound();}
$("voiceStatus").textContent=(exact?"🏆 అద్భుతం! 100% మ్యాచ్ — Achievement Unlocked!":score>=55?"✅ బాగా పలికారు!":"🔁 మరోసారి ప్రయత్నించండి.")+" గుర్తించిన మాటలు: "+transcript+" • స్కోర్: "+score+"/100";
}
function render(){const x=items[index];stopRecognition();currentScore=null;perfectCelebrated=false;$("rookieWrite").classList.toggle("hidden",level!=="rookie");$("rookieIdentify").classList.toggle("hidden",level!=="rookie");const voiceOff=level==="rookie"&&["అచ్చులు","హల్లులు"].includes(x.rookieKind);document.querySelector(".voice-actions").classList.toggle("hidden",voiceOff);$("voiceStatus").classList.toggle("hidden",voiceOff);$("rookieFeedback").textContent="అక్షరాన్ని గమనించి బోర్డుపై వేలితో రాయండి.";
if(level==="rookie"){setTimeout(resizeRookiePad,60);const pool=x.rookieKind==="అచ్చులు"?TUTOR_COURSE.alphabet.filter(z=>z[2]==="అచ్చులు").map(z=>z[1]):x.rookieKind==="హల్లులు"?TUTOR_COURSE.alphabet.filter(z=>z[2]==="హల్లులు").map(z=>z[1]):TUTOR_COURSE.combinations.map(z=>z[1]);const correct=x.say;const options=[correct];while(options.length<4){const candidate=pool[Math.floor(Math.random()*pool.length)];if(!options.includes(candidate))options.push(candidate);}options.sort(()=>Math.random()-.5);$("rookieQuestion").textContent="🧠 "+x.ta+" ఈ తమిళ అక్షరానికి సరిపోయే తెలుగు ఉచ్చారణ ఏది?";$("rookieChoices").replaceChildren();$("rookieIdentifyFeedback").textContent="సరైన తమిళ అక్షరాన్ని ఎంచుకోండి.";options.forEach(option=>{const btn=document.createElement("button");btn.type="button";btn.className="rookie-choice";btn.lang="te";btn.textContent=option;btn.onclick=()=>{$("rookieIdentifyFeedback").textContent=option===correct?"✅ సరైన సమాధానం!":"🔁 అది కాదు. మరోసారి ప్రయత్నించండి.";};$("rookieChoices").append(btn);});}pronunciationVisible=false;$("pronunciation").classList.add("hidden");$("togglePronunciation").setAttribute("aria-expanded","false");$("revealIcon").textContent="👁️";$("revealText").textContent="Show";$("lessonStep").textContent="LESSON • "+(index+1)+" / "+items.length;$("phrase").textContent=x.ta;$("pronunciation").textContent=x.say;$("meaning").textContent=x.te;$("explanation").textContent=x.note;$("progressBar").style.width=((index+1)/items.length*100)+"%";$("prevBtn").disabled=index===0;$("prevBtn").style.opacity=index===0?".45":"1";$("voiceStatus").textContent="🔊 వాక్యాన్ని వినండి. తర్వాత ‘విని పలకండి’ నొక్కి తమిళంలో చదవండి.";}
document.querySelectorAll(".level").forEach(b=>{b.type="button";b.setAttribute("aria-label",b.innerText.replace(/\s+/g," ").trim());b.addEventListener("click",()=>{const chosen=b.dataset.level;if(!["rookie","beginner","intermediate","advanced"].includes(chosen))return;level=chosen;document.querySelectorAll(".level").forEach(x=>x.classList.toggle("selected",x===b));openLevel();});});
$("levelBackBtn").onclick=()=>show("home");
$("backBtn").onclick=()=>{stopRecognition();show("levelView");};
$("rookieClear").onclick=clearRookiePad;
$("rookieCheck").onclick=checkRookieWriting;
function resizeRookiePad(){if(level!=="rookie")return;rookieCanvas=$("rookiePad");const rect=rookieCanvas.getBoundingClientRect();if(!rect.width)return;rookieDpr=window.devicePixelRatio||1;rookieCanvas.width=Math.round(rect.width*rookieDpr);rookieCanvas.height=Math.round(230*rookieDpr);rookieInk=document.createElement("canvas");rookieInk.width=rookieCanvas.width;rookieInk.height=rookieCanvas.height;rookieInkCtx=rookieInk.getContext("2d");rookieCtx=rookieCanvas.getContext("2d");rookieCtx.setTransform(rookieDpr,0,0,rookieDpr,0,0);rookieInkCtx.setTransform(rookieDpr,0,0,rookieDpr,0,0);rookieInkCtx.lineWidth=7;rookieInkCtx.lineCap="round";rookieInkCtx.lineJoin="round";rookieInkCtx.strokeStyle="#5b4bdb";drawRookieGuide();}
function drawRookieGuide(){if(!rookieCtx||!rookieCanvas)return;const w=rookieCanvas.getBoundingClientRect().width,h=230,cx=w/2;rookieCtx.clearRect(0,0,w,h);rookieCtx.fillStyle="#d7d2ed";rookieCtx.font='150px "Noto Sans Tamil",serif';rookieCtx.textAlign="center";rookieCtx.textBaseline="middle";rookieCtx.fillText(items[index].ta,cx,h/2);rookieCtx.drawImage(rookieInk,0,0,rookieCanvas.width,rookieCanvas.height,0,0,w,h);}
function clearRookiePad(){if(!rookieInkCtx)return;rookieInkCtx.clearRect(0,0,rookieCanvas.width/rookieDpr,rookieCanvas.height/rookieDpr);rookieHasInk=false;drawRookieGuide();$("rookieFeedback").textContent="అక్షరాన్ని గమనించి బోర్డుపై వేలితో రాయండి.";}
function checkRookieWriting(){if(!rookieHasInk){$("rookieFeedback").textContent="ముందుగా బోర్డుపై వేలితో అక్షరాన్ని రాయండి.";return;}const w=rookieCanvas.width,h=rookieCanvas.height;const user=rookieInkCtx.getImageData(0,0,w,h);const ref=document.createElement("canvas");ref.width=w;ref.height=h;const rc=ref.getContext("2d");rc.setTransform(rookieDpr,0,0,rookieDpr,0,0);rc.fillStyle="#000";rc.font='150px "Noto Sans Tamil",serif';rc.textAlign="center";rc.textBaseline="middle";rc.fillText(items[index].ta,rookieCanvas.getBoundingClientRect().width/2,115);const target=rc.getImageData(0,0,w,h);const step=4,radius=Math.max(2,Math.round(9*rookieDpr));let total=0,hit=0,ink=0,near=0;const pts=[];for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(target.data[(y*w+x)*4+3]>40){total++;pts.push([x,y]);}for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(user.data[(y*w+x)*4+3]>50){ink++;let found=false;for(let yy=Math.max(0,y-radius);yy<=Math.min(h-1,y+radius)&&!found;yy+=step)for(let xx=Math.max(0,x-radius);xx<=Math.min(w-1,x+radius);xx+=step)if(target.data[(yy*w+xx)*4+3]>40){found=true;break;}if(found)near++;}for(const [x,y] of pts){let found=false;for(let yy=Math.max(0,y-radius);yy<=Math.min(h-1,y+radius)&&!found;yy+=step)for(let xx=Math.max(0,x-radius);xx<=Math.min(w-1,x+radius);xx+=step)if(user.data[(yy*w+xx)*4+3]>50){found=true;break;}if(found)hit++;}const coverage=total?hit/total:0,precision=ink?near/ink:0,pct=Math.round(100*(coverage*.65+precision*.35));$("rookieFeedback").textContent="సుమారు సరిపోలిక: "+pct+"% · "+(pct>=65?"చాలా బాగుంది! అక్షరానికి దగ్గరగా రాశారు.":pct>=35?"మంచి ప్రయత్నం! మరోసారి నెమ్మదిగా రాయండి.":"మళ్లీ ప్రయత్నించండి. లేత అక్షరాన్ని అనుసరించండి.");}
function rookiePoint(e){const r=rookieCanvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
const pad=$("rookiePad");pad.addEventListener("pointerdown",e=>{if(level!=="rookie")return;e.preventDefault();rookieDrawing=true;rookieHasInk=true;pad.setPointerCapture(e.pointerId);const p=rookiePoint(e);rookieInkCtx.beginPath();rookieInkCtx.moveTo(p.x,p.y);});pad.addEventListener("pointermove",e=>{if(!rookieDrawing)return;e.preventDefault();const p=rookiePoint(e);rookieInkCtx.lineTo(p.x,p.y);rookieInkCtx.stroke();drawRookieGuide();});const stopRookieDraw=()=>{rookieDrawing=false;if(rookieInkCtx)rookieInkCtx.beginPath();};pad.addEventListener("pointerup",stopRookieDraw);pad.addEventListener("pointercancel",stopRookieDraw);window.addEventListener("resize",()=>{if(level==="rookie"&&!$("lesson").classList.contains("hidden"))resizeRookiePad();});
$("togglePronunciation").onclick=()=>{pronunciationVisible=!pronunciationVisible;$("pronunciation").classList.toggle("hidden",!pronunciationVisible);$("togglePronunciation").setAttribute("aria-expanded",String(pronunciationVisible));$("revealIcon").textContent=pronunciationVisible?"🙈":"👁️";$("revealText").textContent=pronunciationVisible?"Hide":"Show";};
$("listenBtn").onclick=async()=>{$("voiceStatus").textContent="🔊 తమిళ ఉచ్చారణ వినిపిస్తోంది…";const ok=await TamilVoiceTutor.speak(items[index].ta);$("voiceStatus").textContent=ok?"ఇప్పుడు మీరు కూడా పలకండి!":"ఈ పరికరంలో తమిళ వాయిస్ అందుబాటులో లేదు. ఫోన్‌లో Tamil Text-to-speech వాయిస్ జోడించండి.";};
$("repeatBtn").onclick=async()=>{
stopRecognition();
$("voiceStatus").textContent="🎙️ మైక్రోఫోన్ సిద్ధమవుతోంది…";
if(window.NativeVoice&&window.NativeVoice.isNative&&window.NativeVoice.isNative()){
try{
const transcript=await window.NativeVoice.listen();
if(transcript)scoreTranscript(transcript);
else $("voiceStatus").textContent="మీ మాటలు గుర్తించబడలేదు. మైక్ దగ్గరగా పెట్టి మళ్లీ ప్రయత్నించండి.";
}catch(e){
$("voiceStatus").textContent="మైక్ సమస్య: "+(e&&e.message?e.message:"తమిళ్ వాయిస్ గుర్తింపు ప్రారంభం కాలేదు.")+" App Permissionsలో Microphone అనుమతి ఉందో చూడండి.";
}
return;
}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){$("voiceStatus").textContent="ఈ బ్రౌజర్‌లో మాటలను గుర్తించే సదుపాయం లేదు. Chromeలో ప్రయత్నించండి లేదా సమాధానాన్ని టైప్ చేయండి.";return;}
try{const r=new SR();recognition=r;r.lang="ta-IN";r.continuous=false;r.interimResults=false;r.maxAlternatives=5;
$("voiceStatus").textContent="🎙️ వింటున్నాను… తమిళ వాక్యాన్ని స్పష్టంగా చదవండి.";
r.onresult=e=>{const choices=Array.from(e.results[0]||[]).map(x=>x.transcript).filter(Boolean);const best=choices.sort((a,b)=>similarity(b,items[index].ta)-similarity(a,items[index].ta))[0];if(best)scoreTranscript(best);else $("voiceStatus").textContent="మీ మాటలు గుర్తించలేకపోయాను. మళ్లీ ప్రయత్నించండి.";};
r.onerror=e=>{const msgs={"not-allowed":"మైక్రోఫోన్ అనుమతి ఇవ్వండి: Chrome → Site settings → Microphone → Allow.","service-not-allowed":"ఈ పరికరంలో Tamil Speech Recognition సేవ అందుబాటులో లేదు.","no-speech":"మాట వినిపించలేదు. మైక్ దగ్గరగా పెట్టి మళ్లీ చదవండి.","network":"మాట గుర్తించడానికి ఇంటర్నెట్ కనెక్షన్ అవసరం.","audio-capture":"మైక్రోఫోన్‌ను మరో యాప్ ఉపయోగిస్తోంది.","language-not-supported":"ఈ బ్రౌజర్‌లో Tamil (India) గుర్తింపు మద్దతు లేదు."};$("voiceStatus").textContent=msgs[e.error]||("మైక్ సమస్య: "+e.error+". మళ్లీ ప్రయత్నించండి.");recognition=null;};
r.onend=()=>{recognition=null;};r.start();
}catch(e){recognition=null;$("voiceStatus").textContent="మైక్ ప్రారంభం కాలేదు. Chromeలో మైక్రోఫోన్ అనుమతిని పరిశీలించండి.";}
};
$("prevBtn").onclick=()=>{if(index>0){index--;render();}};
$("nextBtn").onclick=()=>{stopRecognition();if(index<items.length-1){index++;render();}else{
const attempted=attempts.filter(Boolean);const avg=attempted.length?Math.round(attempted.reduce((s,x)=>s+x.score,0)/attempted.length):0;const passed=attempted.filter(x=>x.passed).length;
saved.xp+=10+passed;saved.done++;save();
$("complete").querySelector("p").textContent="మీరు "+items.length+" పాఠాల్లో "+attempted.length+" పాఠాలకు వాయిస్ స్కోర్ పొందారు. సగటు స్కోర్: "+avg+"/100. బాగా పలికినవి: "+passed+".";
$("complete").querySelector(".xp-award").textContent="⭐ +"+(10+passed)+" XP  •  "+avg+"/100";show("complete");
}};
$("homeBtn").onclick=()=>{stopRecognition();buildCollections();show("home");};
const drawer=$("profileDrawer"),drawerBackdrop=$("drawerBackdrop"),drawerToggle=$("drawerToggle");function setDrawer(open){if(!drawer||!drawerBackdrop||!drawerToggle)return;drawer.classList.toggle("open",open);drawerBackdrop.classList.toggle("hidden",!open);drawerToggle.setAttribute("aria-expanded",String(open));document.body.classList.toggle("drawer-open",open);}document.addEventListener("click",e=>{if(e.target.closest("#drawerToggle")){setDrawer(!drawer.classList.contains("open"));}else if(e.target.closest("#drawerClose")||e.target.closest("#drawerBackdrop")){setDrawer(false);}else if(e.target.closest("#profileSelect")){/* keep drawer open while choosing */}});document.addEventListener("keydown",e=>{if(e.key==="Escape")setDrawer(false);});save();refreshAdminPanel();buildCollections();applyAppLanguage(localStorage.getItem(LANG_KEY)||"te");
if("serviceWorker"in navigator)window.addEventListener("load",async()=>{try{const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});await registration.update();}catch(error){console.warn("Service worker update failed",error);}});
let promptEvent;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("installBtn").classList.remove("hidden");});$("installBtn").onclick=async()=>{if(promptEvent){promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;$("installBtn").classList.add("hidden");}};
})();
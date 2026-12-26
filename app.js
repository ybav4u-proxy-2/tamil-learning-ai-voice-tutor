(()=>{
const $=id=>document.getElementById(id);let level="beginner",items=[],index=0,pronunciationVisible=false;
const saved=JSON.parse(localStorage.getItem("tutorProgress")||'{"xp":0,"done":0}');
function save(){localStorage.setItem("tutorProgress",JSON.stringify(saved));$("xp").textContent=saved.xp;$("done").textContent=saved.done;}
function show(id){["home","lesson","complete"].forEach(x=>$(x).classList.toggle("hidden",x!==id));window.scrollTo(0,0);}
function card(title,desc,items){const b=document.createElement("button");b.className="course-item";const count=document.createElement("span");count.className="course-count";count.textContent=items.length+" పాఠాలు";const h=document.createElement("b");h.textContent=title;const p=document.createElement("small");p.textContent=desc;b.append(h,p,count);b.onclick=()=>startSet(title,items);return b;}
function buildCollections(){
const root=$("courseCollections");root.replaceChildren();
const levelTitle={beginner:"🌱 Beginner పాఠాలు",intermediate:"🌿 Intermediate పాఠాలు",advanced:"🚀 Advanced పాఠాలు"};
const group=document.createElement("div");group.className="collection-group";const h=document.createElement("h3");h.textContent=levelTitle[level];group.append(h);
TUTOR_LESSONS[level].sets.forEach(s=>group.append(card(s.title,s.subtitle,s.items)));root.append(group);
if(level==="beginner"){
const a=document.createElement("div");a.className="collection-group";const ah=document.createElement("h3");ah.textContent="🔤 తమిళ అక్షరాలు";a.append(ah);
const vowels=TUTOR_COURSE.alphabet.filter(x=>x[2]==="అచ్చులు").map(x=>({ta:x[0],say:x[1],te:"తమిళ అచ్చు",note:"అక్షరాన్ని గమనించి పలకండి."}));
const cons=TUTOR_COURSE.alphabet.filter(x=>x[2]==="హల్లులు").map(x=>({ta:x[0],say:x[1],te:"తమిళ హల్లు",note:"ఈ హల్లును పలికి గుర్తుంచుకోండి."}));
const combos=TUTOR_COURSE.combinations.map(x=>({ta:x[0],say:x[1],te:"உயிர்மெய் కలయిక",note:"హల్లు మరియు అచ్చు కలిసిన రూపం."}));
a.append(card("12 తమిళ అచ్చులు","அ முதல் ஔ వరకు",vowels),card("18 తమిళ హల్లులు","மெய்யெழுத்துகள்",cons),card("உயிர்மெய் కలయికలు","க, கா, கி, கீ మొదలైనవి",combos));root.append(a);
}
const words=document.createElement("div");words.className="collection-group";const wh=document.createElement("h3");wh.textContent="📚 పదజాలం";words.append(wh);
const vocab=TUTOR_COURSE.words.map(x=>({ta:x[0],say:x[1],te:x[2],note:"పదాన్ని వినండి, అర్థాన్ని గుర్తుంచుకోండి."}));words.append(card("రోజువారీ ముఖ్య పదాలు","కుటుంబం, ఇల్లు, ఆహారం, ప్రయాణం",vocab));root.append(words);
const sentences=document.createElement("div");sentences.className="collection-group";const sh=document.createElement("h3");sh.textContent="💬 వాక్యాల సాధన";sentences.append(sh);
["beginner","intermediate","advanced"].forEach(l=>{const arr=TUTOR_COURSE.sentences.filter(x=>x[3]===l).map(x=>({ta:x[0],say:x[1],te:x[2],note:"వాక్యాన్ని ముందుగా వినండి. తర్వాత మీరే పలకండి."}));sentences.append(card(({beginner:"ప్రాథమిక వాక్యాలు",intermediate:"మధ్యస్థ వాక్యాలు",advanced:"ఉన్నత వాక్యాలు"})[l],arr.length+" వాక్యాలు",arr));});root.append(sentences);
}
function startSet(title,list){items=list;index=0;$("activeTitle")&&($("activeTitle").textContent=title);render();show("lesson");}
function render(){const x=items[index];pronunciationVisible=false;$("pronunciation").classList.add("hidden");$("togglePronunciation").setAttribute("aria-expanded","false");$("revealIcon").textContent="👁️";$("revealText").textContent="Show";$("lessonStep").textContent="LESSON • "+(index+1)+" / "+items.length;$("phrase").textContent=x.ta;$("pronunciation").textContent=x.say;$("meaning").textContent=x.te;$("explanation").textContent=x.note;$("progressBar").style.width=((index+1)/items.length*100)+"%";$("prevBtn").disabled=index===0;$("prevBtn").style.opacity=index===0?".45":"1";$("voiceStatus").textContent="తమిళ ఉచ్చారణ వినండి, తర్వాత మీరే పలకండి.";}
document.querySelectorAll(".level").forEach(b=>b.addEventListener("click",()=>{level=b.dataset.level;document.querySelectorAll(".level").forEach(x=>x.classList.toggle("selected",x===b));buildCollections();}));
$("backBtn").onclick=()=>show("home");\n$("togglePronunciation").onclick=()=>{pronunciationVisible=!pronunciationVisible;$("pronunciation").classList.toggle("hidden",!pronunciationVisible);$("togglePronunciation").setAttribute("aria-expanded",String(pronunciationVisible));$("revealIcon").textContent=pronunciationVisible?"🙈":"👁️";$("revealText").textContent=pronunciationVisible?"Hide":"Show";};
$("listenBtn").onclick=async()=>{$("voiceStatus").textContent="🔊 తమిళ ఉచ్చారణ వినిపిస్తోంది…";const ok=await TamilVoiceTutor.speak(items[index].ta);$("voiceStatus").textContent=ok?"ఇప్పుడు మీరు కూడా పలకండి!":"ఈ పరికరంలో తమిళ వాయిస్ అందుబాటులో లేదు. ఫోన్‌లో Tamil Text-to-speech వాయిస్ జోడించండి.";};
$("repeatBtn").onclick=()=>{$("voiceStatus").textContent="మీరు వాక్యాన్ని గట్టిగా పలకండి. మైక్రోఫోన్ ద్వారా ఆటోమేటిక్ స్కోరింగ్ తదుపరి దశలో చేర్చబడుతుంది.";};
$("prevBtn").onclick=()=>{if(index>0){index--;render();}};
$("nextBtn").onclick=()=>{if(index<items.length-1){index++;render();}else{saved.xp+=10;saved.done++;save();show("complete");}};
$("homeBtn").onclick=()=>{buildCollections();show("home");};save();buildCollections();
if("serviceWorker"in navigator)window.addEventListener("load",async()=>{try{const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});await registration.update();}catch(error){console.warn("Service worker update failed",error);}});
let promptEvent;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("installBtn").classList.remove("hidden");});$("installBtn").onclick=async()=>{if(promptEvent){promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;$("installBtn").classList.add("hidden");}};
})();
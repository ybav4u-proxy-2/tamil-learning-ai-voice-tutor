(()=>{
const $=id=>document.getElementById(id);let level="beginner",index=0,items=[];
const saved=JSON.parse(localStorage.getItem("tutorProgress")||'{"xp":0,"done":0}');
function save(){localStorage.setItem("tutorProgress",JSON.stringify(saved));$("xp").textContent=saved.xp;$("done").textContent=saved.done;}
function show(id){["home","lesson","complete"].forEach(x=>$(x).classList.toggle("hidden",x!==id));window.scrollTo(0,0);}
function loadLesson(){const data=window.TUTOR_LESSONS[level];items=data.items;index=0;$("lessonTitle").textContent=data.title;$("lessonSub").textContent=data.subtitle;render();}
function render(){const item=items[index];$("lessonStep").textContent="LESSON • "+(index+1)+" / "+items.length;$("phrase").textContent=item.ta;$("pronunciation").textContent=item.say;$("meaning").textContent=item.te;$("explanation").textContent=item.note;$("progressBar").style.width=((index+1)/items.length*100)+"%";$("prevBtn").disabled=index===0;$("prevBtn").style.opacity=index===0?".45":"1";$("voiceStatus").textContent="తమిళ ఉచ్చారణ వినండి, తర్వాత మీరే పలకండి.";}
document.querySelectorAll(".level").forEach(btn=>btn.addEventListener("click",()=>{level=btn.dataset.level;document.querySelectorAll(".level").forEach(b=>b.classList.toggle("selected",b===btn));const d=TUTOR_LESSONS[level];$("lessonTitle").textContent=d.title;$("lessonSub").textContent=d.subtitle;}));
$("startBtn").onclick=()=>{loadLesson();show("lesson");};
$("backBtn").onclick=()=>show("home");
$("listenBtn").onclick=async()=>{$("voiceStatus").textContent="🔊 తమిళ ఉచ్చారణ వినిపిస్తోంది…";const ok=await TamilVoiceTutor.speak(items[index].ta);$("voiceStatus").textContent=ok?"ఇప్పుడు మీరు కూడా పలకండి!":"ఈ పరికరంలో Tamil voice అందుబాటులో లేదు. ఫోన్ Text-to-speech సెట్టింగ్స్‌లో Tamil voice జోడించండి.";};
$("repeatBtn").onclick=()=>{$("voiceStatus").textContent="మీరు వాక్యాన్ని గట్టిగా పలకండి. ఈ మొదటి వెర్షన్‌లో ఆటోమేటిక్ ఉచ్చారణ స్కోరింగ్ లేదు.";};
$("prevBtn").onclick=()=>{if(index>0){index--;render();}};
$("nextBtn").onclick=()=>{if(index<items.length-1){index++;render();}else{saved.xp+=10;saved.done+=1;save();show("complete");}};
$("homeBtn").onclick=()=>show("home");save();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
let promptEvent;$("installBtn").classList.add("hidden");window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("installBtn").classList.remove("hidden");});$("installBtn").onclick=async()=>{if(promptEvent){promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;$("installBtn").classList.add("hidden");}};
})();
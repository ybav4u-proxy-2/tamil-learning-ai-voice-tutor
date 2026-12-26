(()=> {
const $=id=>document.getElementById(id);
const dialogs={
 greeting:[
  {q:"வணக்கம்! நீங்கள் எப்படி இருக்கிறீர்கள்?",m:"నమస్కారం! మీరు ఎలా ఉన్నారు?",a:["நான் நன்றாக இருக்கிறேன்","நன்றாக இருக்கிறேன்"],hint:"నేను బాగున్నాను"},
  {q:"உங்கள் பெயர் என்ன?",m:"మీ పేరు ఏమిటి?",a:["என் பெயர்","என் பெயர் ரவி"],hint:"నా పేరు …"},
  {q:"நன்றி!",m:"ధన్యవాదాలు!",a:["நன்றி","மிக்க நன்றி"],hint:"ధన్యవాదాలు"}
 ],
 shop:[
  {q:"இதன் விலை எவ்வளவு?",m:"దీని ధర ఎంత?",a:["இதன் விலை எவ்வளவு","விலை எவ்வளவு"],hint:"దీని ధర ఎంత?"},
  {q:"எனக்கு இது வேண்டும்.",m:"నాకు ఇది కావాలి.",a:["எனக்கு இது வேண்டும்","இது வேண்டும்"],hint:"నాకు ఇది కావాలి"},
  {q:"கொஞ்சம் குறைக்க முடியுமா?",m:"కొంచెం తగ్గించగలరా?",a:["கொஞ்சம் குறைக்க முடியுமா","குறைக்க முடியுமா"],hint:"కొంచెం తగ్గించగలరా?"}
 ],
 travel:[
  {q:"பேருந்து நிலையம் எங்கே இருக்கிறது?",m:"బస్ స్టాండ్ ఎక్కడ ఉంది?",a:["பேருந்து நிலையம் எங்கே","நிலையம் எங்கே இருக்கிறது"],hint:"బస్ స్టాండ్ ఎక్కడ ఉంది?"},
  {q:"இந்த பேருந்து சென்னை போகுமா?",m:"ఈ బస్సు చెన్నై వెళ్తుందా?",a:["இந்த பேருந்து சென்னை போகுமா","சென்னை போகுமா"],hint:"ఈ బస్సు చెన్నై వెళ్తుందా?"},
  {q:"எனக்கு ஒரு பயணச்சீட்டு வேண்டும்.",m:"నాకు ఒక టికెట్ కావాలి.",a:["எனக்கு ஒரு பயணச்சீட்டு வேண்டும்","பயணச்சீட்டு வேண்டும்"],hint:"నాకు ఒక టికెట్ కావాలి"}
 ],
 food:[
  {q:"உங்களுக்கு என்ன வேண்டும்?",m:"మీకు ఏమి కావాలి?",a:["எனக்கு தோசை வேண்டும்","தோசை வேண்டும்"],hint:"నాకు దోశ కావాలి"},
  {q:"தண்ணீர் கொடுங்கள், தயவுசெய்து.",m:"దయచేసి నీళ్లు ఇవ్వండి.",a:["தண்ணீர் கொடுங்கள்","தண்ணீர் வேண்டும்"],hint:"నీళ్లు ఇవ్వండి"},
  {q:"சாப்பாடு மிகவும் நன்றாக இருக்கிறது.",m:"భోజనం చాలా బాగుంది.",a:["சாப்பாடு நன்றாக இருக்கிறது","மிகவும் நன்றாக இருக்கிறது"],hint:"భోజనం చాలా బాగుంది"}
 ]
};
let current=0,recognition=null,heard="";
const key=s=>(s||"").toLowerCase().replace(/[\s.,!?;:।]/g,"");
function item(){return dialogs[$("practiceScenario").value][current%dialogs[$("practiceScenario").value].length];}
function render(){const x=item();$("practiceTamil").textContent=x.q;$("practiceMeaning").textContent=x.m;$("practiceAnswer").value="";$("practiceFeedback").textContent="ప్రశ్న వినండి. తర్వాత తమిళంలో సమాధానం చెప్పండి.";$("practiceNext").disabled=false;heard="";}
async function speak(){if(window.NativeVoice&&window.NativeVoice.isNative&&window.NativeVoice.isNative()){try{await window.NativeVoice.speak(item().q);$("practiceFeedback").textContent="తమిళ్ వాయిస్ ప్లే అవుతోంది.";return;}catch(e){$("practiceFeedback").textContent="తమిళ్ వాయిస్ సమస్య: "+(e.message||"TTS పనిచేయలేదు");return;}}if(!("speechSynthesis"in window)){$("practiceFeedback").textContent="ఈ పరికరంలో Text-to-Speech అందుబాటులో లేదు.";return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(item().q);u.lang="ta-IN";u.rate=.82;const v=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith("ta"));if(v)u.voice=v;speechSynthesis.speak(u);}
function check(){const raw=$("practiceAnswer").value||heard;const answer=key(raw);if(!answer){$("practiceFeedback").textContent="ముందుగా మైక్‌తో మాట్లాడండి లేదా సమాధానాన్ని టైప్ చేయండి.";return;}const x=item();const tokens=s=>(s||"").replace(/[.,!?;:।]/g," ").split(/\s+/).filter(t=>t.length>1);const spoken=new Set(tokens(raw));const ok=x.a.some(a=>{const expected=tokens(a);const matched=expected.filter(t=>spoken.has(t)).length;return answer.includes(key(a))||(expected.length>0&&matched/expected.length>=0.5);});$("practiceFeedback").textContent=(ok?"🌟 బాగా చెప్పారు! మీ సమాధానం సరైనదిగా ఉండొచ్చు. ":"మంచి ప్రయత్నం! ఇంకోసారి ప్రయత్నించండి. ")+"మీరు చెప్పింది: "+raw+" | నమూనా సమాధానం: "+x.hint;}
function setupMic(){
if(window.NativeVoice&&window.NativeVoice.isNative&&window.NativeVoice.isNative()){$("micSupport").textContent="Android Tamil Speech Recognition సిద్ధంగా ఉంది.";return;}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){$("micSupport").textContent="ఈ బ్రౌజర్‌లో Speech Recognition లేదు. కింద టైప్ చేయండి.";$("practiceMic").disabled=true;return;}
recognition=new SR();recognition.lang="ta-IN";recognition.interimResults=false;recognition.maxAlternatives=5;recognition.continuous=false;
recognition.onstart=()=>{$("practiceMic").textContent="🎙️ వింటున్నాను…";$("micSupport").textContent="ఇప్పుడు తమిళంలో మాట్లాడండి."};
recognition.onresult=e=>{heard=Array.from(e.results).map(result=>result[0].transcript).join(" ").trim();$("practiceAnswer").value=heard;$("micSupport").textContent=heard?"గుర్తించిన మాటలు: "+heard:"మాటలు స్పష్టంగా గుర్తించబడలేదు. మళ్లీ ప్రయత్నించండి."};
recognition.onerror=e=>{$("micSupport").textContent="మైక్ సమస్య: "+e.error+". టైప్ చేసి కొనసాగించవచ్చు.";};
recognition.onend=()=>{$("practiceMic").textContent="🎙️ మైక్‌తో సమాధానం"};
}
$("practiceScenario").addEventListener("change",()=>{current=0;render();});
$("practiceListen").addEventListener("click",speak);
$("practiceMic").addEventListener("click",async()=>{if(window.NativeVoice&&window.NativeVoice.isNative&&window.NativeVoice.isNative()){try{$("practiceMic").textContent="🎙️ వింటున్నాను…";$("micSupport").textContent="తమిళంలో మాట్లాడండి.";const result=await window.NativeVoice.listen();heard=result||"";if(heard){$("practiceAnswer").value=heard;$("micSupport").textContent="గుర్తించిన మాటలు: "+heard;}else{$("micSupport").textContent="మాటలు గుర్తించబడలేదు. మళ్లీ ప్రయత్నించండి.";}}catch(e){$("micSupport").textContent=e.message||"మైక్రోఫోన్ ప్రారంభం కాలేదు.";}finally{$("practiceMic").textContent="🎙️ మైక్‌తో సమాధానం";}return;}if(recognition){try{recognition.start()}catch(e){$("micSupport").textContent="మైక్రోఫోన్ ఇప్పటికే వింటోంది."}}});
$("practiceCheck").addEventListener("click",check);
$("practiceNext").addEventListener("click",()=>{current++;render();});
setupMic();render();
})();
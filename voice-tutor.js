window.TamilVoiceTutor=(()=>{
let voices=[];
function load(){if(!("speechSynthesis"in window))return;voices=speechSynthesis.getVoices();}
if("speechSynthesis"in window){load();speechSynthesis.onvoiceschanged=load;}
async function speak(text){
if(window.NativeVoice&&window.NativeVoice.isNative&&window.NativeVoice.isNative()){
try{return await window.NativeVoice.speak(text);}catch(e){console.error("Native Tamil TTS failed",e);return false;}
}
return new Promise(resolve=>{if(!("speechSynthesis"in window)){resolve(false);return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="ta-IN";u.rate=.82;const v=voices.find(x=>x.lang.toLowerCase().startsWith("ta"));if(v)u.voice=v;u.onend=()=>resolve(true);u.onerror=()=>resolve(false);speechSynthesis.speak(u);});
}
function listen(text){return speak(text);}
function available(){return (window.NativeVoice&&window.NativeVoice.isNative&&window.NativeVoice.isNative())||("speechSynthesis"in window);}
return {speak,listen,available};
})();
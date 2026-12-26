/* Offline lesson engine: builds rolling daily practice sets from reviewed course material.
   It rearranges and revises known phrases; it does not invent unchecked Tamil grammar. */
(function(){
  "use strict";
  const levels=["beginner","intermediate","advanced"];
  const course=window.TUTOR_COURSE||{};
  const lessons=window.TUTOR_LESSONS||{};
  function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function rng(seed){let x=seed>>>0;return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
  function shuffle(list,seed){const a=list.slice(),r=rng(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function unique(items){const seen=new Set();return items.filter(x=>{if(!x||!x.ta||!x.te)return false;const k=x.ta.trim();if(seen.has(k))return false;seen.add(k);return true;});}
  function toItem(x){return {ta:x.ta,say:x.say||"",te:x.te||x.meaning||"",note:x.note||"వినండి, ఉచ్చరించండి, అర్థాన్ని గుర్తుంచుకోండి."};}
  function buildPool(level){
    const sets=(lessons[level]&&lessons[level].sets)||[];
    let pool=sets.flatMap(s=>s.items||[]).map(toItem);
    if(level==="beginner"){
      pool=pool.concat((course.words||[]).map(x=>({ta:x[0],say:x[1],te:x[2],note:"పదాన్ని వినండి, అర్థాన్ని గుర్తుంచుకోండి."})));
      pool=pool.concat((course.sentences||[]).filter(x=>x[3]==="beginner").map(x=>({ta:x[0],say:x[1],te:x[2],note:"వాక్యాన్ని వినండి, తర్వాత మీరే పలకండి."})));
    } else {
      pool=pool.concat((course.sentences||[]).filter(x=>x[3]===level).map(x=>({ta:x[0],say:x[1],te:x[2],note:"వాక్యాన్ని వినండి, తర్వాత మీరే పలకండి."})));
    }
    return unique(pool);
  }
  function dayNumber(){return Math.floor(Date.now()/86400000);}
  levels.forEach(level=>{
    const target=lessons[level];if(!target||!Array.isArray(target.sets))return;
    const pool=buildPool(level);if(pool.length<2)return;
    for(let d=0;d<365;d++){
      const seed=hash(level+"-"+d+"-tamil-tutor");
      const ordered=shuffle(pool,seed);
      const offset=(d*7)%ordered.length;
      const rotated=ordered.slice(offset).concat(ordered.slice(0,offset));
      const items=rotated.slice(0,Math.min(10,rotated.length));
      target.sets.push({
        title:"రోజువారీ సాధన • Day "+(d+1),
        subtitle:"పదజాలం, వాక్యాలు, వినడం మరియు పునశ్చరణ.",
        items:items.map(toItem),
        generated:true
      });
    }
    const today=dayNumber();
    for(let back=0;back<7;back++){
      const day=today-back;
      const seed=hash(level+"-"+day+"-daily-tamil-tutor");
      const ordered=shuffle(pool,seed);
      const offset=((day%pool.length)+pool.length)%pool.length;
      const rotated=ordered.slice(offset).concat(ordered.slice(0,offset));
      target.sets.push({
        title:back===0?"⭐ ఈరోజు కొత్త సాధన":"📅 గత రోజు సాధన • "+back,
        subtitle:"రోజువారీ పదజాలం, వాక్యాలు, వినడం మరియు పునశ్చరణ.",
        items:rotated.slice(0,Math.min(10,rotated.length)).map(toItem),
        generated:true
      });
    }
  });
  window.TUTOR_LESSON_ENGINE={version:1,mode:"offline-reviewed-content",dailyLessons:"continuous",
    getInfo:function(){return {mode:"offline",dailyLessons:365,levels:levels.slice(),note:"రోజువారీ పాఠాలు ధృవీకరించిన పదాలు/వాక్యాలను కొత్త క్రమంలో సాధన చేయిస్తాయి."};}};
})();
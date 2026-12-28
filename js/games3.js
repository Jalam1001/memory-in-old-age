/* v0.3 games: Faces and Names, Split Attention, Mini Sudoku */
(function(){
const {$, $$, el, shuffle, sample} = U;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* ======================= FACES AND NAMES ======================= */
const FN_LEVELS={easy:{n:4,mode:"choice",choices:3},medium:{n:8,mode:"choice",choices:4},hard:{n:12,mode:"type",choices:0}};
const FN_NAMES=["Mary","John","Priya","David","Asha","Robert","Linda","Carlos","Mei","Ahmed","Susan","Raj","Helen","George","Fatima","Peter","Anita","James","Rosa","William","Lakshmi","Thomas","Grace","Samuel"];
const FN_CUES=["plays the violin","grows tomatoes","walks a small dog","bakes bread every Sunday","paints landscapes","sings in a choir","collects old stamps","rides a bicycle to the market","teaches yoga","knits warm scarves","plays chess in the park","loves watching birds","repairs old clocks","writes poems","keeps bees","runs the library book club","makes pottery","coaches the school cricket team","grows roses","plays the tabla","takes photos of trains","bakes lemon cake","volunteers at the animal shelter","plays the piano"];
const FN_SKINS=["#F8D9C4","#F1C6A5","#E0AC7E","#C68A5B","#A86B43","#8D5524","#6B3E22","#4E2C1A"];
const FN_HAIRC=["#1E1A1A","#3B2618","#6B4226","#A8652A","#D9B36A","#9A9A9A","#E6E6E6","#B5451B"];
const FN_BGS=["#DDEFF7","#FBE3D0","#E3F1DF","#F3E3F5","#FFF1C9","#E0E7FA"];
const FN_SHIRTS=["#5B2A86","#127C77","#E4572E","#2457C5","#2E8B4E","#B5451B","#7B48A8"];
function fnRand(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function fnPick(r,a){return a[Math.floor(r()*a.length)];}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);const cl=x=>Math.max(0,Math.min(255,x));const r=cl((n>>16)+amt),g=cl(((n>>8)&255)+amt),b=cl((n&255)+amt);return "#"+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1);}
// Draws an original illustrated face from a seeded set of features.
function fnFace(seed){
  const r=fnRand(seed);
  const skin=fnPick(r,FN_SKINS), bg=fnPick(r,FN_BGS), shirt=fnPick(r,FN_SHIRTS);
  const older=r()<0.55;
  let hairC=fnPick(r,FN_HAIRC); if(older&&r()<0.6) hairC=fnPick(r,["#9A9A9A","#E6E6E6","#BDBDBD"]);
  const style=fnPick(r,["short","short","bob","long","bun","curly","bald","side","wavy"]);
  const glasses=fnPick(r,["none","none","round","square","half"]);
  const beard=fnPick(r,["none","none","none","moustache","full","stubble"]);
  const brows=fnPick(r,["flat","arched","thick"]);
  const smile=r()<0.75, blush=r()<0.5, earrings=r()<0.3;
  const dark=shade(skin,-70);
  let h=`<rect width="200" height="220" rx="18" fill="${bg}"/>`;
  if(style==="long"||style==="wavy") h+=`<path d="M38 100 Q34 30 100 26 Q166 30 162 100 L168 190 L140 190 L142 110 L58 110 L60 190 L32 190 Z" fill="${hairC}"/>`;
  if(style==="bob") h+=`<path d="M40 105 Q36 30 100 26 Q164 30 160 105 L160 150 Q150 156 142 146 L142 100 L58 100 L58 146 Q50 156 40 150 Z" fill="${hairC}"/>`;
  h+=`<path d="M30 220 Q40 178 100 172 Q160 178 170 220 Z" fill="${shirt}"/>`;
  h+=`<rect x="86" y="140" width="28" height="40" rx="10" fill="${shade(skin,-18)}"/>`;
  h+=`<ellipse cx="47" cy="108" rx="10" ry="14" fill="${skin}"/><ellipse cx="153" cy="108" rx="10" ry="14" fill="${skin}"/>`;
  if(earrings) h+=`<circle cx="47" cy="122" r="4" fill="#F2C230"/><circle cx="153" cy="122" r="4" fill="#F2C230"/>`;
  h+=`<ellipse cx="100" cy="104" rx="54" ry="62" fill="${skin}"/>`;
  if(style==="short") h+=`<path d="M46 96 Q44 40 100 38 Q156 40 154 96 Q146 66 100 64 Q56 66 46 96Z" fill="${hairC}"/>`;
  if(style==="side") h+=`<path d="M46 98 Q42 40 100 38 Q158 40 154 92 Q150 60 112 60 Q90 78 60 74 Q50 84 46 98Z" fill="${hairC}"/>`;
  if(style==="bob"||style==="long") h+=`<path d="M45 100 Q42 38 100 36 Q158 38 155 100 Q150 62 124 60 Q100 76 76 60 Q50 62 45 100Z" fill="${hairC}"/>`;
  if(style==="wavy") h+=`<path d="M44 100 Q40 38 100 36 Q160 38 156 100 Q150 66 132 70 Q118 56 100 68 Q82 56 68 70 Q50 66 44 100Z" fill="${hairC}"/>`;
  if(style==="bun") h+=`<circle cx="100" cy="34" r="17" fill="${hairC}"/><path d="M46 98 Q44 40 100 38 Q156 40 154 98 Q146 64 100 62 Q54 64 46 98Z" fill="${hairC}"/>`;
  if(style==="curly"){for(let i=0;i<11;i++){const a=Math.PI*(1.05+0.9*i/10);const cx=100+60*Math.cos(a),cy=104+66*Math.sin(a);h+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="15" fill="${hairC}"/>`;} h+=`<circle cx="100" cy="40" r="16" fill="${hairC}"/>`;}
  if(style==="bald") h+=`<path d="M48 104 Q44 80 54 70 Q50 92 54 108Z" fill="${hairC}"/><path d="M152 104 Q156 80 146 70 Q150 92 146 108Z" fill="${hairC}"/>`;
  if(beard==="full") h+=`<path d="M52 104 Q54 168 100 172 Q146 168 148 104 Q142 146 100 150 Q58 146 52 104Z" fill="${hairC}"/>`;
  if(beard==="stubble") h+=`<path d="M54 112 Q58 164 100 168 Q142 164 146 112 Q140 146 100 150 Q60 146 54 112Z" fill="${hairC}" opacity=".35"/>`;
  const bw=brows==="thick"?6:3.5, by=brows==="arched"?-4:0;
  h+=`<path d="M66 86 Q78 ${80+by} 90 86" stroke="${shade(hairC,-10)}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  h+=`<path d="M110 86 Q122 ${80+by} 134 86" stroke="${shade(hairC,-10)}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  h+=`<ellipse cx="79" cy="100" rx="9" ry="6.5" fill="#fff"/><ellipse cx="121" cy="100" rx="9" ry="6.5" fill="#fff"/>`;
  h+=`<circle cx="80" cy="100" r="4.2" fill="${dark}"/><circle cx="120" cy="100" r="4.2" fill="${dark}"/>`;
  h+=`<circle cx="81.5" cy="98.5" r="1.4" fill="#fff"/><circle cx="121.5" cy="98.5" r="1.4" fill="#fff"/>`;
  if(glasses==="round") h+=`<circle cx="79" cy="100" r="15" fill="none" stroke="#2A1B3D" stroke-width="3"/><circle cx="121" cy="100" r="15" fill="none" stroke="#2A1B3D" stroke-width="3"/><path d="M94 100 L106 100 M64 98 L50 94 M136 98 L150 94" stroke="#2A1B3D" stroke-width="3"/>`;
  if(glasses==="square") h+=`<rect x="63" y="88" width="32" height="24" rx="5" fill="none" stroke="#3B2618" stroke-width="3"/><rect x="105" y="88" width="32" height="24" rx="5" fill="none" stroke="#3B2618" stroke-width="3"/><path d="M95 99 L105 99 M63 96 L50 92 M137 96 L150 92" stroke="#3B2618" stroke-width="3"/>`;
  if(glasses==="half") h+=`<path d="M64 96 L94 96 L93 108 Q79 114 65 108Z" fill="none" stroke="#5B2A86" stroke-width="3"/><path d="M106 96 L136 96 L135 108 Q121 114 107 108Z" fill="none" stroke="#5B2A86" stroke-width="3"/><path d="M94 98 L106 98" stroke="#5B2A86" stroke-width="3"/>`;
  h+=`<path d="M100 104 Q94 122 100 126 Q106 126 104 120" stroke="${shade(skin,-45)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if(blush) h+=`<ellipse cx="66" cy="122" rx="9" ry="5" fill="#E58A8A" opacity=".45"/><ellipse cx="134" cy="122" rx="9" ry="5" fill="#E58A8A" opacity=".45"/>`;
  h+=smile?`<path d="M82 136 Q100 152 118 136" stroke="#8E3B3B" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<path d="M84 140 Q100 136 116 140" stroke="#8E3B3B" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if(beard==="moustache"||beard==="full") h+=`<path d="M80 132 Q90 126 100 132 Q110 126 120 132 Q110 138 100 135 Q90 138 80 132Z" fill="${hairC}"/>`;
  if(older) h+=`<path d="M70 76 Q100 70 130 76 M72 70 Q100 64 128 70" stroke="${shade(skin,-35)}" stroke-width="1.8" fill="none" opacity=".6"/><path d="M62 112 Q58 118 63 124 M138 112 Q142 118 137 124" stroke="${shade(skin,-35)}" stroke-width="1.8" fill="none" opacity=".6"/>`;
  return `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrated face">${h}</svg>`;
}
window.__fnFace=fnFace;

let fn=null;
function fnLevel(){return $("#fn-level").value;}
function fnNewPeople(n){
  const names=sample(FN_NAMES,n), cues=sample(FN_CUES,n), people=[], seen=new Set();
  for(let i=0;i<n;i++){let seed; do{seed=Math.floor(Math.random()*1e9)+1;}while(seen.has(seed)); seen.add(seed);
    people.push({name:names[i],cue:cues[i],seed});}
  return people;
}
function fnStart(){
  const lv=fnLevel(), L=FN_LEVELS[lv];
  fn={lv,L,people:fnNewPeople(L.n),i:0,phase:"study",imm:0,del:0,order:[],qi:0,answered:false};
  $("#fn-result").innerHTML=""; Sound.click(); fnStudy();
}
function fnStudy(){
  const p=fn.people[fn.i], box=$("#fn-area");
  box.innerHTML=`<p class="fn-step">Study · face ${fn.i+1} of ${fn.people.length}</p>
   <div class="fn-card"><div class="fn-face">${fnFace(p.seed)}</div><p class="fn-name">${esc(p.name)}</p><p class="fn-cue">${esc(cap(p.cue))}</p></div>
   <p class="small muted" style="text-align:center">Tip: link the name to the face and the cue — for example, picture ${esc(p.name)} ${esc(p.cue)}.</p>
   <div class="btn-row" style="justify-content:center"><button class="btn ghost" id="fn-prev" ${fn.i===0?"disabled":""}>← Previous</button>
   <button class="btn ghost" id="fn-all">🖼 See all faces</button>
   ${fn.i<fn.people.length-1?`<button class="btn" id="fn-next">Next face →</button>`:`<button class="btn teal" id="fn-torecall">✅ I'm ready — start recall</button>`}</div>`;
  $("#fn-prev").onclick=()=>{if(fn.i>0){fn.i--;Sound.click();fnStudy();}};
  if($("#fn-next")) $("#fn-next").onclick=()=>{fn.i++;Sound.click();fnStudy();};
  $("#fn-all").onclick=fnGallery;
  if($("#fn-torecall")) $("#fn-torecall").onclick=()=>fnBeginQuiz("immediate");
}
function fnGallery(){
  $("#fn-area").innerHTML=`<p class="fn-step">Study · all faces</p><div class="fn-gallery">${fn.people.map(p=>`<div class="fn-mini"><div class="fn-face">${fnFace(p.seed)}</div><strong>${esc(p.name)}</strong><span>${esc(p.cue)}</span></div>`).join("")}</div>
   <div class="btn-row" style="justify-content:center"><button class="btn ghost" id="fn-back">← Back to one at a time</button><button class="btn teal" id="fn-torecall">✅ I'm ready — start recall</button></div>`;
  $("#fn-back").onclick=()=>{Sound.click();fnStudy();};
  $("#fn-torecall").onclick=()=>fnBeginQuiz("immediate");
}
function fnBeginQuiz(phase){fn.phase=phase;fn.order=shuffle(fn.people.map((_,i)=>i));fn.qi=0;fn.answered=false;Sound.click();fnAsk();}
function fnAsk(){
  const p=fn.people[fn.order[fn.qi]], box=$("#fn-area"), L=fn.L;
  const label=fn.phase==="immediate"?"Recall · right after studying":"Delayed recall · after the break";
  let answerUI;
  if(L.mode==="choice"){
    const others=sample(fn.people.filter(x=>x!==p).map(x=>x.name),L.choices-1);
    const opts=shuffle([p.name,...others]);
    answerUI=`<div class="fn-choices" role="group" aria-label="Choose the name">${opts.map(o=>`<button type="button" data-name="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  }else{
    answerUI=`<form class="fn-type" id="fn-form" autocomplete="off"><label for="fn-input" style="position:absolute;left:-999px">Type the name</label><input type="text" id="fn-input" placeholder="Type the name" autocapitalize="words" spellcheck="false"><button class="btn teal" type="submit">Check</button></form>`;
  }
  box.innerHTML=`<p class="fn-step">${label} · ${fn.qi+1} of ${fn.people.length}</p>
   <div class="fn-card"><div class="fn-face">${fnFace(p.seed)}</div><p class="fn-cue">Who is this?</p>${answerUI}<p class="fn-feedback" id="fn-fb" aria-live="polite"></p></div>
   <div class="btn-row" style="justify-content:center" id="fn-nextrow"></div>`;
  fn.answered=false;
  if(L.mode==="choice") $$(".fn-choices button",box).forEach(b=>b.onclick=()=>fnAnswer(b.dataset.name,b));
  else $("#fn-form").onsubmit=e=>{e.preventDefault();const v=$("#fn-input").value;if(!v.trim()){toast("Please type a name");return;}fnAnswer(v,null);};
}
function fnNorm(s){return String(s).toLowerCase().normalize("NFKD").replace(/[^a-z]/g,"");}
function fnAnswer(given,btn){
  if(fn.answered) return; fn.answered=true;
  const p=fn.people[fn.order[fn.qi]];
  const ok=fnNorm(given)===fnNorm(p.name);
  if(ok){if(fn.phase==="immediate")fn.imm++;else fn.del++;Sound.correct();}else Sound.wrong();
  if(btn){btn.classList.add(ok?"good":"bad"); if(!ok) $$(".fn-choices button").forEach(b=>{if(b.dataset.name===p.name)b.classList.add("good");});}
  $$(".fn-choices button").forEach(b=>b.disabled=true);
  if($("#fn-input")){$("#fn-input").disabled=true;$("#fn-form button").disabled=true;}
  const fb=$("#fn-fb"); fb.className="fn-feedback "+(ok?"good":"bad");
  fb.textContent=ok?`✓ Yes — ${p.name}, who ${p.cue}.`:`✗ This is ${p.name}, who ${p.cue}.`;
  const last=fn.qi===fn.people.length-1;
  const nb=el("button",{class:"btn",type:"button"},last?(fn.phase==="immediate"?"Continue to a short break →":"See my results →"):"Next face →");
  nb.onclick=()=>{fn.qi++; if(fn.qi<fn.people.length) fnAsk(); else if(fn.phase==="immediate") fnFiller(); else fnFinish();};
  $("#fn-nextrow").appendChild(nb); try{nb.focus({preventScroll:true});}catch(e){}
}
function fnFiller(){
  fn.phase="filler";
  const size=6; let next=1;
  const nums=shuffle([1,2,3,4,5,6]);
  $("#fn-area").innerHTML=`<p class="fn-step">Short break</p>
   <div class="callout"><strong>A short break before the second round.</strong> Tap the numbers in order, from 1 to 6. Take your time. This little pause means the next round checks what you remember after a delay — closer to remembering a name later in the day.</div>
   <div class="fn-filler" id="fn-filler">${nums.map(n=>`<button type="button" data-n="${n}">${n}</button>`).join("")}</div>
   <p class="fn-feedback" id="fn-fb" style="text-align:center" aria-live="polite">Next: 1</p>
   <div class="btn-row" style="justify-content:center"><button class="btn ghost" id="fn-skip">Skip the break →</button></div>`;
  $$("#fn-filler button").forEach(b=>b.onclick=()=>{
    if(+b.dataset.n===next){b.classList.add("ok");b.disabled=true;Sound.click();next++;
      if(next>size){$("#fn-fb").textContent="✓ Nicely done!";Sound.correct();setTimeout(()=>fnBeginQuiz("delayed"),900);}
      else $("#fn-fb").textContent="Next: "+next;}
    else{Sound.wrong();$("#fn-fb").textContent=`That's ${b.dataset.n} — look for ${next}.`;}
  });
  $("#fn-skip").onclick=()=>fnBeginQuiz("delayed");
}
function fnFinish(){
  const n=fn.people.length, ip=Math.round(100*fn.imm/n), dp=Math.round(100*fn.del/n);
  const score=Math.round((ip+dp)/2);
  Sound.win();
  Store.log("game.faces",{score,label:`${cap(fn.lv)} · ${n} faces · right after ${fn.imm}/${n} · after the break ${fn.del}/${n}`});
  Store.best("faces_"+fn.lv,score);
  $("#fn-area").innerHTML=`<p class="fn-step">Finished</p><div class="fn-gallery">${fn.people.map(p=>`<div class="fn-mini"><div class="fn-face">${fnFace(p.seed)}</div><strong>${esc(p.name)}</strong><span>${esc(p.cue)}</span></div>`).join("")}</div>`;
  $("#fn-result").innerHTML=`<div class="result"><h3 style="margin-top:0">🙂 Your results</h3>
   <p><strong>Right after studying:</strong> ${fn.imm} of ${n} names (${ip}%).<br><strong>After the short break:</strong> ${fn.del} of ${n} names (${dp}%).</p>
   <p>Your overall score is the average of the two: <strong>${score}%</strong>. Remembering fewer names after the break is normal — names fade quickly unless we meet them again. Saved to My progress.</p>
   <button class="btn" id="fn-again">▶ Play again with new faces</button></div>`;
  $("#fn-again").onclick=fnStart;
}
$("#fn-start").onclick=fnStart;
$("#fn-level").value=Store.get("faces.level","easy");
if(!FN_LEVELS[$("#fn-level").value]) $("#fn-level").value="easy";
$("#fn-level").onchange=()=>Store.set("faces.level",fnLevel());
$("#fn-area").innerHTML=`<p class="muted">Press <strong>Start</strong> to meet some new faces. There is no timer — look at each face for as long as you like.</p>`;

/* ======================= SPLIT ATTENTION ======================= */
const SA_LEVELS={
  easy:{trials:8,start:1500,distractors:0,min:500},
  medium:{trials:10,start:1000,distractors:3,min:250},
  hard:{trials:12,start:700,distractors:6,min:120}
};
const SA_POS=[[50,11],[77.6,22.4],[89,50],[77.6,77.6],[50,89],[22.4,77.6],[11,50],[22.4,22.4]];
const SA_DIR=["top","top right","right","bottom right","bottom","bottom left","left","top left"];
function carSVG(){return `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M14 44 L22 26 Q26 18 36 18 L80 18 Q90 18 96 27 L106 44 Q114 45 114 52 L114 56 Q114 60 108 60 L12 60 Q6 60 6 54 L6 50 Q6 45 14 44Z" fill="#E4572E" stroke="#2A1B3D" stroke-width="3"/><path d="M30 40 L36 25 L60 25 L60 40Z M66 40 L66 25 L80 25 L92 40Z" fill="#DDEFF7" stroke="#2A1B3D" stroke-width="2"/><circle cx="32" cy="60" r="9" fill="#2A1B3D"/><circle cx="90" cy="60" r="9" fill="#2A1B3D"/><circle cx="32" cy="60" r="3.5" fill="#ccc"/><circle cx="90" cy="60" r="3.5" fill="#ccc"/></svg>`;}
function truckSVG(){return `<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="6" y="16" width="66" height="42" rx="3" fill="#2457C5" stroke="#2A1B3D" stroke-width="3"/><path d="M74 28 L96 28 Q102 28 106 36 L112 46 L112 58 L74 58Z" fill="#1FA39C" stroke="#2A1B3D" stroke-width="3"/><path d="M80 33 L94 33 L102 45 L80 45Z" fill="#DDEFF7" stroke="#2A1B3D" stroke-width="2"/><circle cx="28" cy="60" r="9" fill="#2A1B3D"/><circle cx="94" cy="60" r="9" fill="#2A1B3D"/><circle cx="28" cy="60" r="3.5" fill="#ccc"/><circle cx="94" cy="60" r="3.5" fill="#ccc"/></svg>`;}
function signSVG(){return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3 L57 30 L30 57 L3 30Z" fill="#F2C230" stroke="#2A1B3D" stroke-width="4"/><rect x="27" y="15" width="6" height="20" rx="2" fill="#2A1B3D"/><circle cx="30" cy="43" r="3.5" fill="#2A1B3D"/></svg>`;}
function distractorSVG(){return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6 L55 52 L5 52Z" fill="#C9B8D8" stroke="#2A1B3D" stroke-width="4"/></svg>`;}
let sa=null, saTimers=[];
function saClearTimers(){saTimers.forEach(clearTimeout);saTimers=[];}
function saField(html){$("#sa-field").innerHTML=html;}
function saStart(){
  saClearTimers();
  const lv=$("#sa-level").value, L=SA_LEVELS[lv]||SA_LEVELS.easy;
  sa={lv,L,trial:0,ms:L.start,correct:0,vehOk:0,posOk:0,fastest:null,answer:null,pick:{veh:null,pos:null},locked:false};
  $("#sa-result").innerHTML=""; $("#sa-answer").innerHTML="";
  Sound.click(); try{$("#sa-field").scrollIntoView({behavior:"smooth",block:"center"});}catch(e){} saNextTrial();
}
function saUpdateHud(){if(!sa)return;$("#sa-trial").textContent=`Picture ${Math.min(sa.trial+1,sa.L.trials)} of ${sa.L.trials}`;$("#sa-speed").textContent=`Shown for ${(sa.ms/1000).toFixed(2)} s`;}
function saNextTrial(){
  if(sa.trial>=sa.L.trials){saFinish();return;}
  sa.pick={veh:null,pos:null}; sa.locked=false; $("#sa-answer").innerHTML="";
  const veh=Math.random()<0.5?"car":"truck"; const pos=Math.floor(Math.random()*8);
  const others=shuffle([0,1,2,3,4,5,6,7].filter(i=>i!==pos)).slice(0,sa.L.distractors);
  sa.answer={veh,pos,others};
  saUpdateHud();
  saField(`<div class="sa-center"><span class="plus">+</span></div>`);
  $("#sa-msg").textContent="Get ready… look at the + in the middle.";
  saTimers.push(setTimeout(()=>{
    let h=`<div class="sa-center">${veh==="car"?carSVG():truckSVG()}</div>`;
    h+=`<div class="sa-obj" style="left:${SA_POS[pos][0]}%;top:${SA_POS[pos][1]}%">${signSVG()}</div>`;
    others.forEach(i=>{h+=`<div class="sa-obj" style="left:${SA_POS[i][0]}%;top:${SA_POS[i][1]}%">${distractorSVG()}</div>`;});
    saField(h); Sound.beep();
    saTimers.push(setTimeout(()=>{
      saField(`<div class="sa-mask" aria-hidden="true"></div>`);
      saTimers.push(setTimeout(()=>{saField("");saAsk();},350));
    },sa.ms));
  },1100));
}
function saAsk(){
  $("#sa-msg").textContent="Now answer both questions. Take as long as you like.";
  saField(SA_POS.map((p,i)=>`<button type="button" class="sa-pos" data-pos="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Sign at the ${SA_DIR[i]}"></button>`).join(""));
  $("#sa-answer").innerHTML=`<p class="sa-q">1. Which vehicle was in the middle?</p>
   <div class="sa-veh"><button type="button" data-veh="car" aria-label="Car">${carSVG()}Car</button><button type="button" data-veh="truck" aria-label="Truck">${truckSVG()}Truck</button></div>
   <p class="sa-q">2. Where was the yellow ◆ sign? Tap that spot in the picture above.</p>
   <div class="btn-row" style="justify-content:center"><button class="btn teal" id="sa-submit" disabled>✔ Check my answer</button></div>
   <p class="sa-msg" id="sa-fb" aria-live="polite"></p>`;
  $$("#sa-answer [data-veh]").forEach(b=>b.onclick=()=>{if(sa.locked)return;sa.pick.veh=b.dataset.veh;$$("#sa-answer [data-veh]").forEach(x=>x.classList.toggle("sel",x===b));Sound.click();saReady();});
  $$("#sa-field .sa-pos").forEach(b=>b.onclick=()=>{if(sa.locked)return;sa.pick.pos=+b.dataset.pos;$$("#sa-field .sa-pos").forEach(x=>x.classList.toggle("sel",x===b));Sound.click();saReady();});
  $("#sa-submit").onclick=saSubmit;
}
function saReady(){$("#sa-submit").disabled=!(sa.pick.veh&&sa.pick.pos!==null);}
function saSubmit(){
  if(sa.locked||!sa.pick.veh||sa.pick.pos===null) return; sa.locked=true;
  const a=sa.answer, vOk=sa.pick.veh===a.veh, pOk=sa.pick.pos===a.pos, ok=vOk&&pOk;
  $$("#sa-answer [data-veh]").forEach(b=>{if(b.dataset.veh===a.veh)b.classList.add("good");else if(b.classList.contains("sel"))b.classList.add("bad");});
  $$("#sa-field .sa-pos").forEach(b=>{const i=+b.dataset.pos;b.disabled=true;if(i===a.pos){b.classList.add("answer");b.innerHTML=signSVG();}else if(i===sa.pick.pos)b.classList.add("wrongpick");});
  if(vOk)sa.vehOk++; if(pOk)sa.posOk++;
  const shown=sa.ms;
  if(ok){sa.correct++;Sound.correct();sa.fastest=sa.fastest===null?shown:Math.min(sa.fastest,shown);sa.ms=Math.max(sa.L.min,Math.round(sa.ms*0.8));}
  else{Sound.wrong();sa.ms=Math.min(2500,Math.round(sa.ms*1.3));}
  $("#sa-submit").disabled=true;
  $("#sa-fb").textContent=(ok?"✓ Both right! ":`✗ It was a ${a.veh}, and the sign was at the ${SA_DIR[a.pos]}. `)+(ok?"The next picture will be a little quicker.":"The next picture will stay a little longer.");
  sa.trial++;
  const nb=el("button",{class:"btn",type:"button",id:"sa-next"},sa.trial>=sa.L.trials?"See my results →":"Next picture →");
  nb.onclick=()=>{saClearTimers();saNextTrial();};
  $("#sa-answer .btn-row").appendChild(nb); try{nb.focus({preventScroll:true});}catch(e){}
}
function saFinish(){
  const t=sa.L.trials, pct=Math.round(100*sa.correct/t);
  Sound.win();
  const fast=sa.fastest===null?"none yet":(sa.fastest/1000).toFixed(2)+" s";
  Store.log("game.split",{score:pct,label:`${cap(sa.lv)} · ${sa.correct}/${t} both right (${pct}%) · shortest correct ${fast}`});
  Store.best("split_"+sa.lv,pct);
  saField(`<div class="sa-center"><span class="plus">✓</span></div>`);
  $("#sa-msg").textContent="Round finished."; $("#sa-trial").textContent=`${t} of ${t} pictures`;
  $("#sa-answer").innerHTML="";
  $("#sa-result").innerHTML=`<div class="result"><h3 style="margin-top:0">⚡ Your results</h3>
   <p>You got <strong>both</strong> answers right on <strong>${sa.correct} of ${t}</strong> pictures (${pct}%).<br>
   Vehicle right: ${sa.vehOk} of ${t}. Sign location right: ${sa.posOk} of ${t}.<br>
   Shortest flash you answered correctly: <strong>${fast}</strong>.</p>
   <p>The score is the percentage of pictures where you named the vehicle <em>and</em> found the sign. The flash gets shorter after a correct answer and longer after a mistake, so it settles near the speed that suits you. Saved to My progress.</p>
   <button class="btn" id="sa-again">▶ Play again</button></div>`;
  $("#sa-again").onclick=saStart;
  sa=null;
}
$("#sa-start").onclick=saStart;
$("#sa-level").value=Store.get("split.level","easy");
if(!SA_LEVELS[$("#sa-level").value]) $("#sa-level").value="easy";
$("#sa-level").onchange=()=>Store.set("split.level",$("#sa-level").value);
// expose current answer for automated testing only
window.__saAnswer=()=>sa&&sa.answer;

/* ======================= MINI SUDOKU ======================= */
const SDK={4:{br:2,bc:2},6:{br:2,bc:3},9:{br:3,bc:3}};
const SDK_CLUES={4:{easy:10,medium:8,hard:7},6:{easy:22,medium:18,hard:15},9:{easy:42,medium:36,hard:30}};
function sdkOk(g,n,i,v){const {br,bc}=SDK[n];const r=Math.floor(i/n),c=i%n;
  for(let k=0;k<n;k++){if(g[r*n+k]===v||g[k*n+c]===v)return false;}
  const r0=Math.floor(r/br)*br,c0=Math.floor(c/bc)*bc;
  for(let rr=r0;rr<r0+br;rr++)for(let cc=c0;cc<c0+bc;cc++)if(g[rr*n+cc]===v)return false;
  return true;}
function sdkFill(n){const g=new Array(n*n).fill(0);
  (function go(i){if(i===n*n)return true;for(const v of shuffle([...Array(n)].map((_,k)=>k+1))){if(sdkOk(g,n,i,v)){g[i]=v;if(go(i+1))return true;g[i]=0;}}return false;})(0);
  return g;}
function sdkCount(grid,n,limit=2){const g=grid.slice();let count=0;
  (function go(){let best=-1,bestOpts=null;
    for(let i=0;i<n*n;i++){if(g[i])continue;const opts=[];for(let v=1;v<=n;v++)if(sdkOk(g,n,i,v))opts.push(v);if(!opts.length)return;if(!bestOpts||opts.length<bestOpts.length){best=i;bestOpts=opts;if(opts.length===1)break;}}
    if(best<0){count++;return;}
    for(const v of bestOpts){g[best]=v;go();g[best]=0;if(count>=limit)return;}
  })();
  return count;}
function sdkGenerate(n,clues){
  const sol=sdkFill(n); const p=sol.slice();
  const order=shuffle([...Array(n*n)].map((_,i)=>i));
  let left=n*n;
  for(const i of order){if(left<=clues)break;const keep=p[i];p[i]=0;if(sdkCount(p,n,2)!==1)p[i]=keep;else left--;}
  return {puzzle:p,solution:sol};
}
window.__sdk={generate:sdkGenerate,count:sdkCount};
let sdk=null;
const SDK_KEY="sudoku.save";
function sdkSave(){if(!sdk)return;Store.set(SDK_KEY,{n:sdk.n,diff:sdk.diff,puzzle:sdk.puzzle,solution:sdk.solution,grid:sdk.grid,hinted:sdk.hinted,done:sdk.done,undo:sdk.undo.slice(-200)});}
function sdkNew(){
  const n=+$("#sdk-size").value, diff=$("#sdk-diff").value;
  $("#sdk-status").textContent="Making a puzzle…";
  setTimeout(()=>{const {puzzle,solution}=sdkGenerate(n,SDK_CLUES[n][diff]);
    sdk={n,diff,puzzle,solution,grid:puzzle.slice(),hinted:[],done:false,undo:[],sel:-1,showBad:false};
    $("#sdk-result").innerHTML=""; sdkSave(); sdkRender(); Sound.click();},20);
}
function sdkRestore(){const s=Store.get(SDK_KEY,null);
  if(s&&Array.isArray(s.puzzle)&&Array.isArray(s.solution)&&Array.isArray(s.grid)&&SDK[s.n]&&s.grid.length===s.n*s.n){
    sdk=Object.assign({hinted:[],undo:[],done:false,diff:"easy"},s,{sel:-1,showBad:false});
    $("#sdk-size").value=String(s.n); if(SDK_CLUES[s.n][sdk.diff]) $("#sdk-diff").value=sdk.diff;
    sdkRender(); if(!sdk.done&&sdk.grid.some((v,i)=>v!==sdk.puzzle[i])) $("#sdk-status").textContent+=" · continued your saved puzzle";
    if(sdk.done) sdkShowDone(false);
    return true;}
  return false;}
function sdkRender(){
  const n=sdk.n,{br,bc}=SDK[n]; const g=$("#sdk-grid");
  g.style.setProperty("--n",n); g.innerHTML="";
  g.setAttribute("aria-label",n+" by "+n+" Sudoku");
  for(let i=0;i<n*n;i++){const r=Math.floor(i/n),c=i%n;
    const b=el("button",{type:"button",class:"sdk-cell","data-i":i});
    if((c+1)%bc===0&&c!==n-1)b.classList.add("br");
    if((r+1)%br===0&&r!==n-1)b.classList.add("bb");
    if(sdk.puzzle[i])b.classList.add("given");
    b.onclick=()=>{sdk.sel=i;Sound.click();sdkPaint();};
    g.appendChild(b);}
  const pad=$("#sdk-pad"); pad.innerHTML="";
  for(let v=1;v<=n;v++){const b=el("button",{type:"button","data-v":v},String(v));b.onclick=()=>sdkEnter(v);pad.appendChild(b);}
  const e=el("button",{type:"button",class:"erase"},"⌫ Erase");e.onclick=()=>sdkEnter(0);pad.appendChild(e);
  sdkPaint();
}
function sdkConflicts(){const n=sdk.n,bad=new Set();
  for(let i=0;i<n*n;i++){const v=sdk.grid[i];if(!v)continue;sdk.grid[i]=0;if(!sdkOk(sdk.grid,n,i,v))bad.add(i);sdk.grid[i]=v;}
  return bad;}
function sdkPaint(){
  if(!sdk)return; const n=sdk.n,{br,bc}=SDK[n]; const bad=sdk.showBad?sdkConflicts():new Set();
  const selV=sdk.sel>=0?sdk.grid[sdk.sel]:0;
  $$("#sdk-grid .sdk-cell").forEach(b=>{const i=+b.dataset.i;const r=Math.floor(i/n),c=i%n;
    b.textContent=sdk.grid[i]||"";
    b.classList.toggle("hinted",sdk.hinted.includes(i));
    b.classList.toggle("bad",bad.has(i)||!!(sdk.showBad&&sdk.grid[i]&&sdk.grid[i]!==sdk.solution[i]));
    b.classList.toggle("sel",i===sdk.sel);
    let peer=false,same=false;
    if(sdk.sel>=0&&i!==sdk.sel){const sr=Math.floor(sdk.sel/n),sc=sdk.sel%n;
      peer=r===sr||c===sc||(Math.floor(r/br)===Math.floor(sr/br)&&Math.floor(c/bc)===Math.floor(sc/bc));
      same=!!(selV&&sdk.grid[i]===selV);}
    b.classList.toggle("peer",peer&&!same); b.classList.toggle("same",same);
    b.setAttribute("aria-label","Row "+(r+1)+", column "+(c+1)+(sdk.grid[i]?", "+sdk.grid[i]:", empty")+(sdk.puzzle[i]?", given":""));
  });
  const filled=sdk.grid.filter(Boolean).length;
  $("#sdk-status").textContent=n+"×"+n+" · "+cap(sdk.diff)+" · "+filled+" of "+(n*n)+" filled"+(sdk.done?" · solved ✅":"");
}
function sdkEnter(v){
  if(!sdk||sdk.done)return;
  if(sdk.sel<0){toast("Tap a square first");return;}
  const i=sdk.sel; if(sdk.puzzle[i]){toast("That number is given — it can't be changed");return;}
  if(sdk.grid[i]===v)return;
  sdk.undo.push({i,prev:sdk.grid[i],prevHint:sdk.hinted.includes(i)});
  sdk.grid[i]=v; sdk.hinted=sdk.hinted.filter(x=>x!==i); sdk.showBad=false;
  if(v)Sound.click(); else Sound.flip();
  sdkSave(); sdkPaint(); sdkCheckDone();
}
function sdkCheckDone(){if(sdk.grid.every((v,i)=>v===sdk.solution[i])){sdk.done=true;sdkSave();sdkPaint();sdkShowDone(true);}}
function sdkScore(){const open=sdk.puzzle.filter(v=>!v).length;return open?Math.round(100*(open-sdk.hinted.filter(i=>!sdk.puzzle[i]).length)/open):100;}
function sdkShowDone(fresh){
  const pct=sdkScore();
  if(fresh){Sound.win();Store.log("game.sudoku",{score:pct,label:sdk.n+"×"+sdk.n+" "+sdk.diff+" · solved · "+pct+"% without hints"});Store.best("sudoku_"+sdk.n,pct);}
  $("#sdk-result").innerHTML='<div class="result"><h3 style="margin-top:0">🎉 Sudoku solved!</h3><p>You filled in <strong>'+pct+'%</strong> of the empty squares yourself'+(sdk.hinted.length?' ('+sdk.hinted.length+' filled by Hint)':' — no hints needed!')+'.</p>'+(fresh?'<p>Saved to My progress.</p>':'')+'<button class="btn" id="sdk-again">▶ New puzzle</button></div>';
  $("#sdk-again").onclick=sdkNew;
}
$("#sdk-check").onclick=()=>{if(!sdk)return;sdk.showBad=true;sdkPaint();
  const wrong=sdk.grid.filter((v,i)=>v&&v!==sdk.solution[i]).length, empty=sdk.grid.filter(v=>!v).length;
  wrong?Sound.wrong():Sound.correct();
  toast(wrong?wrong+" square"+(wrong>1?"s":"")+" to fix (shown in red)":empty?"All correct so far — "+empty+" to go":"All correct!");};
$("#sdk-hint").onclick=()=>{if(!sdk||sdk.done)return;
  let i=sdk.sel;
  if(i<0||sdk.puzzle[i]||sdk.grid[i]===sdk.solution[i]){const cands=[];for(let k=0;k<sdk.n*sdk.n;k++)if(!sdk.puzzle[k]&&sdk.grid[k]!==sdk.solution[k])cands.push(k);if(!cands.length)return;i=cands[Math.floor(Math.random()*cands.length)];}
  sdk.undo.push({i,prev:sdk.grid[i],prevHint:sdk.hinted.includes(i)});
  sdk.grid[i]=sdk.solution[i]; if(!sdk.hinted.includes(i))sdk.hinted.push(i); sdk.sel=i; sdk.showBad=false;
  Sound.flip(); sdkSave(); sdkPaint(); sdkCheckDone();};
$("#sdk-undo").onclick=()=>{if(!sdk||!sdk.undo.length){toast("Nothing to undo");return;}
  if(sdk.done){sdk.done=false;$("#sdk-result").innerHTML="";}
  const u=sdk.undo.pop(); sdk.grid[u.i]=u.prev; sdk.hinted=sdk.hinted.filter(x=>x!==u.i); if(u.prevHint)sdk.hinted.push(u.i); sdk.sel=u.i; sdk.showBad=false;
  Sound.click(); sdkSave(); sdkPaint();};
$("#sdk-restart").onclick=()=>{if(!sdk)return;if(!confirm("Restart this puzzle from the beginning?"))return;
  sdk.grid=sdk.puzzle.slice();sdk.hinted=[];sdk.undo=[];sdk.done=false;sdk.sel=-1;sdk.showBad=false;$("#sdk-result").innerHTML="";sdkSave();sdkPaint();Sound.click();};
$("#sdk-new").onclick=()=>{if(sdk&&!sdk.done&&sdk.grid.some((v,i)=>v!==sdk.puzzle[i])&&!confirm("Start a new puzzle? Your current puzzle will be replaced."))return;sdkNew();};
["sdk-size","sdk-diff"].forEach(id=>$("#"+id).addEventListener("change",()=>{
  if(sdk&&!sdk.done&&sdk.grid.some((v,i)=>v!==sdk.puzzle[i])&&!confirm("Start a new puzzle with these settings? Your current puzzle will be replaced.")){ $("#sdk-size").value=String(sdk.n); $("#sdk-diff").value=sdk.diff; return; }
  Store.set("sudoku.size",$("#sdk-size").value);Store.set("sudoku.diff",$("#sdk-diff").value);sdkNew();}));
document.addEventListener("keydown",e=>{
  if(!sdk||!$("#g-sudoku").classList.contains("active"))return;
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const n=sdk.n;
  if(/^[1-9]$/.test(e.key)&&+e.key<=n){sdkEnter(+e.key);}
  else if(e.key==="Backspace"||e.key==="Delete"||e.key==="0"){e.preventDefault();sdkEnter(0);}
  else if(sdk.sel>=0&&e.key.startsWith("Arrow")){e.preventDefault();let r=Math.floor(sdk.sel/n),c=sdk.sel%n;
    if(e.key==="ArrowUp")r=Math.max(0,r-1);if(e.key==="ArrowDown")r=Math.min(n-1,r+1);if(e.key==="ArrowLeft")c=Math.max(0,c-1);if(e.key==="ArrowRight")c=Math.min(n-1,c+1);
    sdk.sel=r*n+c;sdkPaint();}
});
$("#sdk-size").value=Store.get("sudoku.size","4"); if(!SDK[+$("#sdk-size").value]) $("#sdk-size").value="4";
$("#sdk-diff").value=Store.get("sudoku.diff","easy"); if(!["easy","medium","hard"].includes($("#sdk-diff").value)) $("#sdk-diff").value="easy";
if(!sdkRestore()) sdkNew();
window.__sdkState=()=>sdk;
})();

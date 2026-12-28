
/* v0.4 card games: Solitaire (Klondike), FreeCell, Card Recall, Crazy Eights */
(function(){
const {$, $$, el, shuffle, sleep} = U;

/* ---------- Original card artwork (inline SVG, no images) ---------- */
const SUIT_NAME=["spades","hearts","diamonds","clubs"];
const SUIT_CH=["♠","♥","♦","♣"];
const RANKS=["","A","2","3","4","5","6","7","8","9","10","J","Q","K"];
const isRed=c=>c.s===1||c.s===2;
function suitSVG(s,x,y,size){
  const k=size/100; const t='translate('+x+' '+y+') scale('+k.toFixed(3)+')';
  const col=isRed({s})?"#C21F2E":"#1E1A2B";
  let p;
  if(s===0) p='<path d="M50 6 C40 26 10 40 10 62 C10 76 22 84 33 80 C38 78 42 74 44 70 C43 80 40 88 34 94 L66 94 C60 88 57 80 56 70 C58 74 62 78 67 80 C78 84 90 76 90 62 C90 40 60 26 50 6Z"/>';
  else if(s===1) p='<path d="M50 90 C30 72 8 58 8 36 C8 20 20 10 33 10 C41 10 47 15 50 21 C53 15 59 10 67 10 C80 10 92 20 92 36 C92 58 70 72 50 90Z"/>';
  else if(s===2) p='<path d="M50 5 C42 22 28 38 16 50 C28 62 42 78 50 95 C58 78 72 62 84 50 C72 38 58 22 50 5Z"/>';
  else p='<circle cx="50" cy="30" r="21"/><circle cx="28" cy="60" r="21"/><circle cx="72" cy="60" r="21"/><path d="M44 58 C44 74 40 86 34 94 L66 94 C60 86 56 74 56 58Z"/>';
  return '<g transform="'+t+'" fill="'+col+'">'+p+'</g>';
}
// card: {s, r, up}
function cardSVG(c,up){
  up = up===undefined ? c.up!==false : up;
  const label=RANKS[c.r]+" of "+SUIT_NAME[c.s];
  let h='<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+(up?label:"Face-down card")+'">';
  if(!up){
    h+='<rect x="2" y="2" width="96" height="136" rx="10" fill="#fff" stroke="#2A1B3D" stroke-width="3"/>';
    h+='<rect x="9" y="9" width="82" height="122" rx="7" fill="#5B2A86"/>';
    h+='<path d="M9 30 L30 9 M9 55 L55 9 M9 80 L80 9 M9 105 L91 23 M14 126 L91 49 M39 131 L91 79 M64 131 L91 104" stroke="#F2A93B" stroke-width="3" opacity=".75"/>';
    h+='<circle cx="50" cy="70" r="17" fill="#5B2A86" stroke="#FFD27A" stroke-width="3"/><text x="50" y="77" text-anchor="middle" font-size="20" fill="#FFD27A" font-family="Georgia,serif" font-weight="bold">M</text>';
    return h+'</svg>';
  }
  const col=isRed(c)?"#C21F2E":"#1E1A2B";
  h+='<rect x="2" y="2" width="96" height="136" rx="10" fill="#fff" stroke="#2A1B3D" stroke-width="3"/>';
  const fs=c.r===10?30:36;
  h+='<text x="8" y="36" font-size="'+fs+'" font-weight="bold" font-family="Verdana,Arial,sans-serif" fill="'+col+'">'+RANKS[c.r]+'</text>';
  h+=suitSVG(c.s,66,10,26);
  if(c.r>=11){
    const face={11:"J",12:"Q",13:"K"}[c.r];
    h+='<rect x="22" y="50" width="56" height="62" rx="8" fill="'+(c.r===12?"#FBE3D0":c.r===11?"#E3F1DF":"#FFF1C9")+'" stroke="'+col+'" stroke-width="2.5"/>';
    h+='<text x="50" y="96" text-anchor="middle" font-size="46" font-family="Georgia,serif" font-weight="bold" fill="'+col+'">'+face+'</text>';
    if(c.r===13) h+='<path d="M32 48 L38 38 L44 46 L50 34 L56 46 L62 38 L68 48Z" fill="#F2A93B" stroke="#7A5300" stroke-width="1.5"/>';
    if(c.r===12) h+='<path d="M34 48 Q50 40 66 48" stroke="#7B48A8" stroke-width="3" fill="none"/>';
  } else if(c.r===1){
    h+=suitSVG(c.s,25,52,50);
  } else {
    h+=suitSVG(c.s,32,58,36);
  }
  h+='<g transform="rotate(180 50 70)"><text x="8" y="36" font-size="'+fs+'" font-weight="bold" font-family="Verdana,Arial,sans-serif" fill="'+col+'">'+RANKS[c.r]+'</text>'+suitSVG(c.s,66,10,26)+'</g>';
  return h+'</svg>';
}
function deck52(){const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({s,r,up:false});return d;}
const cname=c=>RANKS[c.r]+SUIT_CH[c.s];
window.__cards={cardSVG,deck52};

/* seeded RNG (mulberry32) */
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function seededShuffle(a,seed){const r=rng(seed);a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const clone=o=>JSON.parse(JSON.stringify(o));

/* ======================= SOLITAIRE (KLONDIKE) ======================= */
let sol=null, solUndo=[], solSel=null;
const solDraw=()=>+$("#sol-draw").value||1;
function solDeal(seed){
  const d=seededShuffle(deck52(),seed);
  const tab=[[],[],[],[],[],[],[]]; let k=0;
  for(let col=0;col<7;col++)for(let j=0;j<=col;j++){const c=d[k++];c.up=(j===col);tab[col].push(c);}
  const stock=d.slice(k).map(c=>(c.up=false,c));
  sol={seed,draw:solDraw(),tab,stock,waste:[],found:[[],[],[],[]],moves:0,won:false,counted:false};
  solUndo=[]; solSel=null;
}
function solSnap(){solUndo.push(JSON.stringify({s:sol}));if(solUndo.length>400)solUndo.shift();}
function solSave(){if(sol)Store.set("solitaire.save",{sol,undo:solUndo.slice(-200)});}
function solAlt(a,b){return isRed(a)!==isRed(b);}
function solCanTab(card,col){const p=sol.tab[col];if(!p.length)return card.r===13;const t=p[p.length-1];return t.up&&t.r===card.r+1&&solAlt(t,card);}
function solCanFound(card,f){const p=sol.found[f];if(!p.length)return card.r===1;const t=p[p.length-1];return t.s===card.s&&t.r===card.r-1;}
function solFoundFor(card){for(let f=0;f<4;f++)if(solCanFound(card,f))return f;return -1;}
// source: {z:"tab",col,idx} | {z:"waste"} | {z:"found",f}
function solGet(src){
  if(src.z==="waste")return sol.waste.length?[sol.waste[sol.waste.length-1]]:[];
  if(src.z==="found"){const p=sol.found[src.f];return p.length?[p[p.length-1]]:[];}
  const p=sol.tab[src.col]; if(src.idx<0||src.idx>=p.length||!p[src.idx].up)return [];
  const run=p.slice(src.idx);
  for(let i=1;i<run.length;i++){if(!(run[i].r===run[i-1].r-1&&solAlt(run[i],run[i-1])))return [];}
  return run;
}
function solRemove(src,n){
  if(src.z==="waste")return sol.waste.splice(-n,n);
  if(src.z==="found")return sol.found[src.f].splice(-n,n);
  const p=sol.tab[src.col]; const out=p.splice(src.idx,n);
  if(p.length&&!p[p.length-1].up)p[p.length-1].up=true;
  return out;
}
function solMove(src,dst){
  const run=solGet(src); if(!run.length)return false;
  if(dst.z==="found"){if(run.length!==1||!solCanFound(run[0],dst.f))return false;}
  else if(dst.z==="tab"){if(src.z==="tab"&&src.col===dst.col)return false; if(!solCanTab(run[0],dst.col))return false;}
  else return false;
  solSnap();
  const cards=solRemove(src,run.length);
  if(dst.z==="found")sol.found[dst.f].push(...cards); else sol.tab[dst.col].push(...cards);
  sol.moves++; Sound.flip(); solSel=null; solAfter(); return true;
}
function solAuto(src){
  const run=solGet(src); if(!run.length){Sound.wrong();return false;}
  if(run.length===1){const f=solFoundFor(run[0]); if(f>=0)return solMove(src,{z:"found",f});}
  // prefer a non-empty column, then an empty one (kings), avoid pointless king moves from empty column bottom
  const opts=[];
  for(let col=0;col<7;col++){if(src.z==="tab"&&src.col===col)continue; if(solCanTab(run[0],col))opts.push(col);}
  if(src.z==="tab"&&src.idx===0&&run[0].r===13){ // king already at bottom of a column: moving to another empty column achieves nothing
    const ne=opts.filter(c=>sol.tab[c].length); if(!ne.length){solSel=src;solRender();toast("No other place for this card");return false;}
    return solMove(src,{z:"tab",col:ne[0]});
  }
  const nonEmpty=opts.filter(c=>sol.tab[c].length);
  const pick=nonEmpty.length?nonEmpty[0]:opts[0];
  if(pick===undefined){
    // maybe a single card can go nowhere; offer selection for manual placement
    solSel=src; solRender(); toast("No automatic move — tap a column or foundation to place it"); return false;
  }
  return solMove(src,{z:"tab",col:pick});
}
function solStockTap(){
  solSnap();
  if(sol.stock.length){const n=Math.min(sol.draw,sol.stock.length);for(let i=0;i<n;i++){const c=sol.stock.pop();c.up=true;sol.waste.push(c);}Sound.click();}
  else if(sol.waste.length){while(sol.waste.length){const c=sol.waste.pop();c.up=false;sol.stock.push(c);}Sound.flip();}
  else {solUndo.pop();return;}
  sol.moves++; solSel=null; solAfter();
}
function solWon(){return sol.found.every(f=>f.length===13);}
function solAfter(){
  if(!sol.won&&solWon()){sol.won=true;}
  solSave(); solRender();
  if(sol.won&&!sol.counted){sol.counted=true;solSave();solShowWin(true);}
}
function solShowWin(fresh){
  if(!fresh){$("#sol-result").innerHTML='<div class="result"><h3 style="margin-top:0">🎉 You won!</h3><p>You finished in <strong>'+sol.moves+'</strong> moves (Draw '+sol.draw+').</p><button class="btn" id="sol-again">▶ New deal</button></div>';$("#sol-again").onclick=()=>solNew(true);return;}
  Sound.win();
  const wins=Store.get("solitaire.wins",0)+1; Store.set("solitaire.wins",wins);
  Store.log("game.solitaire",{score:sol.moves,label:"Won · draw "+sol.draw+" · "+sol.moves+" moves"});
  Store.best("solitaire_draw"+sol.draw,sol.moves,false);
  $("#sol-result").innerHTML='<div class="result"><h3 style="margin-top:0">🎉 You won!</h3><p>You finished in <strong>'+sol.moves+'</strong> moves (Draw '+sol.draw+'). Games won so far: <strong>'+wins+'</strong>.</p><p>Saved to My progress.</p><button class="btn" id="sol-again">▶ New deal</button></div>';
  $("#sol-again").onclick=()=>solNew(true);
}
function solNew(force){
  if(!force&&sol&&!sol.won&&sol.moves>0&&!confirm("Start a new deal? Your current game will be replaced."))return;
  solDeal(Math.floor(Math.random()*1e9)+1); $("#sol-result").innerHTML=""; solSave(); solRender(); Sound.click();
}
function solCardBtn(c,src,extraClass,style){
  const b=el("button",{type:"button",class:"pcard "+(extraClass||"")});
  b.innerHTML=cardSVG(c);
  if(style)b.setAttribute("style",style);
  if(src){b.dataset.src=JSON.stringify(src);}
  b.setAttribute("aria-label",(c.up?cname(c):"Face-down card"));
  return b;
}
function solRender(){
  if(!sol)return;
  const top=$("#sol-top"); top.innerHTML="";
  const stock=el("button",{type:"button",class:"pcard slot",id:"sol-stock","aria-label":sol.stock.length?"Stock: "+sol.stock.length+" cards. Tap to draw":"Stock empty. Tap to turn the waste pile over"});
  stock.innerHTML=sol.stock.length?cardSVG({s:0,r:1},false):'<span class="slot-label">↻</span>';
  stock.onclick=solStockTap; top.appendChild(stock);
  const waste=el("div",{class:"sol-waste",id:"sol-waste"});
  const show=sol.draw===3?sol.waste.slice(-3):sol.waste.slice(-1);
  if(!show.length)waste.appendChild(el("div",{class:"pcard slot","aria-hidden":"true"}));
  show.forEach((c,i)=>{const isTop=i===show.length-1;const b=solCardBtn(c,isTop?{z:"waste"}:null,"waste-card"+(isTop?"":" notop"),"left:calc("+i+" * var(--fan))");
    if(isTop)b.onclick=()=>solTap({z:"waste"}); waste.appendChild(b);});
  top.appendChild(waste);
  sol.found.forEach((f,i)=>{
    const holder=el("div",{class:"sol-found"});
    if(f.length){const b=solCardBtn(f[f.length-1],{z:"found",f:i});b.onclick=()=>solTapDest({z:"found",f:i},{z:"found",f:i});holder.appendChild(b);}
    else{const s=el("button",{type:"button",class:"pcard slot","aria-label":"Empty foundation "+SUIT_CH[i]},'<span class="slot-label">'+SUIT_CH[i]+'</span>');s.onclick=()=>solTapDest({z:"found",f:i});holder.appendChild(s);}
    holder.dataset.found=i; top.appendChild(holder);
  });
  const tb=$("#sol-tab"); tb.innerHTML="";
  sol.tab.forEach((col,ci)=>{
    const c=el("div",{class:"sol-col"}); c.dataset.col=ci;
    if(!col.length){const s=el("button",{type:"button",class:"pcard slot","aria-label":"Empty column "+(ci+1)},'<span class="slot-label">K</span>');s.onclick=()=>solTapDest({z:"tab",col:ci});c.appendChild(s);}
    col.forEach((card,idx)=>{
      const b=solCardBtn(card,{z:"tab",col:ci,idx},"stacked"+(card.up?"":" down"));
      b.style.top="calc("+idx+" * "+(card.up?"var(--step)":"var(--stepdown)")+")";
      // compute top cumulatively
      let off=0; for(let k=0;k<idx;k++)off+=col[k].up?1:0.55;
      b.style.top="calc("+off.toFixed(2)+" * var(--step))";
      if(card.up)b.onclick=()=>solTap({z:"tab",col:ci,idx});
      
      c.appendChild(b);
    });
    let total=0; col.forEach(x=>total+=x.up?1:0.55);
    c.style.height="calc(var(--ch) + "+Math.max(0,total).toFixed(2)+" * var(--step))";
    tb.appendChild(c);
  });
  // selection highlight
  if(solSel){const run=solGet(solSel);
    $$("#g-sol .pcard").forEach(b=>{if(!b.dataset.src)return;const s=JSON.parse(b.dataset.src);
      if(solSel.z==="tab"&&s.z==="tab"&&s.col===solSel.col&&s.idx>=solSel.idx)b.classList.add("sel");
      if(solSel.z!=="tab"&&s.z===solSel.z&&(s.f===solSel.f))b.classList.add("sel");});
  }
  $("#sol-status").textContent=(sol.won?"Won! 🎉 · ":"")+"Moves: "+sol.moves+" · Draw "+sol.draw;
  $("#sol-wins").textContent="Won: "+Store.get("solitaire.wins",0);
  $("#sol-undo").disabled=!solUndo.length;
}
function sameSrc(a,b){return a&&b&&a.z===b.z&&a.col===b.col&&a.idx===b.idx&&a.f===b.f;}
function solTap(src){
  if(sol.won)return;
  if(solSel&&!sameSrc(solSel,src)){
    // tapping another card: if it is a destination in the same tableau, try move there; otherwise treat as new selection via auto
    if(src.z==="tab"&&solMove(solSel,{z:"tab",col:src.col}))return;
  }
  if(solSel&&sameSrc(solSel,src)){solSel=null;solRender();return;}
  solAuto(src);
}
function solTapDest(dst,srcThere){
  if(sol.won)return;
  if(solSel){if(solMove(solSel,dst))return; Sound.wrong(); toast("That card can't go there"); return;}
  if(srcThere&&srcThere.z==="found"){solSel=srcThere;solRender();toast("Now tap a column to move this card back");}
}
$("#sol-undo").onclick=()=>{if(!solUndo.length){toast("Nothing to undo");return;}const prev=JSON.parse(solUndo.pop()).s;const wins=sol.counted;sol=prev;solSel=null;$("#sol-result").innerHTML="";solSave();solRender();Sound.click();};
$("#sol-new").onclick=()=>solNew(false);
$("#sol-draw").onchange=()=>{Store.set("solitaire.draw",solDraw());solNew(false); if(sol.draw!==solDraw()){$("#sol-draw").value=String(sol.draw);} };
$("#sol-hint").onclick=()=>{
  if(!sol||sol.won)return;
  // find a useful move: foundation first, then tableau moves that reveal a card or empty a column, then waste/stock
  const srcs=[];
  if(sol.waste.length)srcs.push({z:"waste"});
  sol.tab.forEach((col,ci)=>{col.forEach((c,idx)=>{if(c.up)srcs.push({z:"tab",col:ci,idx});});});
  for(const s of srcs){const run=solGet(s);if(run.length===1&&solFoundFor(run[0])>=0){solHighlight(s);toast("Hint: "+cname(run[0])+" can go to the foundation");return;}}
  for(const s of srcs){const run=solGet(s); if(s.z==="tab"&&s.idx===0)continue;
    for(let col=0;col<7;col++){if(s.z==="tab"&&s.col===col)continue; if(sol.tab[col].length&&solCanTab(run[0],col)){solHighlight(s);toast("Hint: try moving "+cname(run[0]));return;}}}
  for(let f=0;f<4;f++){const p=sol.found[f]; if(!p.length)continue; const card=p[p.length-1];
    for(let col=0;col<7;col++){ if(sol.tab[col].length&&solCanTab(card,col)&&sol.tab.some((c2,ci)=>c2.length&&c2[c2.length-1].up&&c2[c2.length-1].r===card.r+1&&false)){} }}
  if(sol.stock.length||sol.waste.length){toast("Hint: tap the stock pile to draw");$("#sol-stock").classList.add("hint");setTimeout(()=>$("#sol-stock").classList.remove("hint"),1800);return;}
  toast("No obvious move — Undo can take you back");
};
function solHighlight(s){$$("#g-sol .pcard").forEach(b=>{if(!b.dataset.src)return;const x=JSON.parse(b.dataset.src);if(x.z===s.z&&x.col===s.col&&(s.z!=="tab"||x.idx===s.idx)&&x.f===s.f){b.classList.add("hint");setTimeout(()=>b.classList.remove("hint"),1800);}});}
(function solInit(){
  $("#sol-draw").value=Store.get("solitaire.draw",1)===3?"3":"1";
  const sv=Store.get("solitaire.save",null);
  if(sv&&sv.sol&&sv.sol.tab){sol=sv.sol;solUndo=sv.undo||[];}
  else solDeal(Math.floor(Math.random()*1e9)+1);
  $("#sol-draw").value=String(sol.draw);
  solRender();
  if(sol.won)solShowWin(false);
})();
window.__sol={get:()=>sol,set:(s)=>{sol=s;solUndo=[];solSel=null;solSave();solRender();},move:solMove,auto:solAuto,won:solWon};

/* ======================= FREECELL ======================= */
let fc=null, fcUndo=[], fcSel=null;
// Microsoft FreeCell deal numbering (so a deal number always gives the same deal)
function fcDealCards(num){
  let seed=num>>>0;
  const rnd=()=>{seed=(Math.imul(seed,214013)+2531011)>>>0; return (seed>>>16)&0x7fff;};
  const deck=[]; for(let i=0;i<52;i++)deck.push(i);
  for(let i=0;i<52;i++){const j=51-i; const r=rnd(); const pos=r%(j+1); const t=deck[j];deck[j]=deck[pos];deck[pos]=t;}
  const cards=[]; for(let i=51;i>=0;i--){const v=deck[i]; cards.push({r:(v>>2)+1, s:[3,1,2,0][v&3], up:true});}
  const cols=[[],[],[],[],[],[],[],[]];
  cards.forEach((c,i)=>cols[i%8].push(c));
  return cols;
}
function fcNew(num,force){
  if(!force&&fc&&!fc.won&&fc.moves>0&&!confirm("Start this deal? Your current game will be replaced."))return false;
  num=Math.max(1,Math.min(1000000,Math.floor(+num||1)));
  fc={num,cols:fcDealCards(num),free:[null,null,null,null],found:[0,0,0,0],moves:0,won:false,counted:false};
  fcUndo=[]; fcSel=null; $("#fc-result").innerHTML=""; $("#fc-num").value=num; Store.set("freecell.num",num); fcSave(); fcRender(); Sound.click(); return true;
}
function fcSave(){if(fc)Store.set("freecell.save",{fc,undo:fcUndo.slice(-200)});}
function fcSnap(){fcUndo.push(JSON.stringify(fc));if(fcUndo.length>400)fcUndo.shift();}
function fcRun(col,idx){const p=fc.cols[col]; if(idx<0||idx>=p.length)return null; for(let i=idx+1;i<p.length;i++){if(!(p[i].r===p[i-1].r-1&&isRed(p[i])!==isRed(p[i-1])))return null;} return p.slice(idx);}
function fcFreeCount(){return fc.free.filter(c=>!c).length;}
function fcEmptyCols(except){return fc.cols.filter((c,i)=>!c.length&&i!==except).length;}
// max cards movable as a sequence: (free cells + 1) * 2^(empty columns)
function fcMaxMove(toEmpty){const e=fcEmptyCols(toEmpty?undefined:-1); const empties=toEmpty?fc.cols.filter((c,i)=>!c.length).length-1:fcEmptyCols();
  return (fcFreeCount()+1)*Math.pow(2,Math.max(0,empties));}
function fcFoundIdx(card){return card.s;}
function fcCanFound(card){return fc.found[card.s]===card.r-1;}
function fcCanCol(card,col){const p=fc.cols[col]; if(!p.length)return true; const t=p[p.length-1]; return t.r===card.r+1&&isRed(t)!==isRed(card);}
// sel: {z:"col",col,idx} or {z:"free",i}
function fcSelCards(){if(!fcSel)return [];if(fcSel.z==="free"){const c=fc.free[fcSel.i];return c?[c]:[];}return fcRun(fcSel.col,fcSel.idx)||[];}
function fcTake(){if(fcSel.z==="free"){const c=fc.free[fcSel.i];fc.free[fcSel.i]=null;return [c];}return fc.cols[fcSel.col].splice(fcSel.idx);}
function fcMoveTo(dst){
  const cards=fcSelCards(); if(!cards.length)return false;
  if(dst.z==="free"){if(cards.length!==1||fc.free[dst.i])return false;}
  else if(dst.z==="found"){if(cards.length!==1||dst.f!==cards[0].s||!fcCanFound(cards[0]))return false;}
  else if(dst.z==="col"){
    if(fcSel.z==="col"&&fcSel.col===dst.col)return false;
    if(!fcCanCol(cards[0],dst.col))return false;
    const empty=!fc.cols[dst.col].length;
    if(cards.length>fcMaxMove(empty)){toast("Too many cards to move at once: "+fcMaxMove(empty)+" allowed with your free cells and empty columns");return false;}
  } else return false;
  fcSnap();
  const moved=fcTake();
  if(dst.z==="free")fc.free[dst.i]=moved[0]; else if(dst.z==="found")fc.found[dst.f]=moved[0].r; else fc.cols[dst.col].push(...moved);
  fc.moves++; fcSel=null; Sound.flip(); fcAfter(); return true;
}
function fcAuto(){
  const cards=fcSelCards(); if(!cards.length)return false;
  if(cards.length===1&&fcCanFound(cards[0]))return fcMoveTo({z:"found",f:cards[0].s});
  // tableau: prefer non-empty legal column, then empty
  const cols=[0,1,2,3,4,5,6,7].filter(c=>!(fcSel.z==="col"&&fcSel.col===c)&&fcCanCol(cards[0],c));
  const ne=cols.filter(c=>fc.cols[c].length&&cards.length<=fcMaxMove(false));
  if(ne.length)return fcMoveTo({z:"col",col:ne[0]});
  if(cards.length===1&&fcSel.z!=="free"){const fi=fc.free.findIndex(c=>!c); if(fi>=0)return fcMoveTo({z:"free",i:fi});}
  const em=cols.filter(c=>!fc.cols[c].length&&cards.length<=fcMaxMove(true));
  if(em.length&&!(fcSel.z==="col"&&fcSel.idx===0))return fcMoveTo({z:"col",col:em[0]});
  return false;
}
function fcTapCard(src){
  if(fc.won)return;
  if(fcSel){
    if(JSON.stringify(fcSel)===JSON.stringify(src)){fcSel=null;fcRender();return;}
    if(src.z==="col"&&fcMoveTo({z:"col",col:src.col}))return;
  }
  if(src.z==="col"&&!fcRun(src.col,src.idx)){toast("Those cards don't form a descending run of alternating colours");Sound.wrong();return;}
  fcSel=src; const moved=fcAuto();
  if(!moved){fcRender();toast("Selected — now tap where it should go");}
}
function fcTapSpot(dst){
  if(fc.won)return;
  if(!fcSel){
    if(dst.z==="free"&&fc.free[dst.i]){fcSel={z:"free",i:dst.i}; if(!fcAuto()){fcRender();toast("Selected — now tap where it should go");}}
    return;
  }
  if(!fcMoveTo(dst)){Sound.wrong();}
}
function fcWon(){return fc.found.every(v=>v===13);}
function fcAfter(){if(!fc.won&&fcWon())fc.won=true; fcSave(); fcRender(); if(fc.won&&!fc.counted){fc.counted=true;fcSave();fcShowWin(true);}}
function fcShowWin(fresh){
  if(!fresh){$("#fc-result").innerHTML='<div class="result"><h3 style="margin-top:0">🎉 You won deal #'+fc.num+'!</h3><p>You finished in <strong>'+fc.moves+'</strong> moves.</p><div class="btn-row"><button class="btn" id="fc-again">▶ New deal</button><button class="btn ghost" id="fc-replay">↺ Replay deal #'+fc.num+'</button></div></div>';$("#fc-again").onclick=()=>fcNew(Math.floor(Math.random()*32000)+1,true);$("#fc-replay").onclick=()=>fcNew(fc.num,true);return;}
  Sound.win(); const wins=Store.get("freecell.wins",0)+1; Store.set("freecell.wins",wins);
  Store.log("game.freecell",{score:fc.moves,label:"Won · deal #"+fc.num+" · "+fc.moves+" moves"});
  Store.best("freecell",fc.moves,false);
  $("#fc-result").innerHTML='<div class="result"><h3 style="margin-top:0">🎉 You won deal #'+fc.num+'!</h3><p>You finished in <strong>'+fc.moves+'</strong> moves. Games won so far: <strong>'+wins+'</strong>.</p><p>Saved to My progress.</p><div class="btn-row"><button class="btn" id="fc-again">▶ New deal</button><button class="btn ghost" id="fc-replay">↺ Replay deal #'+fc.num+'</button></div></div>';
  $("#fc-again").onclick=()=>fcNew(Math.floor(Math.random()*32000)+1,true);
  $("#fc-replay").onclick=()=>fcNew(fc.num,true);
}
function fcRender(){
  if(!fc)return;
  const top=$("#fc-top"); top.innerHTML="";
  fc.free.forEach((c,i)=>{const h=el("div",{class:"fc-cell"});
    if(c){const b=el("button",{type:"button",class:"pcard","aria-label":"Free cell: "+cname(c)});b.innerHTML=cardSVG(c,true);b.onclick=()=>fcTapSpot({z:"free",i});
      if(fcSel&&fcSel.z==="free"&&fcSel.i===i)b.classList.add("sel"); h.appendChild(b);}
    else{const s=el("button",{type:"button",class:"pcard slot","aria-label":"Empty free cell"},'<span class="slot-label">free</span>');s.onclick=()=>fcTapSpot({z:"free",i});h.appendChild(s);}
    top.appendChild(h);});
  fc.found.forEach((v,s)=>{const h=el("div",{class:"fc-cell"});
    if(v){const b=el("button",{type:"button",class:"pcard","aria-label":"Foundation: "+RANKS[v]+SUIT_CH[s]});b.innerHTML=cardSVG({s,r:v},true);b.onclick=()=>fcTapSpot({z:"found",f:s});h.appendChild(b);}
    else{const b=el("button",{type:"button",class:"pcard slot","aria-label":"Empty foundation "+SUIT_CH[s]},'<span class="slot-label">'+SUIT_CH[s]+'</span>');b.onclick=()=>fcTapSpot({z:"found",f:s});h.appendChild(b);}
    top.appendChild(h);});
  const tb=$("#fc-tab"); tb.innerHTML="";
  fc.cols.forEach((col,ci)=>{const c=el("div",{class:"sol-col"});
    if(!col.length){const s=el("button",{type:"button",class:"pcard slot","aria-label":"Empty column "+(ci+1)});s.onclick=()=>fcTapSpot({z:"col",col:ci});c.appendChild(s);}
    col.forEach((card,idx)=>{const b=el("button",{type:"button",class:"pcard stacked"});b.innerHTML=cardSVG(card,true);b.setAttribute("aria-label",cname(card));
      b.style.top="calc("+idx+" * var(--step))";
      b.onclick=()=>fcTapCard({z:"col",col:ci,idx});
      if(fcSel&&fcSel.z==="col"&&fcSel.col===ci&&idx>=fcSel.idx)b.classList.add("sel");
      c.appendChild(b);});
    c.style.height="calc(var(--ch) + "+col.length+" * var(--step))";
    tb.appendChild(c);});
  $("#fc-status").textContent=(fc.won?"Won! 🎉 · ":"")+"Deal #"+fc.num+" · Moves: "+fc.moves;
  $("#fc-wins").textContent="Won: "+Store.get("freecell.wins",0);
  $("#fc-undo").disabled=!fcUndo.length;
}
$("#fc-undo").onclick=()=>{if(!fcUndo.length){toast("Nothing to undo");return;}fc=JSON.parse(fcUndo.pop());fcSel=null;$("#fc-result").innerHTML="";fcSave();fcRender();Sound.click();};
$("#fc-new").onclick=()=>fcNew(Math.floor(Math.random()*32000)+1,false);
$("#fc-go").onclick=()=>{const n=+$("#fc-num").value; if(!n||n<1){toast("Type a deal number");return;} fcNew(n,false);};
$("#fc-restart").onclick=()=>{if(!fc)return; if(fc.moves&&!fc.won&&!confirm("Restart deal #"+fc.num+" from the beginning?"))return; fcNew(fc.num,true);};
(function(){const sv=Store.get("freecell.save",null);
  if(sv&&sv.fc&&sv.fc.cols){fc=sv.fc;fcUndo=sv.undo||[];$("#fc-num").value=fc.num;fcRender();if(fc.won)fcShowWin(false);}
  else fcNew(Store.get("freecell.num",1),true);
})();
window.__fc={get:()=>fc,deal:fcDealCards,maxMove:fcMaxMove,new:(n)=>fcNew(n,true),selCards:fcSelCards,setSel:(s)=>{fcSel=s;},moveTo:fcMoveTo,auto:fcAuto};

/* ======================= CARD RECALL ======================= */
let cr=null;
const CR_MAX=9, CR_MIN=3;
function crPace(){return $("#cr-pace").value==="timed"?"timed":"relaxed";}
function crSpeed(){return +$("#cr-speed").value||1600;}
function crStart(){
  cr={len:Store.get("cr.len",3)||3,trial:0,trials:6,seq:[],answer:[],longest:0,correct:0,phase:"idle",token:0};
  if(cr.len<CR_MIN||cr.len>CR_MAX)cr.len=3;
  $("#cr-result").innerHTML=""; Sound.click(); crNext();
}
function crDeckPick(n){return shuffle(deck52()).slice(0,n).map(c=>({s:c.s,r:c.r}));}
async function crNext(){
  if(cr.trial>=cr.trials){crFinish();return;}
  cr.trial++; cr.seq=crDeckPick(cr.len); cr.answer=[]; cr.phase="show";
  const tok=++cr.token;
  $("#cr-status").textContent="Round "+cr.trial+" of "+cr.trials+" · "+cr.len+" cards";
  const area=$("#cr-area");
  const relaxed=crPace()==="relaxed";
  for(let i=0;i<cr.seq.length;i++){
    if(tok!==cr.token)return;
    area.innerHTML='<p class="fn-step" style="text-align:center">Watch · card '+(i+1)+' of '+cr.seq.length+'</p><div class="cr-show"><div class="pcard big">'+cardSVG(cr.seq[i],true)+'</div><div class="cr-order">'+(i+1)+'</div></div><div class="btn-row ready-row" id="cr-ready" style="justify-content:center"></div>';
    Sound.flip();
    if(relaxed){await Pace.ready($("#cr-ready"), i===cr.seq.length-1?"✅ Next":"✅ Next card");}
    else {await sleep(crSpeed());}
    if(tok!==cr.token)return;
    area.querySelector(".cr-show .pcard").innerHTML=cardSVG(cr.seq[i],false);
    await sleep(relaxed?350:450);
  }
  if(tok!==cr.token)return;
  crAsk();
}
function crAsk(){
  cr.phase="answer";
  const choices=shuffle(cr.seq.map((c,i)=>({c,i})));
  cr.choices=choices;
  $("#cr-area").innerHTML='<p class="fn-step" style="text-align:center">Now rebuild the order · tap the cards from first to last</p>'+
    '<div class="cr-slots" id="cr-slots">'+cr.seq.map((_,i)=>'<div class="cr-slot" data-slot="'+i+'"><span>'+(i+1)+'</span></div>').join("")+'</div>'+
    '<div class="cr-choices" id="cr-choices">'+choices.map((x,k)=>'<button type="button" class="pcard" data-k="'+k+'" aria-label="'+cname(x.c)+'">'+cardSVG(x.c,true)+'</button>').join("")+'</div>'+
    '<div class="btn-row" style="justify-content:center"><button class="btn ghost" id="cr-undo">↶ Undo last</button></div><p class="fn-feedback" id="cr-fb" style="text-align:center" aria-live="polite"></p>';
  $$("#cr-choices button").forEach(b=>b.onclick=()=>{
    if(cr.phase!=="answer"||b.disabled)return;
    const x=choices[+b.dataset.k]; b.disabled=true; b.classList.add("used");
    cr.answer.push({k:+b.dataset.k,i:x.i});
    const slot=$('#cr-slots [data-slot="'+(cr.answer.length-1)+'"]'); slot.innerHTML=cardSVG(x.c,true); slot.classList.add("filled");
    Sound.click();
    if(cr.answer.length===cr.seq.length)crJudge();
  });
  $("#cr-undo").onclick=()=>{if(cr.phase!=="answer"||!cr.answer.length)return;const last=cr.answer.pop();const b=$('#cr-choices button[data-k="'+last.k+'"]');b.disabled=false;b.classList.remove("used");
    const slot=$('#cr-slots [data-slot="'+cr.answer.length+'"]');slot.innerHTML='<span>'+(cr.answer.length+1)+'</span>';slot.classList.remove("filled");Sound.flip();};
}
function crJudge(){
  cr.phase="judged";
  const ok=cr.answer.every((a,i)=>a.i===i);
  const n=cr.len;
  if(ok){cr.correct++;cr.longest=Math.max(cr.longest,n);Sound.correct();}else Sound.wrong();
  cr.answer.forEach((a,i)=>{const slot=$('#cr-slots [data-slot="'+i+'"]');slot.classList.add(a.i===i?"good":"bad");});
  const nextLen=ok?Math.min(CR_MAX,n+1):Math.max(CR_MIN,n-1);
  let msg=ok?"✓ Correct! You recalled all "+n+" cards in order.":"✗ Not quite. The right order is shown below.";
  if(!ok){$("#cr-slots").insertAdjacentHTML("afterend",'<p class="fn-step" style="text-align:center">Correct order</p><div class="cr-slots">'+cr.seq.map((c,i)=>'<div class="cr-slot filled"><span class="cr-mini">'+(i+1)+'</span>'+cardSVG(c,true)+'</div>').join("")+'</div>');}
  $("#cr-fb").textContent=msg+(cr.trial<cr.trials?" Next round: "+nextLen+" cards.":"");
  cr.len=nextLen; Store.set("cr.len",cr.len);
  const nb=el("button",{class:"btn",type:"button"},cr.trial<cr.trials?"Next round →":"See my results →");
  nb.onclick=()=>crNext();
  $("#cr-area .btn-row").appendChild(nb);
}
function crFinish(){
  cr.phase="done"; Sound.win();
  const pace=crPace();
  Store.log("game.recall",{score:cr.longest,label:"Longest sequence recalled: "+cr.longest+" cards · "+cr.correct+" of "+cr.trials+" rounds correct · "+(pace==="timed"?"timed viewing":"relaxed")});
  Store.best("recall_"+pace,cr.longest);
  $("#cr-area").innerHTML="";
  $("#cr-status").textContent="Finished";
  $("#cr-result").innerHTML='<div class="result"><h3 style="margin-top:0">🧠 Your results</h3><p>Your longest sequence recalled in full was <strong>'+cr.longest+' card'+(cr.longest===1?"":"s")+'</strong>. You got '+cr.correct+' of '+cr.trials+' rounds completely right.</p><p>The score is the longest row of cards you put back in exactly the right order. The game adds a card after a correct round and takes one away after a mistake, so it settles near the length that suits you. Saved to My progress.</p><button class="btn" id="cr-again">▶ Play again</button></div>';
  $("#cr-again").onclick=crStart;
}
function crSync(){$("#cr-speed-wrap").hidden=crPace()!=="timed";}
$("#cr-pace").value=Store.get("pace.recall","relaxed")==="timed"?"timed":"relaxed";
$("#cr-pace").onchange=()=>{Store.set("pace.recall",crPace());crSync();};
$("#cr-start").onclick=crStart;
crSync();
window.__cr={get:()=>cr};

/* ======================= CRAZY EIGHTS ======================= */
let ce=null, ceUndo=[];
const ceLevel=()=>$("#ce-level").value==="normal"?"normal":"easy";
function ceNew(force){
  if(!force&&ce&&!ce.over&&ce.moves>0&&!confirm("Start a new game? Your current game will be replaced."))return;
  const d=shuffle(deck52()).map(c=>({s:c.s,r:c.r}));
  const player=d.splice(0,7), cpu=d.splice(0,7);
  let first=d.pop(); let guard=0;
  while(first.r===8&&guard++<10){d.unshift(first);first=d.pop();}
  ce={player,cpu,stock:d,pile:[first],suit:first.s,turn:"player",level:ceLevel(),over:false,winner:null,moves:0,pendingEight:null,msg:"Your turn. Tap a card that matches the suit or the number."};
  ceUndo=[]; $("#ce-result").innerHTML=""; ceSave(); ceRender(); Sound.click();
}
function ceSave(){if(ce)Store.set("eights.save",{ce,undo:ceUndo.slice(-100)});}
function ceSnap(){ceUndo.push(JSON.stringify(ce));if(ceUndo.length>200)ceUndo.shift();}
function ceTop(){return ce.pile[ce.pile.length-1];}
function ceCanPlay(c){return c.r===8||c.s===ce.suit||c.r===ceTop().r;}
function ceRefill(){if(ce.stock.length)return;if(ce.pile.length<=1)return;const top=ce.pile.pop();ce.stock=shuffle(ce.pile);ce.pile=[top];}
function ceDrawOne(who){ceRefill(); if(!ce.stock.length)return null; const c=ce.stock.pop(); ce[who].push(c); return c;}
function cePlay(who,idx,suit){
  const hand=ce[who]; const c=hand[idx];
  hand.splice(idx,1); ce.pile.push(c);
  ce.suit=(c.r===8&&suit!==undefined&&suit!==null)?suit:c.s;
  ce.moves++;
}
function ceCheckEnd(who){
  if(!ce[who].length){ce.over=true;ce.winner=who;return true;}
  return false;
}
function ceStuck(){ // neither can play and no cards to draw
  ceRefill();
  if(ce.stock.length)return false;
  return !ce.player.some(ceCanPlay)&&!ce.cpu.some(ceCanPlay);
}
function cePlayerTap(idx){
  if(!ce||ce.over||ce.turn!=="player"||ce.pendingEight!==null&&ce.pendingEight!==undefined)return;
  const c=ce.player[idx];
  if(!ceCanPlay(c)){Sound.wrong();toast("That card doesn't match the suit or number. An 8 can always be played.");return;}
  ceSnap();
  if(c.r===8){ce.pendingEight=idx;ce.msg="You played an 8! Choose the suit to continue.";ceRender();Sound.flip();return;}
  cePlay("player",idx); Sound.flip();
  if(ceCheckEnd("player")){ceEnd();return;}
  ce.turn="cpu"; ce.msg="Computer's turn…"; ceSave(); ceRender();
  setTimeout(ceCpuTurn,900);
}
function ceChooseSuit(s){
  if(ce.pendingEight===null||ce.pendingEight===undefined)return;
  const idx=ce.pendingEight; ce.pendingEight=null;
  cePlay("player",idx,s); Sound.flip();
  if(ceCheckEnd("player")){ceEnd();return;}
  ce.turn="cpu"; ce.msg="Computer's turn… You chose "+SUIT_NAME[s]+"."; ceSave(); ceRender();
  setTimeout(ceCpuTurn,900);
}
function cePlayerDraw(){
  if(!ce||ce.over||ce.turn!=="player"||(ce.pendingEight!==null&&ce.pendingEight!==undefined))return;
  ceSnap();
  // draw until a playable card or stock exhausted
  let drew=0, got=null;
  while(true){const c=ceDrawOne("player"); if(!c)break; drew++; if(ceCanPlay(c)){got=c;break;}}
  ce.moves++;
  if(got){ce.msg="You drew "+drew+" card"+(drew>1?"s":"")+" and got "+cname(got)+", which you can play. Tap it to play it."; Sound.click();}
  else if(drew){ce.msg="You drew "+drew+" card"+(drew>1?"s":"")+" but none could be played. Your turn passes.";Sound.click();ce.turn="cpu";ceSave();ceRender();setTimeout(ceCpuTurn,1200);return;}
  else{
    ce.msg="No cards left to draw. Your turn passes.";
    if(ceStuck()){ceEnd();return;}
    ce.turn="cpu"; ceSave(); ceRender(); setTimeout(ceCpuTurn,1200); return;
  }
  ceSave(); ceRender();
}
function ceCpuChoose(level){
  const hand=ce.cpu; const legal=hand.map((c,i)=>i).filter(i=>ceCanPlay(hand[i]));
  if(!legal.length)return -1;
  if(level==="easy")return legal[Math.floor(Math.random()*legal.length)];
  const non8=legal.filter(i=>hand[i].r!==8);
  const pool=non8.length?non8:legal;
  // prefer the suit the computer holds most of
  const cnt=[0,0,0,0]; hand.forEach(c=>cnt[c.s]++);
  pool.sort((a,b)=>cnt[hand[b].s]-cnt[hand[a].s]);
  return pool[0];
}
function ceCpuSuit(){
  const cnt=[0,0,0,0]; ce.cpu.forEach(c=>cnt[c.s]++);
  let best=0; for(let s=1;s<4;s++)if(cnt[s]>cnt[best])best=s; return best;
}
function ceCpuTurn(){
  if(!ce||ce.over||ce.turn!=="cpu")return;
  let idx=ceCpuChoose(ce.level);
  let drew=0;
  while(idx<0){const c=ceDrawOne("cpu"); if(!c)break; drew++; idx=ceCpuChoose(ce.level);}
  if(idx<0){
    ce.msg="The computer couldn't play"+(drew?" after drawing "+drew:"")+" and passes."+(ce.stock.length?"":" No cards left to draw.");
    if(ceStuck()){ceEnd();return;}
    ce.turn="player"; ceSave(); ceRender(); return;
  }
  const c=ce.cpu[idx];
  const suit=c.r===8?ceCpuSuit():null;
  cePlay("cpu",idx,suit); Sound.flip();
  ce.msg="The computer played "+cname(c)+(c.r===8?" and chose "+SUIT_NAME[suit]:"")+(drew?" (after drawing "+drew+")":"")+". Your turn.";
  if(ceCheckEnd("cpu")){ceEnd();return;}
  ce.turn="player"; ceSave(); ceRender();
}
function ceEnd(){
  ce.over=true; ceSave(); ceRender();
  let label, title;
  if(ce.winner==="player"){title="🎉 You won!"; Sound.win();}
  else if(ce.winner==="cpu"){title="The computer won this time"; Sound.wrong();}
  else { // blocked: fewer cards wins
    if(ce.player.length<ce.cpu.length){ce.winner="player";title="No more moves — you win with fewer cards!";Sound.win();}
    else if(ce.cpu.length<ce.player.length){ce.winner="cpu";title="No more moves — the computer has fewer cards";}
    else {ce.winner="draw";title="No more moves — it's a draw";}
  }
  const won=Store.get("eights.wins",0)+(ce.winner==="player"?1:0); Store.set("eights.wins",won);
  Store.log("game.eights",{score:ce.winner==="player"?1:0,label:(ce.winner==="player"?"Won":ce.winner==="draw"?"Draw":"Computer won")+" · "+ce.level+" · "+ce.moves+" cards played · "+ce.player.length+" card"+(ce.player.length===1?"":"s")+" left in your hand"});
  $("#ce-result").innerHTML='<div class="result"><h3 style="margin-top:0">'+title+'</h3><p>Cards left — you: '+ce.player.length+', computer: '+ce.cpu.length+'. Games you have won: <strong>'+won+'</strong>.</p><p>Saved to My progress.</p><button class="btn" id="ce-again">▶ Play again</button></div>';
  $("#ce-again").onclick=()=>ceNew(true);
}
function ceRender(){
  if(!ce)return;
  $("#ce-msg").textContent=ce.over?(ce.winner==="player"?"Game over — you won!":"Game over."):ce.msg;
  const pile=$("#ce-pile");
  pile.innerHTML='<div class="pcard slot" aria-label="Stock: '+ce.stock.length+' cards">'+cardSVG({s:0,r:1},false)+'<span class="pile-count">'+ce.stock.length+'</span></div>'+
    '<div class="pcard" aria-label="Top card: '+cname(ceTop())+'">'+cardSVG(ceTop(),true)+'</div>'+
    '<div class="ce-suit" aria-live="polite">Suit to match:<br><strong class="'+(ce.suit===1||ce.suit===2?"red":"")+'">'+SUIT_CH[ce.suit]+' '+SUIT_NAME[ce.suit]+'</strong></div>';
  const cpu=$("#ce-cpu"); cpu.innerHTML=ce.cpu.map(()=>'<div class="pcard tiny">'+cardSVG({s:0,r:1},false)+'</div>').join("")+'<span class="pill">Computer: '+ce.cpu.length+' card'+(ce.cpu.length===1?"":"s")+'</span>';
  const hand=$("#ce-hand"); hand.innerHTML="";
  ce.player.forEach((c,i)=>{const b=el("button",{type:"button",class:"pcard"+(ce.turn==="player"&&!ce.over&&ceCanPlay(c)?" playable":"")});b.innerHTML=cardSVG(c,true);b.setAttribute("aria-label",cname(c)+(ceCanPlay(c)?", can be played":""));b.onclick=()=>cePlayerTap(i);hand.appendChild(b);});
  $("#ce-suits").hidden=!(ce.pendingEight!==null&&ce.pendingEight!==undefined);
  const canDraw=ce.turn==="player"&&!ce.over;
  $("#ce-draw").disabled=!canDraw;
  $("#ce-undo").disabled=!ceUndo.length||ce.over;
  const helper=$("#ce-helper");
  if($("#ce-helper-on").checked){helper.hidden=false;helper.innerHTML="<strong>Cards played:</strong> "+ce.pile.map(c=>'<span class="ce-played '+(isRed(c)?"red":"")+'">'+cname(c)+'</span>').join(" ");}
  else helper.hidden=true;
  $("#ce-status").textContent="Your cards: "+ce.player.length+" · Played: "+ce.moves;
}
$("#ce-draw").onclick=cePlayerDraw;
$$("#ce-suits button").forEach(b=>b.onclick=()=>ceChooseSuit(+b.dataset.s));
$("#ce-new").onclick=()=>ceNew(false);
$("#ce-level").value=Store.get("eights.level","easy")==="normal"?"normal":"easy";
$("#ce-level").onchange=()=>{Store.set("eights.level",ceLevel()); if(ce)ce.level=ceLevel();};
$("#ce-helper-on").checked=Store.get("eights.helper",false)===true;
$("#ce-helper-on").onchange=()=>{Store.set("eights.helper",$("#ce-helper-on").checked);ceRender();};
$("#ce-undo").onclick=()=>{if(!ceUndo.length)return;ce=JSON.parse(ceUndo.pop());ce.pendingEight=null;if(ce.turn!=="player")ce.turn="player";$("#ce-result").innerHTML="";ceSave();ceRender();Sound.click();};
(function(){const sv=Store.get("eights.save",null); if(sv&&sv.ce&&sv.ce.pile){ce=sv.ce;ceUndo=sv.undo||[];ce.pendingEight=null; if(ce.turn==="cpu"&&!ce.over){ce.turn="cpu";setTimeout(ceCpuTurn,600);} ceRender();} else ceNew(true);})();
window.__ce={get:()=>ce,set:(s)=>{ce=s;ceUndo=[];ceSave();ceRender();},canPlay:ceCanPlay,cpuTurn:ceCpuTurn,tap:cePlayerTap,choose:ceChooseSuit,draw:cePlayerDraw};
})();

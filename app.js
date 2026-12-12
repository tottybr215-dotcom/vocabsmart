// ===== VocabSmart - app.js COMPLETO FINAL =====
const ADMIN_EMAILS = ["sostenes.ferreira.br@gmail.com"];
function isAdminEmail(email){ return email && ADMIN_EMAILS.includes(email.toLowerCase().trim()); }

let currentUser = null;
let state = {
  text: "",
  saved: JSON.parse(localStorage.getItem("vocabsmart_saved") || "[]"),
  textsUsedToday: parseInt(localStorage.getItem("vocabsmart_texts_today") || "0"),
  lastTextDay: localStorage.getItem("vocabsmart_text_day") || ""
};

// ===== UTILS =====
function $(id){ return document.getElementById(id); }
function toast(msg){
  let t = $("toast");
  if(!t){ t=document.createElement("div"); t.id="toast"; document.body.appendChild(t); }
  t.textContent=msg; t.style.display="block";
  setTimeout(()=>t.style.display="none", 3000);
}
function saveSaved(){ localStorage.setItem("vocabsmart_saved", JSON.stringify(state.saved)); }
function getVoiceRate(key, def){ const el=$(key); return el ? parseFloat(el.value) : def; }
function speak(text, rate=0.9){
  if(!text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang="en-US"; u.rate=rate||0.9; speechSynthesis.speak(u);
}
function launchCelebrationConfetti(msg){
  toast(msg||"🎉 Parabéns!");
  for(let i=0;i<20;i++){
    const c=document.createElement("div"); c.textContent=["🎉","⭐","🎊"][i%3];
    c.style.cssText=`position:fixed;left:${Math.random()*90}vw;top:-20px;font-size:22px;z-index:9999`;
    document.body.appendChild(c); setTimeout(()=>c.remove(),1500);
  }
}

// ===== PREMIUM =====
function isPremiumActive(){
  if(currentUser && isAdminEmail(currentUser.email)) return true;
  try{
    const local=JSON.parse(localStorage.getItem("vocabsmart_premium")||"null");
    if(local && local.premium && new Date(local.validUntil) > new Date()) return true;
  }catch(_){}
  if(currentUser && currentUser.isPremium) return true;
  return false;
}
function getSavedLimit(){ return isPremiumActive()?Infinity:100; }
function requirePremium(name){
  if(isPremiumActive()) return true;
  toast(`🔒 ${name} é Premium. Assine por R$ 9,90/mês!`);
  setTimeout(()=>{ window.location.href="planos.html"; },1200);
  return false;
}
function updateLicenseUI(){
  const badge=$("licenseBadge"), countEl=$("savedCount"), lim=getSavedLimit();
  if(badge) badge.textContent=isPremiumActive()?"Premium Ativo":`Gratuito (${lim} palavras)`;
  if(countEl) countEl.textContent=isPremiumActive()?`${state.saved.length} salvas`:`${state.saved.length} / ${lim}`;
  const exBadge=$("savedExerciseBadge");
  if(exBadge) exBadge.textContent=`${state.saved.length} palavra(s) salva(s) disponível(is)`;
}
function activatePremiumWithCode(){
  const code=prompt("Cole seu código Premium:");
  if(code && code.trim().toUpperCase()==="VS-PREMIUM-2026"){
    const validUntil=new Date(); validUntil.setDate(validUntil.getDate()+30);
    localStorage.setItem("vocabsmart_premium", JSON.stringify({premium:true, validUntil:validUntil.toISOString()}));
    updateLicenseUI(); toast("🎉 Premium ativado por 30 dias!");
  } else toast("Código inválido.");
}

// ===== AUTH + ESQUECI SENHA =====
function onAuthChanged(user){
  currentUser = user ? {email:user.email, uid:user.uid} : null;
  const loginBox=$("loginBox"), userBox=$("userBox"), userEmailEl=$("userEmail");
  if(currentUser){
    if(loginBox) loginBox.style.display="none";
    if(userBox) userBox.style.display="flex";
    if(userEmailEl) userEmailEl.textContent=currentUser.email + (isAdminEmail(currentUser.email)?" (Admin)":"");
  } else {
    if(loginBox) loginBox.style.display="block";
    if(userBox) userBox.style.display="none";
  }
  updateLicenseUI();
}
function loginGoogle(){
  if(window.firebaseAuth && window.signInWithPopup){
    const provider=new window.GoogleAuthProvider();
    window.signInWithPopup(window.firebaseAuth, provider).catch(e=>toast("Erro login: "+e.message));
  } else toast("Firebase carregando, tente de novo.");
}
function loginEmail(){
  const email=$("emailInput")?.value, pass=$("passInput")?.value;
  if(!email||!pass) return toast("Preencha e-mail e senha.");
  window.signInWithEmailAndPassword(window.firebaseAuth, email, pass).catch(e=>{
    if(e.code==="auth/user-not-found"||e.code==="auth/invalid-credential") toast("Conta não encontrada. Clique em Criar conta primeiro.");
    else if(e.code==="auth/wrong-password") toast("Senha errada. Use Esqueci a senha.");
    else toast(e.message);
  });
}
function registerEmail(){
  const email=$("emailInput")?.value, pass=$("passInput")?.value;
  if(!email||!pass) return toast("Preencha e-mail e senha.");
  if(pass.length<6) return toast("Senha precisa ter 6+ caracteres.");
  window.createUserWithEmailAndPassword(window.firebaseAuth, email, pass)
    .then(()=>toast("🎉 Conta criada!"))
    .catch(e=>toast(e.message));
}
function logout(){ if(window.signOut) window.signOut(window.firebaseAuth); }
function forgotPassword(){
  const email=$("emailInput")?.value;
  if(!email) return toast("Digite seu e-mail primeiro, depois clica em Esqueci a senha.");
  const send = window.sendPasswordResetEmail || ((a,e)=>a.sendPasswordResetEmail(e));
  send(window.firebaseAuth, email)
    .then(()=>toast("📧 E-mail enviado! Olha sua caixa de entrada e spam."))
    .catch(e=>toast("Erro: "+e.message));
}

// ===== PALAVRAS SALVAS =====
function toggleSaveWord(word, btn){
  word=word.toLowerCase().trim();
  const idx=state.saved.findIndex(w=>(typeof w==="string"?w:w.word)===word);
  if(idx>=0){ state.saved.splice(idx,1); if(btn) btn.textContent="☆ Salvar"; toast(`Removida: ${word}`); }
  else{
    if(state.saved.length>=getSavedLimit()){
      toast(`🔒 Limite de ${getSavedLimit()} no Grátis. Assine Premium!`);
      setTimeout(()=>window.location.href="planos.html",1200); return;
    }
    state.saved.push({word, nextReview:Date.now(), interval:1, ease:2.5});
    if(btn) btn.textContent="★ Salva"; toast(`Salva: ${word}`);
  }
  saveSaved(); updateLicenseUI(); renderSavedList();
}
function renderSavedList(){
  const list=$("savedList"); if(!list) return;
  if(!state.saved.length){ list.innerHTML="<p class='muted'>Nenhuma palavra salva ainda.</p>"; return; }
  list.innerHTML=state.saved.map((w,i)=>{
    const word=typeof w==="string"?w:w.word;
    return `<div class="saved-item"><span>${word}</span><div><button class="btn small sec" onclick="speak('${word}',0.85)">🔊</button><button class="btn small danger" onclick="removeSaved(${i})">✕</button></div></div>`;
  }).join("");
}
function removeSaved(i){ state.saved.splice(i,1); saveSaved(); updateLicenseUI(); renderSavedList(); }
function clearSaved(){ if(confirm("Limpar todas?")){ state.saved=[]; saveSaved(); updateLicenseUI(); renderSavedList(); } }

// ===== TEXTOS =====
const TEXTS=[
  {level:"A1", title:"My Morning", text:"I wake up at seven. I brush my teeth. I eat breakfast. I go to school. I like my morning."},
  {level:"A1", title:"My Family", text:"I have a small family. My mother is kind. My father is funny. We eat together. We love each other."},
  {level:"A2", title:"At the Market", text:"I went to the market yesterday. I bought apples and bread. The prices were good. I talked to the seller. I came home happy."},
  {level:"B1", title:"A New Job", text:"I started a new job last month. At first it was difficult. Now I understand the tasks. My coworkers help me. I feel more confident every day."},
  {level:"B2", title:"Learning English", text:"Learning English requires patience and consistency. You need to listen, speak, read and write every day. Even fifteen minutes can make a big difference over time."}
];
function canUseTextToday(){
  if(isPremiumActive()) return true;
  const today=new Date().toDateString();
  if(state.lastTextDay!==today){ state.lastTextDay=today; state.textsUsedToday=0; localStorage.setItem("vocabsmart_text_day",today); localStorage.setItem("vocabsmart_texts_today","0"); }
  return state.textsUsedToday<3;
}
function loadRandomText(){
  if(!canUseTextToday()){ toast("🔒 Limite de 3 textos/dia no Grátis."); setTimeout(()=>window.location.href="planos.html",1200); return; }
  const t=TEXTS[Math.floor(Math.random()*TEXTS.length)];
  state.text=t.text; const inp=$("inputText"); if(inp) inp.value=t.text;
  const title=$("textTitle"); if(title) title.textContent=`${t.title} - ${t.level}`;
  state.textsUsedToday++; localStorage.setItem("vocabsmart_texts_today", String(state.textsUsedToday));
  renderWordsFromText(); toast("Texto carregado!");
}
function renderWordsFromText(){
  const box=$("wordList"); if(!box) return;
  const words=[...new Set(state.text.toLowerCase().replace(/[^a-z' ]/g,"").split(/\s+/).filter(w=>w.length>2))];
  box.innerHTML=words.map(w=>`<button class="word-chip" onclick="toggleSaveWord('${w}',this)">☆ ${w}</button>`).join("");
}
function setGradeTargetText(txt){ state.text=txt; const inp=$("inputText"); if(inp) inp.value=txt; renderWordsFromText(); switchTab('t3'); }

// ===== AVALIAÇÃO / FEEDBACK 5.3 =====
let gradeWords=[], gradeWordStatus=[];
function startGrade(){
  const text=($("inputText")?.value||state.text||"").trim();
  if(!text) return toast("Cole um texto na Aba 3 primeiro.");
  gradeWords=text.replace(/[^a-zA-Z' ]/g,"").split(/\s+/).filter(Boolean);
  gradeWordStatus=gradeWords.map(()=>"pending"); renderGradeWords(); toast("Agora leia em voz alta!");
}
function renderGradeWords(){
  const box=$("gradeBox"); if(!box) return;
  box.innerHTML=gradeWords.map((w,i)=>`<span id="gw-${i}" class="gw pending" onclick="speak('${w}',0.8)">${w}</span>`).join(" ");
}
function evaluateGradeWithSpeech(){
  const SpeechRec=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRec) return toast("Use Chrome/Edge para avaliação por voz.");
  toast("🎤 Ouvindo... leia o texto!");
  const rec=new SpeechRec(); rec.lang="en-US";
  rec.onresult=(e)=>{
    const heard=e.results[0][0].transcript.toLowerCase();
    gradeWords.forEach((w,i)=>{ const el=$("gw-"+i); if(!el) return; if(heard.includes(w.toLowerCase())){ gradeWordStatus[i]="ev-green"; el.className="gw ev-green"; } else { gradeWordStatus[i]="ev-red"; el.className="gw ev-red"; } });
    showGradeFeedback();
  };
  rec.onerror=()=>toast("Não ouvi. Tente de novo.");
  try{ rec.start(); }catch(_){}
}
function showGradeFeedback(){
  const total=gradeWords.length||1;
  const g=gradeWordStatus.filter(s=>s==="ev-green").length;
  const y=gradeWordStatus.filter(s=>s==="ev-yellow").length;
  const pct=Math.round(((g+y*0.65)/total)*100);
  let msg="", tip="";
  if(pct>=90){ msg="🟢 Excelente!"; tip="Tente ler mais rápido, em 1.0x."; }
  else if(pct>=70){ msg="🟡 Quase lá!"; tip="Foque nas amarelas."; }
  else if(pct>=40){ msg="🔴 Precisa treinar mais!"; tip="Clique nas vermelhas e use 🐢 Super Lento."; }
  else { msg="🔴 Começando, é normal!"; tip="Ouça em 0.7x primeiro."; }
  if(!isPremiumActive()){
    const box=$("gradeFeedbackBox");
    if(box){ box.style.display="block"; box.innerHTML=`<b>${msg} - ${pct}%</b><br><span class="muted">🔒 Feedback completo é Premium. <a href="planos.html">Assinar R$ 9,90</a></span>`; }
    return pct;
  }
  const redWords=gradeWords.filter((w,i)=>gradeWordStatus[i]==="ev-red");
  const yellowWords=gradeWords.filter((w,i)=>gradeWordStatus[i]==="ev-yellow");
  const box=$("gradeFeedbackBox");
  if(box){
    box.style.display="block";
    box.innerHTML=`<b>${msg} - ${pct}%</b><br><span class="muted">${tip}</span>
    ${redWords.length?`<div><b>🔴 Treinar:</b> ${redWords.map(w=>`<button class="btn small danger" onclick="speak('${w}',0.6)">${w}</button>`).join("")}</div>`:""}
    ${yellowWords.length?`<div><b>🟡 Refinar:</b> ${yellowWords.map(w=>`<button class="btn small sec" onclick="speak('${w}',0.85)">${w}</button>`).join("")}</div>`:""}
    <div class="row" style="justify-content:center"><button class="btn small ok" onclick="practiceWrongWordsNow()">🎯 Praticar só erradas</button><button class="btn small sec" onclick="startShadowing()">🎤 Shadowing</button></div>`;
  }
  return pct;
}
function practiceWrongWordsNow(){
  const wrong=gradeWords.filter((w,i)=>gradeWordStatus[i]==="ev-red"||gradeWordStatus[i]==="ev-yellow");
  if(!wrong.length) return toast("Você acertou tudo! 🎉");
  setGradeTargetText(wrong.join(" ")); toast(`${wrong.length} palavra(s) carregadas!`);
}

// ===== SRS =====
function startSRSReview(){
  if(!requirePremium("Revisão SRS")) return;
  const now=Date.now();
  const due=state.saved.filter(w=>!w.nextReview||w.nextReview<=now);
  const box=$("reviewContent"); if(!box) return;
  if(!due.length){ box.innerHTML=`<div class="review-box"><b>🎉 Nenhuma revisão pendente!</b></div>`; return; }
  const item=due[0]; const word=typeof item==="string"?item:item.word;
  box.innerHTML=`<div class="review-box"><div class="muted">🧠 SRS - ${due.length} pendente(s)</div><div style="font-size:1.8rem;font-weight:800;margin:12px 0">${word}</div><button class="btn sec small" onclick="speak('${word}',0.85)">🔊 Ouvir</button><div class="row" style="justify-content:center"><button class="btn danger small" onclick="gradeSRS('${word}',0)">❌ Esqueci</button><button class="btn sec small" onclick="gradeSRS('${word}',1)">😐 Lembrei</button><button class="btn ok small" onclick="gradeSRS('${word}',2)">✅ Sei bem</button></div></div>`;
  speak(word,0.85);
}
function gradeSRS(word, quality){
  let item=state.saved.find(w=>(typeof w==="string"?w:w.word)===word);
  if(!item) return;
  if(typeof item==="string"){ const idx=state.saved.indexOf(item); state.saved[idx]={word:item, nextReview:Date.now(), interval:1, ease:2.5}; item=state.saved[idx]; }
  if(quality===0){ item.interval=1; item.ease=Math.max(1.3,(item.ease||2.5)-0.2); }
  else if(quality===1){ item.interval=(item.interval||1)*2; }
  else { item.interval=(item.interval||1)*3; item.ease=(item.ease||2.5)+0.1; }
  item.nextReview=Date.now()+item.interval*24*60*60*1000;
  saveSaved(); toast("Revisão salva!"); startSRSReview();
}

// ===== SHADOWING =====
let shadowQueue=[], shadowIdx=0;
function startShadowing(){
  if(!requirePremium("Shadowing")) return;
  const text=($("inputText")?.value||state.text||"").trim();
  if(!text) return toast("Cole um texto na Aba 3 primeiro.");
  shadowQueue=text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if(!shadowQueue.length) shadowQueue=[text];
  shadowIdx=0; renderShadowCard(); switchTab('t3');
}
function renderShadowCard(){
  const cont=$("reviewContent"); if(!cont) return;
  if(shadowIdx>=shadowQueue.length){ cont.innerHTML=`<div class="review-box"><b>🎉 Shadowing concluído!</b></div>`; return; }
  const frase=shadowQueue[shadowIdx];
  cont.innerHTML=`<div class="review-box"><div class="muted">🎤 Shadowing ${shadowIdx+1}/${shadowQueue.length}</div><div style="font-size:1.3rem;font-weight:800;margin:10px 0">${frase}</div><div id="shadowResult" class="muted">Ouça, depois repita.</div><div class="row" style="justify-content:center"><button class="btn sec small" onclick="speak('${frase.replace(/'/g,"\\'")}',0.85)">🔊 Ouvir</button><button class="btn ok small" onclick="evaluateShadowing()">🎤 Avaliar</button><button class="btn gray small" onclick="shadowIdx++;renderShadowCard()">Próxima →</button></div></div>`;
  speak(frase,0.85);
}
function evaluateShadowing(){
  const SpeechRec=window.SpeechRecognition||window.webkitSpeechRecognition;
  const box=$("shadowResult");
  if(!SpeechRec){ if(box) box.textContent="Use Chrome/Edge."; return; }
  if(box) box.textContent="🎤 Ouvindo...";
  const rec=new SpeechRec(); rec.lang="en-US";
  rec.onresult=(e)=>{
    const heard=e.results[0][0].transcript;
    const target=shadowQueue[shadowIdx].toLowerCase().replace(/[^a-z ]/g,"").split(/\s+/);
    const got=heard.toLowerCase().replace(/[^a-z ]/g,"").split(/\s+/);
    let greens=0; target.forEach(w=>{ if(got.includes(w)) greens++; });
    const pct=Math.round(greens/target.length*100);
    const nota=pct>=85?"🟢 Excelente!":pct>=60?"🟡 Quase lá!":"🔴 Tente de novo";
    if(box) box.innerHTML=`<b>${nota} - ${pct}%</b><br>Você disse: "${heard}"`;
    if(pct>=85) launchCelebrationConfetti(`🎉 ${pct}% no Shadowing!`);
  };
  rec.onerror=()=>{ if(box) box.textContent="Não captou voz."; };
  try{ rec.start(); }catch(_){}
}

// ===== VOGAL / TO BE / EXERCÍCIOS =====
function checkVowelExercise(){
  const ans=($("vowelAnswer")?.value||"").toLowerCase().trim();
  if(!ans) return toast("Digite a resposta.");
  if(["a","e","i","o","u"].includes(ans)) toast("✅ Correto! Vogais: A E I O U");
  else toast("❌ Tente de novo. Vogais são A, E, I, O, U");
}
function checkToBe(){
  const ans=($("toBeAnswer")?.value||"").toLowerCase().trim();
  if(["am","is","are"].includes(ans)) toast("✅ Correto! I am, You are, He/She is");
  else toast("❌ Tente: am, is ou are");
}
function startSavedExercise(){
  if(!state.saved.length) return toast("Salve palavras primeiro na Aba 3.");
  const words=state.saved.map(w=>typeof w==="string"?w:w.word);
  const w=words[Math.floor(Math.random()*words.length)];
  const box=$("exerciseBox"); if(!box) return;
  box.innerHTML=`<div class="review-box"><div class="muted">🎯 O que significa?</div><div style="font-size:1.6rem;font-weight:800;margin:10px 0">${w}</div><button class="btn sec small" onclick="speak('${w}',0.85)">🔊 Ouvir</button><button class="btn ok small" onclick="startSavedExercise()">Próxima →</button></div>`;
  speak(w,0.85);
}
function startListeningExercise(){
  if(!state.saved.length) return toast("Salve palavras primeiro.");
  const words=state.saved.map(w=>typeof w==="string"?w:w.word);
  const w=words[Math.floor(Math.random()*words.length)];
  speak(w,0.8);
  const guess=prompt("Você ouviu qual palavra? Digite:");
  if(guess && guess.toLowerCase().trim()===w.toLowerCase()){ toast("🎉 Acertou!"); launchCelebrationConfetti(); }
  else if(guess) toast(`Era: ${w}. Tente de novo!`);
}

// ===== TESTE DE NÍVEL 20 =====
const TEST_Q=[
  {q:"I ___ a student.", opts:["am","is","are"], ans:0, cat:"Gramática"},
  {q:"She ___ to school.", opts:["go","goes","going"], ans:1, cat:"Gramática"},
  {q:"They ___ happy.", opts:["is","are","am"], ans:1, cat:"Gramática"},
  {q:"We ___ English now.", opts:["learn","learning","are learning"], ans:2, cat:"Gramática"},
  {q:"He has ___ brother.", opts:["a","an","the"], ans:0, cat:"Gramática"},
  {q:"What is 'cachorro'?", opts:["cat","dog","bird"], ans:1, cat:"Vocabulário"},
  {q:"What is 'casa'?", opts:["house","car","book"], ans:0, cat:"Vocabulário"},
  {q:"'Happy' means:", opts:["triste","feliz","bravo"], ans:1, cat:"Vocabulário"},
  {q:"What is 'água'?", opts:["water","fire","bread"], ans:0, cat:"Vocabulário"},
  {q:"'Big' is opposite of:", opts:["large","small","tall"], ans:1, cat:"Vocabulário"},
  {q:"Yesterday I ___ to the park.", opts:["go","went","going"], ans:1, cat:"Verbos"},
  {q:"She ___ like coffee.", opts:["don't","doesn't","not"], ans:1, cat:"Verbos"},
  {q:"I ___ water every day.", opts:["drink","drinks","drank"], ans:0, cat:"Verbos"},
  {q:"He ___ TV yesterday.", opts:["watch","watched","watches"], ans:1, cat:"Verbos"},
  {q:"They ___ play soccer.", opts:["can","cans","can to"], ans:0, cat:"Verbos"},
  {q:"If I ___ more time, I would travel.", opts:["have","had","has"], ans:1, cat:"Compreensão"},
  {q:"She said she ___ tired.", opts:["is","was","were"], ans:1, cat:"Compreensão"},
  {q:"I have lived here ___ 2020.", opts:["since","for","in"], ans:0, cat:"Compreensão"},
  {q:"He has been working here ___ 2019.", opts:["since","for","ago"], ans:0, cat:"Compreensão"},
  {q:"I wish I ___ speak English fluently.", opts:["can","could","will"], ans:1, cat:"Compreensão"},
];
let testAnswers={};
function startLevelTest(){
  testAnswers={};
  const box=$("testBox"); if(!box) return;
  box.innerHTML=TEST_Q.map((q,i)=>`<div class="card" style="margin:10px 0"><b>${i+1}. ${q.q} <span class="muted">[${q.cat}]</span></b><div class="row">${q.opts.map((o,j)=>`<button class="btn sec small" id="tq-${i}-${j}" onclick="answerTestNew(${i},${j})">${o}</button>`).join("")}</div></div>`).join("")+`<button class="btn ok" onclick="finishTest()">Ver meu nível →</button><p class="muted" id="testProgress">0 / ${TEST_Q.length} respondidas</p>`;
}
function answerTestNew(qi, oi){
  testAnswers[qi]=oi;
  TEST_Q[qi].opts.forEach((_,j)=>{ const b=$("tq-"+qi+"-"+j); if(b){ b.style.background=j===oi?"#4f46e5":"#eef2ff"; b.style.color=j===oi?"#fff":"#4338ca"; } });
  const done=Object.keys(testAnswers).length;
  const p=$("testProgress"); if(p) p.textContent=`${done} / ${TEST_Q.length} respondidas`;
}
function finishTest(){
  const done=Object.keys(testAnswers).length;
  if(done<TEST_Q.length) return toast(`Responda todas! Faltam ${TEST_Q.length-done}`);
  let score=0; const errCat={};
  TEST_Q.forEach((q,i)=>{ if(testAnswers[i]===q.ans) score++; else errCat[q.cat]=(errCat[q.cat]||0)+1; });
  const level=score>=16?"B2":score>=11?"B1":score>=6?"A2":"A1";
  const weak=Object.entries(errCat).sort((a,b)=>b[1]-a[1])[0]?.[0]||"";
  const msg=level==="A1"?"Começando - foque em To Be e vocabulário básico":level==="A2"?"Básico - treine Past Simple e verbos":level==="B1"?"Intermediário - treine condicionais":"Avançado - parabéns!";
  $("testBox").innerHTML=`<div class="review-box"><b>Seu nível: ${level} - ${score}/${TEST_Q.length}</b><br><span class="muted">${msg}</span>${weak?`<br><b>Você errou mais em: ${weak}</b><br><button class="btn ok small" onclick="switchTab('t9')">Treinar ${weak} agora →</button>`:""}<br><br><button class="btn sec small" onclick="startLevelTest()">Refazer teste</button></div>`;
}

// ===== VERBOS 30 =====
const VERB_Q=[
  {q:"I ___ happy.", opts:["am","is","are"], ans:0}, {q:"She ___ a teacher.", opts:["am","is","are"], ans:1},
  {q:"They ___ friends.", opts:["is","are","am"], ans:1}, {q:"He ___ my brother.", opts:["am","are","is"], ans:2},
  {q:"We ___ ready.", opts:["are","is","am"], ans:0}, {q:"It ___ cold today.", opts:["is","are","am"], ans:0},
  {q:"You ___ kind.", opts:["am","is","are"], ans:2}, {q:"Yesterday I ___ tired.", opts:["was","were","is"], ans:0},
  {q:"They ___ at home yesterday.", opts:["was","were","are"], ans:1}, {q:"She ___ happy last week.", opts:["was","were","is"], ans:0},
  {q:"He ___ to school every day.", opts:["go","goes","going"], ans:1}, {q:"They ___ soccer on Sundays.", opts:["play","plays","playing"], ans:0},
  {q:"She ___ coffee in the morning.", opts:["drink","drinks","drank"], ans:1}, {q:"I ___ English every day.", opts:["study","studies","studying"], ans:0},
  {q:"He ___ TV at night.", opts:["watch","watches","watching"], ans:1}, {q:"We ___ early.", opts:["wake","wakes","woke"], ans:0},
  {q:"She ___ her homework.", opts:["do","does","doing"], ans:1}, {q:"They ___ books.", opts:["read","reads","reading"], ans:0},
  {q:"I ___ to the park yesterday.", opts:["go","went","gone"], ans:1}, {q:"She ___ pizza last night.", opts:["eat","ate","eats"], ans:1},
  {q:"He ___ a book yesterday.", opts:["read","reads","red"], ans:0}, {q:"We ___ a movie last weekend.", opts:["see","saw","seen"], ans:1},
  {q:"They ___ home late.", opts:["come","came","comes"], ans:1}, {q:"I ___ my keys yesterday.", opts:["find","found","finds"], ans:1},
  {q:"She ___ a song yesterday.", opts:["sing","sang","sings"], ans:1}, {q:"He ___ football yesterday.", opts:["play","played","plays"], ans:1},
  {q:"We ___ at the park yesterday.", opts:["play","played","plays"], ans:1}, {q:"I ___ my friend yesterday.", opts:["call","called","calls"], ans:1},
  {q:"She ___ me yesterday.", opts:["help","helped","helps"], ans:1}, {q:"They ___ to school yesterday.", opts:["walk","walked","walks"], ans:1},
];
let verbIdx=0, verbScore=0;
function startVerbTraining(){ verbIdx=0; verbScore=0; renderVerbQ(); }
function renderVerbQ(){
  const box=$("verbBox"); if(!box) return;
  if(verbIdx>=VERB_Q.length){
    box.innerHTML=`<div class="review-box"><b>Verbos concluído! ${verbScore}/${VERB_Q.length}</b><br><button class="btn ok small" onclick="startVerbTraining()">Refazer</button></div>`;
    if(verbScore>=25) launchCelebrationConfetti("🎉 Mestre dos Verbos!");
    return;
  }
  const q=VERB_Q[verbIdx];
  box.innerHTML=`<div class="review-box"><b>${verbIdx+1}/${VERB_Q.length} - ${q.q}</b><div class="row" style="justify-content:center">${q.opts.map((o,i)=>`<button class="btn sec small" onclick="answerVerb(${i})">${o}</button>`).join("")}</div><p class="muted">Acertos: ${verbScore}</p></div>`;
}
function answerVerb(i){
  if(i===VERB_Q[verbIdx].ans){ verbScore++; toast("✅ Correto!"); } else toast(`❌ Era: ${VERB_Q[verbIdx].opts[VERB_Q[verbIdx].ans]}`);
  verbIdx++; renderVerbQ();
}

// ===== ABAS / INIT =====
function switchTab(tabId){
  document.querySelectorAll(".tab-content").forEach(el=>el.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(el=>el.classList.remove("active"));
  const tab=$(tabId); if(tab) tab.classList.add("active");
  const btn=document.querySelector(`[data-tab="${tabId}"]`); if(btn) btn.classList.add("active");
  if(tabId==="t2") renderSavedList();
}
document.addEventListener("DOMContentLoaded", ()=>{
  updateLicenseUI(); renderSavedList();
  if(window.firebaseAuth && window.onAuthStateChanged){
    window.onAuthStateChanged(window.firebaseAuth, (user)=>onAuthChanged(user));
  }
  document.querySelectorAll(".tab-btn").forEach(btn=>{
    btn.addEventListener("click", ()=>switchTab(btn.dataset.tab));
  });
});
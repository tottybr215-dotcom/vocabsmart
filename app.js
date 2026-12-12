// ===== VocabSmart - app.js COMPLETO =====
const ADMIN_EMAILS = ["sostenes.ferreira.br@gmail.com"];
function isAdminEmail(email){ return email && ADMIN_EMAILS.includes(email.toLowerCase().trim()); }

let currentUser = null;
let state = {
  text: "",
  saved: JSON.parse(localStorage.getItem("vocabsmart_saved") || "[]"),
  gradeWords: [],
  gradeWordStatus: [],
  testLevel: null,
  textsUsedToday: parseInt(localStorage.getItem("vocabsmart_texts_today") || "0"),
  lastTextDay: localStorage.getItem("vocabsmart_text_day") || ""
};

// ===== UTILS =====
function toast(msg){
  let t = document.getElementById("toast");
  if(!t){ t = document.createElement("div"); t.id="toast"; t.style.cssText="position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 18px;border-radius:999px;z-index:9999;font-weight:600"; document.body.appendChild(t); }
  t.textContent = msg; t.style.display="block";
  setTimeout(()=>t.style.display="none", 2800);
}
function saveSaved(){ localStorage.setItem("vocabsmart_saved", JSON.stringify(state.saved)); }
function $(id){ return document.getElementById(id); }
function getVoiceRate(key, def){ const el=$(key); return el ? parseFloat(el.value) : def; }
function speak(text, rate=0.9){
  if(!text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate || 0.9;
  speechSynthesis.speak(u);
}
function launchCelebrationConfetti(msg){
  toast(msg || "🎉 Parabéns!");
  for(let i=0;i<30;i++){
    const c=document.createElement("div");
    c.textContent=["🎉","⭐","🎊","💎"][i%4];
    c.style.cssText=`position:fixed;left:${Math.random()*90}vw;top:-20px;font-size:22px;z-index:9999;transition:all 1.5s`;
    document.body.appendChild(c);
    setTimeout(()=>{ c.style.top="90vh"; c.style.opacity="0"; }, 50);
    setTimeout(()=>c.remove(), 1700);
  }
}

// ===== PREMIUM / FREEMIUM =====
function isPremiumActive() {
  if (currentUser && isAdminEmail(currentUser.email)) return true;
  try {
    const local = JSON.parse(localStorage.getItem("vocabsmart_premium") || "null");
    if (local && local.premium && new Date(local.validUntil) > new Date()) return true;
  } catch(_){}
  if (currentUser && currentUser.isPremium) return true;
  return false;
}
function getSavedLimit() { return isPremiumActive() ? Infinity : 100; }
function requirePremium(featureName){
  if (isPremiumActive()) return true;
  toast(`🔒 ${featureName} é Premium. Assine por R$ 9,90/mês!`);
  setTimeout(()=>{ window.location.href = "planos.html"; }, 1200);
  return false;
}
function updateLicenseUI() {
  const badge = document.getElementById("licenseBadge");
  const countEl = document.getElementById("savedCount");
  const lim = getSavedLimit();
  if (badge) badge.textContent = isPremiumActive() ? "Premium Ativo" : `Gratuito (${lim} palavras)`;
  if (countEl) countEl.textContent = isPremiumActive() ? `${state.saved.length} salvas` : `${state.saved.length} / ${lim}`;
  const exBadge = document.getElementById("savedExerciseBadge");
  if (exBadge) exBadge.textContent = `${state.saved.length} palavra(s) salva(s) disponível(is)`;
}
function activatePremiumWithCode(){
  const code = prompt("Cole seu código Premium:");
  if(code && code.trim().toUpperCase() === "VS-PREMIUM-2026"){
    const validUntil = new Date(); validUntil.setDate(validUntil.getDate() + 30);
    localStorage.setItem("vocabsmart_premium", JSON.stringify({premium:true, validUntil: validUntil.toISOString()}));
    updateLicenseUI();
    toast("🎉 Premium ativado por 30 dias!");
  } else { toast("Código inválido."); }
}

// ===== AUTH =====
function onAuthChanged(user){
  currentUser = user ? { email: user.email, uid: user.uid } : null;
  const loginBox = $("loginBox"), userBox = $("userBox"), userEmailEl = $("userEmail");
  if(currentUser){
    if(loginBox) loginBox.style.display="none";
    if(userBox) userBox.style.display="flex";
    if(userEmailEl) userEmailEl.textContent = currentUser.email + (isAdminEmail(currentUser.email) ? " (Admin)" : "");
  } else {
    if(loginBox) loginBox.style.display="block";
    if(userBox) userBox.style.display="none";
  }
  updateLicenseUI();
}
function loginGoogle(){
  if(window.firebaseAuth && window.signInWithPopup){
    const provider = new window.GoogleAuthProvider();
    window.signInWithPopup(window.firebaseAuth, provider).catch(e=>toast("Erro login: "+e.message));
  } else toast("Firebase ainda carregando, tente de novo.");
}
function loginEmail(){
  const email=$("emailInput")?.value, pass=$("passInput")?.value;
  if(!email||!pass) return toast("Preencha e-mail e senha.");
  window.signInWithEmailAndPassword(window.firebaseAuth, email, pass).catch(e=>toast(e.message));
}
function registerEmail(){
  const email=$("emailInput")?.value, pass=$("passInput")?.value;
  if(!email||!pass) return toast("Preencha e-mail e senha.");
  window.createUserWithEmailAndPassword(window.firebaseAuth, email, pass).catch(e=>toast(e.message));
}
function logout(){ if(window.signOut) window.signOut(window.firebaseAuth); }
// ===== PALAVRAS SALVAS =====
function toggleSaveWord(word, btn){
  word = word.toLowerCase().trim();
  const idx = state.saved.findIndex(w=> (typeof w==="string"?w:w.word)===word);
  if(idx>=0){
    state.saved.splice(idx,1);
    if(btn) btn.textContent="☆ Salvar";
    toast(`Removida: ${word}`);
  } else {
    if(state.saved.length >= getSavedLimit()){
      toast(`🔒 Limite de ${getSavedLimit()} palavras no Grátis. Assine Premium!`);
      setTimeout(()=>window.location.href="planos.html",1200);
      return;
    }
    state.saved.push({word, nextReview: Date.now(), interval: 1, ease: 2.5});
    if(btn) btn.textContent="★ Salva";
    toast(`Salva: ${word}`);
    if(isPremiumActive()===false && state.saved.length===90) toast("Você tem 90/100 palavras. Considere o Premium!");
  }
  saveSaved(); updateLicenseUI(); renderSavedList();
}
function renderSavedList(){
  const list=$("savedList"); if(!list) return;
  if(!state.saved.length){ list.innerHTML="<p class='muted'>Nenhuma palavra salva ainda.</p>"; return; }
  list.innerHTML = state.saved.map((w,i)=>{
    const word = typeof w==="string"?w:w.word;
    return `<div class="saved-item"><span>${word}</span><div><button class="btn small sec" onclick="speak('${word}',0.85)">🔊</button><button class="btn small danger" onclick="removeSaved(${i})">✕</button></div></div>`;
  }).join("");
}
function removeSaved(i){ state.saved.splice(i,1); saveSaved(); updateLicenseUI(); renderSavedList(); }
function clearSaved(){ if(confirm("Limpar todas?")){ state.saved=[]; saveSaved(); updateLicenseUI(); renderSavedList(); } }
// ===== TEXTOS / ABA 3 =====
const TEXTS = [
  {level:"A1", title:"My Morning", text:"I wake up at seven. I brush my teeth. I eat breakfast. I go to school. I like my morning."},
  {level:"A1", title:"My Family", text:"I have a small family. My mother is kind. My father is funny. We eat together. We love each other."},
  {level:"A2", title:"At the Market", text:"I went to the market yesterday. I bought apples and bread. The prices were good. I talked to the seller. I came home happy."},
  {level:"B1", title:"A New Job", text:"I started a new job last month. At first it was difficult. Now I understand the tasks. My coworkers help me. I feel more confident every day."},
  {level:"B2", title:"Learning English", text:"Learning English requires patience and consistency. You need to listen, speak, read and write every day. Even fifteen minutes can make a big difference over time."}
];
function canUseTextToday(){
  if(isPremiumActive()) return true;
  const today = new Date().toDateString();
  if(state.lastTextDay !== today){ state.lastTextDay=today; state.textsUsedToday=0; localStorage.setItem("vocabsmart_text_day",today); localStorage.setItem("vocabsmart_texts_today","0"); }
  return state.textsUsedToday < 3;
}
function loadRandomText(){
  if(!canUseTextToday()){ toast("🔒 Limite de 3 textos/dia no Grátis. Assine Premium!"); setTimeout(()=>window.location.href="planos.html",1200); return; }
  const t = TEXTS[Math.floor(Math.random()*TEXTS.length)];
  state.text = t.text;
  const inp=$("inputText"); if(inp) inp.value=t.text;
  const title=$("textTitle"); if(title) title.textContent=`${t.title} - ${t.level}`;
  state.textsUsedToday++; localStorage.setItem("vocabsmart_texts_today", String(state.textsUsedToday));
  renderWordsFromText();
  toast("Texto carregado!");
}
function renderWordsFromText(){
  const box=$("wordList"); if(!box) return;
  const words = [...new Set(state.text.toLowerCase().replace(/[^a-z' ]/g,"").split(/\s+/).filter(w=>w.length>2))];
  box.innerHTML = words.map(w=>`<button class="word-chip" onclick="toggleSaveWord('${w}',this)">☆ ${w}</button>`).join("");
}
function setGradeTargetText(txt){
  state.text = txt; const inp=$("inputText"); if(inp) inp.value=txt;
  renderWordsFromText(); switchTab('t3');
}
// ===== AVALIAÇÃO / GRADE =====
let gradeWords = [], gradeWordStatus = [];
function startGrade(){
  const text = ($("inputText")?.value || state.text || "").trim();
  if(!text) return toast("Cole um texto primeiro.");
  gradeWords = text.replace(/[^a-zA-Z' ]/g,"").split(/\s+/).filter(Boolean);
  gradeWordStatus = gradeWords.map(()=> "pending");
  renderGradeWords(); toast("Agora leia em voz alta!");
}
function renderGradeWords(){
  const box=$("gradeBox"); if(!box) return;
  box.innerHTML = gradeWords.map((w,i)=>`<span id="gw-${i}" class="gw pending" onclick="speak('${w}',0.8)">${w}</span>`).join(" ");
}
function evaluateGradeWithSpeech(){
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRec) return toast("Use Chrome/Edge para avaliação por voz.");
  toast("🎤 Ouvindo... leia o texto!");
  const rec = new SpeechRec(); rec.lang="en-US"; rec.continuous=false;
  rec.onresult=(e)=>{
    const heard = e.results[0][0].transcript.toLowerCase();
    gradeWords.forEach((w,i)=>{
      const el=$("gw-"+i); if(!el) return;
      if(heard.includes(w.toLowerCase())){ gradeWordStatus[i]="ev-green"; el.className="gw ev-green"; }
      else { gradeWordStatus[i]="ev-red"; el.className="gw ev-red"; }
    });
    showGradeFeedback();
  };
  rec.onerror=()=>toast("Não ouvi. Tente de novo.");
  try{ rec.start(); }catch(_){}
}
// ===== 5.3 FEEDBACK INTELIGENTE =====
function showGradeFeedback(){
  const total = gradeWords.length || 1;
  const g = gradeWordStatus.filter(s=>s==="ev-green").length;
  const y = gradeWordStatus.filter(s=>s==="ev-yellow").length;
  const r = gradeWordStatus.filter(s=>s==="ev-red").length;
  const pct = Math.round(((g + y*0.65)/total)*100);
  let msg="", tip="";
  if(pct>=90){ msg="🟢 Excelente! Pronúncia quase perfeita!"; tip="Dica: agora tente ler mais rápido, em 1.0x, sem pausar."; }
  else if(pct>=70){ msg="🟡 Quase lá! Boa fluência!"; tip="Dica: foque nas palavras em amarelo."; }
  else if(pct>=40){ msg="🔴 Precisa treinar mais, mas você consegue!"; tip="Dica: clique nas palavras vermelhas e use 🐢 Super Lento."; }
  else { msg="🔴 Começando, é normal!"; tip="Dica: ouça em 0.7x primeiro, depois tente ler."; }
  // FREEMIUM: grátis vê só a nota
  if(!isPremiumActive()){
    const box=$("gradeFeedbackBox");
    if(box){ box.style.display="block"; box.innerHTML=`<b>${msg} - ${pct}%</b><br><span class="muted">🔒 Feedback completo é Premium. <a href="planos.html">Assinar por R$ 9,90</a></span>`; }
    return pct;
  }
  const redWords = gradeWords.filter((w,i)=> gradeWordStatus[i]==="ev-red");
  const yellowWords = gradeWords.filter((w,i)=> gradeWordStatus[i]==="ev-yellow");
  const box = $("gradeFeedbackBox");
  if(box){
    box.style.display="block";
    box.innerHTML = `<b style="font-size:1.05rem">${msg} - ${pct}%</b><br><span class="muted">${tip}</span>
    ${redWords.length ? `<div style="margin-top:10px"><b>🔴 Treinar agora:</b> ${redWords.map(w=>`<button class="btn small danger" style="margin:2px" onclick="speak('${w}',0.6)">${w}</button>`).join("")}</div>` : ""}
    ${yellowWords.length ? `<div style="margin-top:6px"><b>🟡 Refinar:</b> ${yellowWords.map(w=>`<button class="btn small sec" style="margin:2px" onclick="speak('${w}',0.85)">${w}</button>`).join("")}</div>` : ""}
    <div class="row" style="margin-top:10px;justify-content:center">
      <button class="btn small ok" onclick="practiceWrongWordsNow()">🎯 Praticar só as erradas agora</button>
      <button class="btn small sec" onclick="startShadowing()">🎤 Fazer Shadowing deste texto</button>
    </div>`;
  }
  return pct;
}
function practiceWrongWordsNow(){
  const wrong = gradeWords.filter((w,i)=> gradeWordStatus[i]==="ev-red" || gradeWordStatus[i]==="ev-yellow");
  if(!wrong.length) return toast("Nenhuma palavra errada! 🎉");
  setGradeTargetText(wrong.join(" "));
  toast(`${wrong.length} palavra(s) carregadas!`);
}
// ===== SRS - REVISÃO INTELIGENTE (PREMIUM) =====
function startSRSReview(){
  if(!requirePremium("Revisão Inteligente SRS")) return;
  const now = Date.now();
  const due = state.saved.filter(w=> !w.nextReview || w.nextReview <= now);
  const box=$("reviewContent"); if(!box) return;
  if(!due.length){ box.innerHTML=`<div class="review-box"><b>🎉 Nenhuma revisão pendente!</b><br><span class="muted">Volte mais tarde.</span></div>`; return; }
  const item = due[0];
  const word = typeof item==="string"?item:item.word;
  box.innerHTML=`<div class="review-box"><div class="muted">🧠 SRS - ${due.length} pendente(s)</div><div style="font-size:1.8rem;font-weight:800;margin:12px 0">${word}</div><button class="btn sec small" onclick="speak('${word}',0.85)">🔊 Ouvir</button><div class="row" style="justify-content:center;margin-top:12px"><button class="btn danger small" onclick="gradeSRS('${word}',0)">❌ Esqueci</button><button class="btn sec small" onclick="gradeSRS('${word}',1)">😐 Lembrei</button><button class="btn ok small" onclick="gradeSRS('${word}',2)">✅ Sei bem</button></div></div>`;
  speak(word, 0.85);
}
function gradeSRS(word, quality){
  const item = state.saved.find(w=> (typeof w==="string"?w:w.word)===word);
  if(!item) return;
  if(typeof item==="string"){ const idx=state.saved.indexOf(item); state.saved[idx]={word:item, nextReview:Date.now(), interval:1, ease:2.5}; }
  const it = state.saved.find(w=> (typeof w==="string"?w:w.word)===word);
  if(quality===0){ it.interval=1; it.ease=Math.max(1.3, (it.ease||2.5)-0.2); }
  else if(quality===1){ it.interval=(it.interval||1)*2; }
  else { it.interval=(it.interval||1)*3; it.ease=(it.ease||2.5)+0.1; }
  it.nextReview = Date.now() + it.interval*24*60*60*1000;
  saveSaved(); toast("Revisão salva!"); startSRSReview();
}

// ===== 5.2 SHADOWING (PREMIUM) =====
let shadowQueue=[], shadowIdx=0;
function startShadowing(){
  if(!requirePremium("Shadowing")) return;
  const text = ($("inputText")?.value || state.text || "").trim();
  if(!text) return toast("Cole um texto na Aba 3 primeiro.");
  shadowQueue = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if(!shadowQueue.length) shadowQueue=[text];
  shadowIdx=0; renderShadowCard(); switchTab('t3');
}
function renderShadowCard(){
  const cont=$("reviewContent"); if(!cont) return;
  if(shadowIdx >= shadowQueue.length){ cont.innerHTML=`<div class="review-box"><b>🎉 Shadowing concluído!</b></div>`; return; }
  const frase = shadowQueue[shadowIdx];
  cont.innerHTML=`<div class="review-box"><div class="muted">🎤 Shadowing · Frase ${shadowIdx+1} de ${shadowQueue.length}</div><div style="font-size:1.3rem;font-weight:800;margin:10px 0">${frase}</div><div id="shadowResult" class="muted">Ouça, depois repita em voz alta.</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn sec small" onclick="speak('${frase.replace(/'/g,"\\'")}', getVoiceRate('rateAll',0.85))">🔊 Ouvir de novo</button><button class="btn ok small" onclick="evaluateShadowing()">🎤 Avaliar minha fala</button><button class="btn gray small" onclick="shadowIdx++;renderShadowCard()">Próxima →</button></div></div>`;
  speak(frase, getVoiceRate('rateAll',0.85));
}
function evaluateShadowing(){
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const box=$("shadowResult");
  if(!SpeechRec){ if(box) box.textContent="Microfone não suportado. Use Chrome/Edge."; return; }
  if(box) box.textContent="🎤 Ouvindo você...";
  const rec=new SpeechRec(); rec.lang="en-US"; rec.interimResults=false;
  rec.onresult=(e)=>{
    const heard=e.results[0][0].transcript;
    const target=shadowQueue[shadowIdx].toLowerCase().replace(/[^a-z ]/g,"").split(/\s+/);
    const got=heard.toLowerCase().replace(/[^a-z ]/g,"").split(/\s+/);
    let greens=0; target.forEach(w=>{ if(got.includes(w)) greens++; });
    const pct=Math.round(greens/target.length*100);
    const nota=pct>=85?"🟢 Excelente!":pct>=60?"🟡 Quase lá!":"🔴 Tente de novo, devagar";
    if(box) box.innerHTML=`<b>${nota} - ${pct}%</b><br>Você disse: "${heard}"`;
    if(pct>=85) launchCelebrationConfetti(`🎉 ${pct}% no Shadowing!`);
  };
  rec.onerror=()=>{ if(box) box.textContent="Não captou voz. Tente de novo."; };
  try{ rec.start(); }catch(_){}
}
// ===== ABA 6 - VOGAL FINAL & TO BE =====
function checkVowelExercise(){
  const ans = ($("vowelAnswer")?.value || "").toLowerCase().trim();
  if(!ans) return toast("Digite a resposta.");
  if(["a","e","i","o","u"].includes(ans)) toast("✅ Correto! Vogais: A E I O U");
  else toast("❌ Tente de novo. Vogais são A, E, I, O, U");
}
function checkToBe(){
  const ans = ($("toBeAnswer")?.value || "").toLowerCase().trim();
  if(ans==="am" || ans==="is" || ans==="are") toast("✅ Correto! I am, You are, He/She is");
  else toast("❌ Tente: am, is ou are");
}
// ===== ABA 7 - EXERCÍCIOS COM SALVAS =====
function startSavedExercise(){
  if(!state.saved.length) return toast("Salve palavras primeiro na Aba 3.");
  const words = state.saved.map(w=> typeof w==="string"?w:w.word);
  const w = words[Math.floor(Math.random()*words.length)];
  const box=$("exerciseBox"); if(!box) return;
  box.innerHTML=`<div class="review-box"><div class="muted">🎯 Exercício - O que significa?</div><div style="font-size:1.6rem;font-weight:800;margin:10px 0">${w}</div><button class="btn sec small" onclick="speak('${w}',0.85)">🔊 Ouvir</button><button class="btn ok small" onclick="startSavedExercise()">Próxima →</button></div>`;
  speak(w, 0.85);
}
function startListeningExercise(){
  if(!state.saved.length) return toast("Salve palavras primeiro.");
  const words = state.saved.map(w=> typeof w==="string"?w:w.word);
  const w = words[Math.floor(Math.random()*words.length)];
  speak(w, 0.8);
  const guess = prompt(`Você ouviu qual palavra? Digite:`);
  if(guess && guess.toLowerCase().trim()===w.toLowerCase()){ toast("🎉 Acertou!"); launchCelebrationConfetti(); }
  else if(guess) toast(`Era: ${w}. Tente de novo!`);
}
// ===== TESTE DE NÍVEL =====
const TEST_Q = [
  {q:"I ___ a student.", opts:["am","is","are"], ans:0},
  {q:"She ___ to school.", opts:["go","goes","going"], ans:1},
  {q:"They ___ happy.", opts:["is","are","am"], ans:1},
  {q:"He ___ like coffee.", opts:["don't","doesn't","not"], ans:1},
  {q:"We ___ English now.", opts:["learn","learning","are learning"], ans:2}
];
let testIdx=0, testScore=0;
function startLevelTest(){
  testIdx=0; testScore=0; renderTestQ();
}
function renderTestQ(){
  const box=$("testBox"); if(!box) return;
  if(testIdx>=TEST_Q.length){
    const level = testScore>=4?"B1":testScore>=2?"A2":"A1";
    box.innerHTML=`<div class="review-box"><b>Seu nível: ${level} - ${testScore}/${TEST_Q.length}</b><br><button class="btn ok small" onclick="startLevelTest()">Refazer</button></div>`;
    return;
  }
  const q=TEST_Q[testIdx];
  box.innerHTML=`<div class="review-box"><b>${testIdx+1}. ${q.q}</b><div class="row" style="justify-content:center;margin-top:10px">${q.opts.map((o,i)=>`<button class="btn sec small" onclick="answerTest(${i})">${o}</button>`).join("")}</div></div>`;
}
function answerTest(i){
  if(i===TEST_Q[testIdx].ans){ testScore++; toast("✅ Correto!"); }
  else toast("❌ Ops, tente a próxima.");
  testIdx++; renderTestQ();
}
// ===== ABAS =====
function switchTab(tabId){
  document.querySelectorAll(".tab-content").forEach(el=>el.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(el=>el.classList.remove("active"));
  const tab=$(tabId); if(tab) tab.classList.add("active");
  const btn=document.querySelector(`[data-tab="${tabId}"]`); if(btn) btn.classList.add("active");
  if(tabId==="t2") renderSavedList();
  if(tabId==="t4") startSRSReview();
}
// ===== INIT =====
document.addEventListener("DOMContentLoaded", ()=>{
  updateLicenseUI();
  renderSavedList();
  // Firebase Auth listener
  if(window.firebaseAuth && window.onAuthStateChanged){
    window.onAuthStateChanged(window.firebaseAuth, (user)=> onAuthChanged(user));
  }
  // Botões de aba
  document.querySelectorAll(".tab-btn").forEach(btn=>{
    btn.addEventListener("click", ()=> switchTab(btn.dataset.tab));
  });
  // Limite de textos reset
  const today = new Date().toDateString();
  if(state.lastTextDay !== today){ state.textsUsedToday=0; }
});
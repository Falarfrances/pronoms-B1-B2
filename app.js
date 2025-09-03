/* =====================================================
   Les pronoms compléments (B1–B2) — UI + Logique
   Thème clair, gamification (XP, streak), confetti.
   ===================================================== */

const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

function trimSpaces(s){ return (s ?? "").toString().replace(/\s+/g, " ").trim(); }
function normalizeApos(s){ return s.replace(/[\u2019\u2018]/g, "'"); }
function stripTrailingPunct(s){ return s.replace(/[.?!;:]+$/g, ""); }
function normalize(s){ return stripTrailingPunct(normalizeApos(trimSpaces(s))).toLowerCase(); }
function removeDiacritics(s){ return s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function almostAccentMatch(input, expected){
  const a = removeDiacritics(normalize(input));
  const b = removeDiacritics(normalize(expected));
  const exact = normalize(input) === normalize(expected);
  return (!exact && a === b);
}
function eqAny(input, answers){
  const n = normalize(input);
  return answers.some(ans => normalize(ans) === n);
}
function eqAnyAccentInsensitive(input, answers){
  const n = removeDiacritics(normalize(input));
  return answers.some(ans => removeDiacritics(normalize(ans)) === n);
}

// ---------- Exercises data ----------
const EXERCISES = [
  { id:"ex1", title:"Exercice 1 — Réfléchis (à trous)", hint:"Complétez avec le pronom réfléchi approprié.", type:"cloze",
    items:[
      { id:"1a", label:"a)", before:"Je ", after:" douche rapidement.", answers:["me"] },
      { id:"1b", label:"b)", before:"Ils ", after:" disputent souvent.", answers:["se"] },
      { id:"1c", label:"c)", before:"Nous ", after:" promenons après le dîner.", answers:["nous"] },
    ]},
  { id:"ex2", title:"Exercice 2 — COD (transformation)", hint:"Remplacez le COD par un pronom et réécrivez la phrase.", type:"sentence",
    items:[
      { id:"2a", label:"a)", prompt:"Tu vois Marie tous les jours.", answers:["Tu la vois tous les jours."] },
      { id:"2b", label:"b)", prompt:"J’ai rencontré tes parents hier.", answers:["Je les ai rencontrés hier."] },
      { id:"2c", label:"c)", prompt:"Est-ce que tu connais cette chanson ?", answers:["Oui, je la connais.","Je la connais."] },
    ]},
  { id:"ex3", title:"Exercice 3 — COI (QCM)", hint:"Choisissez la bonne réponse.", type:"qcm",
    items:[{ id:"3a", question:"Tu écris à tes grands-parents ?", options:["Oui, je les écris.","Oui, je leur écris.","Oui, j’y écris."], correct:1 }]},
  { id:"ex4", title:"Exercice 4 — y (à trous)", hint:"Complétez avec y.", type:"sentence",
    items:[
      { id:"4a", label:"a)", prompt:"Je vais souvent à la bibliothèque → …", answers:["J’y vais souvent.","J'y vais souvent."] },
      { id:"4b", label:"b)", prompt:"Tu penses à ton avenir ? → Oui, …", answers:["Oui, j’y pense beaucoup.","Oui, j'y pense beaucoup."] },
      { id:"4c", label:"c)", prompt:"Ils participent au projet ? → Oui, …", answers:["Oui, ils y participent activement."] },
    ]},
  { id:"ex5", title:"Exercice 5 — en (à trous)", hint:"Complétez avec en.", type:"sentence",
    items:[
      { id:"5a", label:"a)", prompt:"Il a acheté trois pommes. → …", answers:["Il en a acheté trois."] },
      { id:"5b", label:"b)", prompt:"Nous avons besoin d’un stylo. → …", answers:["Nous en avons besoin."] },
      { id:"5c", label:"c)", prompt:"Elle parle de ses problèmes ? → …", answers:["Oui, elle en parle souvent."] },
    ]},
  { id:"ex6", title:"Exercice 6 — Transformation", hint:"Remplacez le groupe souligné par un pronom approprié (réécrivez la phrase).", type:"sentence",
    items:[
      { id:"6a", label:"a)", prompt:"Je téléphone à ma sœur.", answers:["Je lui téléphone."] },
      { id:"6b", label:"b)", prompt:"Nous admirons ce paysage.", answers:["Nous l’admirons.","Nous l'admirons."] },
      { id:"6c", label:"c)", prompt:"Ils se moquent de leurs collègues.", answers:["Ils s’en moquent.","Ils s'en moquent."] },
    ]},
  { id:"ex7", title:"Exercice 7 — Réfléchis + COD (à trous)", hint:"Complétez avec le pronom réfléchi.", type:"cloze",
    items:[
      { id:"7a", label:"a)", before:"Elle ", after:" regarde dans le miroir.", answers:["se"] },
      { id:"7b", label:"b)", before:"Ils ", after:" coupent les cheveux eux-mêmes.", answers:["se"] },
      { id:"7c", label:"c)", before:"Nous ", after:" retrouvons au café.", answers:["nous"] },
    ]},
  { id:"ex8", title:"Exercice 8 — Ordre des pronoms (QCM)", hint:"Mettez les pronoms au bon endroit.", type:"qcm",
    items:[{ id:"8a", question:"Tu donnes le livre à Paul ?", options:["Oui, je le lui donne.","Oui, je lui le donne.","Oui, je donne le lui."], correct:0 }]},
  { id:"ex9", title:"Exercice 9 — Compléter (COD/COI/y)", hint:"Complétez avec le pronom correct.", type:"cloze",
    items:[
      { id:"9a", label:"a)", before:"Tu attends tes amis ? Oui, je ", after:" attends.", answers:["les"] },
      { id:"9b", label:"b)", before:"Vous répondez au professeur ? Oui, nous ", after:" répondons.", answers:["lui"] },
      { id:"9c", label:"c)", before:"Ils pensent à leurs vacances ? Oui, ils ", after:" pensent.", answers:["y"] },
    ]},
  { id:"ex10", title:"Exercice 10 — Double pronom (transformation)", hint:"Réécrivez en utilisant les deux pronoms (COD avant COI).", type:"sentence",
    items:[
      { id:"10a", label:"a)", prompt:"J’apporte les fleurs à ma mère.", answers:["Je les lui apporte."] },
      { id:"10b", label:"b)", prompt:"Tu donnes le stylo à ton frère.", answers:["Tu le lui donnes."] },
    ]},
  { id:"ex11", title:"Exercice 11 — Réfléchis (à trous)", hint:"Complétez avec le pronom réfléchi correct.", type:"cloze",
    items:[
      { id:"11a", label:"a)", before:"Nous ", after:" souvenons de ce voyage.", answers:["nous"] },
      { id:"11b", label:"b)", before:"Ils ", after:" intéressent beaucoup à la politique.", answers:["se","s'"] },
      { id:"11c", label:"c)", before:"Je ", after:" méfie de cette personne.", answers:["me"] },
    ]},
  { id:"ex12", title:"Exercice 12 — COD / COI (à trous)", hint:"Complétez avec le pronom approprié.", type:"cloze",
    items:[
      { id:"12a", label:"a)", before:"J’attends Pierre → Je ", after:" attends.", answers:["l'","l’"] },
      { id:"12b", label:"b)", before:"Elle écrit à ses amis → Elle ", after:" écrit.", answers:["leur"] },
      { id:"12c", label:"c)", before:"Nous cherchons la solution → Nous ", after:" cherchons.", answers:["la"] },
    ]},
  { id:"ex13", title:"Exercice 13 — y vs en (QCM)", hint:"Choisissez la bonne réponse.", type:"qcm",
    items:[{ id:"13a", question:"Est-ce que tu as déjà visité Paris ?", options:["Oui, j’y ai déjà visité.","Oui, j’en ai déjà visité.","Oui, j’y suis déjà allé."], correct:2 }]},
  { id:"ex14", title:"Exercice 14 — Reformulation", hint:"Remplacez le groupe par le pronom correct et réécrivez la phrase.", type:"sentence",
    items:[
      { id:"14a", label:"a)", prompt:"Je voudrais de l’eau.", answers:["J’en voudrais.","J'en voudrais."] },
      { id:"14b", label:"b)", prompt:"Tu parles de ton voyage ?", answers:["Tu en parles ?"] },
      { id:"14c", label:"c)", prompt:"Il s’occupe de ses enfants.", answers:["Il s’en occupe.","Il s'en occupe."] },
    ]},
  { id:"ex15", title:"Exercice 15 — Production guidée", hint:"Réécrivez en utilisant au moins deux pronoms compléments (modèle attendu).", type:"sentence",
    items:[
      { id:"15a", label:"a)", prompt:"Je raconte l’histoire à mes enfants.", answers:["Je la leur raconte."] },
      { id:"15b", label:"b)", prompt:"Tu prêtes ta voiture à ton ami.", answers:["Tu la lui prêtes."] },
      { id:"15c", label:"c)", prompt:"Nous envoyons une carte postale à nos grands-parents.", answers:["Nous la leur envoyons."] },
    ]},
];

function buildExercises(){
  const root = $("#exercises-root");
  EXERCISES.forEach((ex, idx) => {
    const exEl = document.createElement("section");
    exEl.className = "exercise card";
    exEl.id = ex.id;

    const title = document.createElement("h3");
    title.textContent = `${idx+1}. ${ex.title}`;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `<span class="badge">${ex.type.toUpperCase()}</span> · <a href="#${ex.id}" aria-label="Aller à l’exercice">#</a>`;

    const itemsBox = document.createElement("div");
    itemsBox.className = "items";

    if(ex.type === "qcm"){
      ex.items.forEach((it) => {
        const item = document.createElement("div");
        item.className = "item qcm";
        item.dataset.itemId = it.id;

        const lab = document.createElement("div");
        lab.className = "label";
        lab.textContent = "•";
        const content = document.createElement("div");
        content.className = "content";

        const q = document.createElement("div");
        q.textContent = it.question;
        content.appendChild(q);

        it.options.forEach((opt, i) => {
          const optEl = document.createElement("label");
          optEl.className = "option";
          const inp = document.createElement("input");
          inp.type = "radio";
          inp.name = it.id;
          inp.value = i;
          inp.setAttribute("aria-label", opt);
          optEl.appendChild(inp);
          optEl.append(opt);
          content.appendChild(optEl);
        });

        const fb = document.createElement("div");
        fb.className = "feedback";
        content.appendChild(fb);

        item.append(lab, content);
        itemsBox.appendChild(item);
      });
    } else if (ex.type === "cloze"){
      ex.items.forEach((it) => {
        const item = document.createElement("div");
        item.className = "item";
        item.dataset.itemId = it.id;

        const lab = document.createElement("div");
        lab.className = "label";
        lab.textContent = it.label;
        const content = document.createElement("div");
        content.className = "content";

        const row = document.createElement("div");
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "…";
        input.setAttribute("aria-label", `Réponse pour ${it.label}`);
        row.append(it.before ?? "", input, it.after ?? "");
        content.appendChild(row);

        const fb = document.createElement("div");
        fb.className = "feedback";
        content.appendChild(fb);

        item.append(lab, content);
        itemsBox.appendChild(item);
        item.dataset.answers = JSON.stringify(it.answers);
      });
    } else if (ex.type === "sentence"){
      ex.items.forEach((it) => {
        const item = document.createElement("div");
        item.className = "item";
        item.dataset.itemId = it.id;

        const lab = document.createElement("div");
        lab.className = "label";
        lab.textContent = it.label ?? "•";
        const content = document.createElement("div");
        content.className = "content";

        const prompt = document.createElement("div");
        prompt.className = "prompt";
        prompt.textContent = it.prompt;
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Réécrivez la phrase ici…";
        input.setAttribute("aria-label", `Réponse pour ${it.label || it.id}`);

        const fb = document.createElement("div");
        fb.className = "feedback";

        content.append(prompt, input, fb);
        item.append(lab, content);
        itemsBox.appendChild(item);
        item.dataset.answers = JSON.stringify(it.answers);
      });
    }

    const actions = document.createElement("div");
    actions.className = "actions";
    const bCheck = document.createElement("button");
    bCheck.className = "btn primary";
    bCheck.textContent = "Vérifier";
    const bShow = document.createElement("button");
    bShow.className = "btn";
    bShow.textContent = "Afficher la correction";
    const bReset = document.createElement("button");
    bReset.className = "btn";
    bReset.textContent = "Réinitialiser";

    actions.append(bCheck, bShow, bReset);

    const hint = document.createElement("p");
    hint.className = "meta";
    hint.textContent = ex.hint;

    exEl.append(title, meta, hint, itemsBox, actions);
    root.appendChild(exEl);

    bCheck.addEventListener("click", () => checkExercise(exEl));
    bShow.addEventListener("click", () => showSolutions(exEl));
    bReset.addEventListener("click", () => resetExercise(exEl));
  });
}

function inputsOfExercise(exEl){
  const textInputs = $$("input[type='text']", exEl);
  const radios = $$("input[type='radio']", exEl);
  return { textInputs, radios };
}

function getExpected(itemEl){
  try { return JSON.parse(itemEl.dataset.answers || "[]"); }
  catch(e){ return []; }
}

function setFeedback(el, ok, msg){
  const box = $(".feedback", el);
  if(!box) return;
  box.innerHTML = "";
  const p = document.createElement("p");
  const state = document.createElement("span");
  state.className = "state " + (ok === true ? "ok" : ok === "hint" ? "hint" : "err");
  state.textContent = ok === true ? "✔ Correct" : ok === "hint" ? "ℹ Accent manquant" : "✘ Incorrect";
  const txt = document.createElement("span");
  txt.textContent = msg ? " – " + msg : "";
  p.append(state, txt);
  box.appendChild(p);
}

function checkExercise(exEl){
  const items = $$(".item", exEl);
  items.forEach(item => {
    const answers = getExpected(item);
    if($$(".option input", item).length){
      const radioInputs = $$("input[type='radio']", item);
      const selected = radioInputs.find(r => r.checked);
      const correctIndex = (function(){
        const exObj = EXERCISES.find(e => e.id === exEl.id);
        const itId = item.dataset.itemId;
        const it = exObj?.items?.find(i => i.id === itId);
        return it?.correct ?? 0;
      })();
      if(selected && Number(selected.value) === Number(correctIndex)){
        setFeedback(item, true, "");
        item.dataset.state = "ok";
      } else {
        setFeedback(item, false, "Choisissez la bonne option.");
        item.dataset.state = "err";
      }
    } else {
      const input = $("input[type='text']", item);
      if(!input){ return; }
      const val = input.value;
      if(eqAny(val, answers)){
        setFeedback(item, true, "");
        item.dataset.state = "ok";
      } else if(eqAnyAccentInsensitive(val, answers)){
        setFeedback(item, "hint", "Ajoutez les accents corrects.");
        item.dataset.state = "hint";
      } else {
        setFeedback(item, false, "Vérifiez le pronom / l’ordre / l’élision.");
        item.dataset.state = "err";
      }
    }
  });
  updateGlobalScore();
}

function showSolutions(exEl){
  const items = $$(".item", exEl);
  items.forEach(item => {
    const answers = getExpected(item);
    const box = $(".feedback", item);
    if(!box) return;
    const p = document.createElement("p");
    p.innerHTML = `<span class="state hint">Solution :</span> ${answers.map(a => `<code>${a}</code>`).join(" ou ")}`;
    box.appendChild(p);
  });
}

function resetExercise(exEl){
  const { textInputs, radios } = inputsOfExercise(exEl);
  textInputs.forEach(inp => inp.value = "");
  radios.forEach(r => r.checked = false);
  $$(".feedback", exEl).forEach(f => f.innerHTML = "");
  $$(".item", exEl).forEach(it => { delete it.dataset.state; delete it.dataset.okOnce; });
  updateGlobalScore();
}

function updateGlobalScore(){
  const total = 38;
  const items = $$(".item");
  let okCount = 0;
  items.forEach(it => { if(it.dataset.state === "ok"){ okCount += 1; } });
  $("#progress").value = okCount;
  $("#score-text").textContent = `Score : ${okCount} / ${total}`;
}

function checkAll(){
  $$(".exercise").forEach(ex => checkExercise(ex));
  const review = $("#review");
  review.innerHTML = "";
  const wrong = $$(".item:not([data-state='ok'])");
  if(wrong.length === 0){
    review.innerHTML = `<div class="recap-item"><strong>Bravo !</strong> Tout est correct 🎉</div>`;
    return;
  }
  wrong.forEach(it => {
    const ex = it.closest(".exercise");
    const id = it.dataset.itemId || ex.id;
    const link = document.createElement("div");
    link.className = "recap-item";
    const a = document.createElement("a");
    a.href = `#${ex.id}`;
    a.textContent = `Aller à l’exercice « ${ex.querySelector("h3").textContent} » (élément ${id})`;
    link.appendChild(a);
    const fb = $(".feedback", it);
    if(fb && fb.textContent.trim()){
      const m = document.createElement("div");
      m.textContent = fb.textContent.trim();
      link.appendChild(m);
    }
    review.appendChild(link);
  });
}

function resetAll(){
  $$(".exercise").forEach(ex => resetExercise(ex));
  $("#review").innerHTML = "";
}

// ---------- Gamification ----------
const store = {
  get xp(){ return Number(localStorage.getItem("vff_xp") || 0); },
  set xp(v){ localStorage.setItem("vff_xp", String(v)); },
  get streak(){ return Number(localStorage.getItem("vff_streak") || 0); },
  set streak(v){ localStorage.setItem("vff_streak", String(v)); },
};

function updateKPI(){
  const xpEl = document.getElementById("xp");
  const stEl = document.getElementById("streak");
  if(xpEl) xpEl.textContent = store.xp;
  if(stEl) stEl.textContent = store.streak;
}

function celebrate(){
  const c = document.createElement("div");
  c.className = "confetti";
  for(let i=0;i<24;i++){
    const s = document.createElement("i");
    s.style.left = (Math.random()*100) + "vw";
    s.style.top = (Math.random()*10) + "vh";
    s.style.transform = `translateY(${Math.random()*-40}px)`;
    c.appendChild(s);
  }
  document.body.appendChild(c);
  setTimeout(()=>c.remove(), 1100);
}

// Override updateGlobalScore to grant XP on newly correct items
const _updateGlobalScoreBase = updateGlobalScore;
updateGlobalScore = function(){
  const total = 38;
  const items = $$(".item");
  let okCount = 0, newlyOk = 0;
  items.forEach(it => {
    if(it.dataset.state === "ok"){ okCount += 1; }
    if(it.dataset.state === "ok" && !it.dataset.okOnce){
      it.dataset.okOnce = "1";
      newlyOk += 1;
    }
  });
  $("#progress").value = okCount;
  $("#score-text").textContent = `Score : ${okCount} / ${total}`;

  if(newlyOk > 0){
    store.xp = store.xp + newlyOk * 10;
    store.streak = store.streak + newlyOk;
    updateKPI();
  }

  if(okCount === total){ celebrate(); }
};

// Reset keeps XP, resets streak
const _resetAllBase = resetAll;
resetAll = function(){
  $$(".exercise").forEach(ex => resetExercise(ex));
  $("#review").innerHTML = "";
  store.streak = 0;
  updateKPI();
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  buildExercises();
  updateGlobalScore();
  updateKPI();
  $("#check-all").addEventListener("click", checkAll);
  $("#reset-all").addEventListener("click", resetAll);
  $("#print").addEventListener("click", () => window.print());
});

// Quiz module extracted from app.js. Behavior and visible UI are intentionally unchanged.
export function initQuiz({ getItems, modal, closeDetail }) {
// Ver.0.12.0: lightweight quiz using the existing pictogram data and images.

// Ver.0.13.0: shareable quiz invitation and result.
// Ver.0.13.2: open quiz panel on demand and isolate quiz image rendering.
const QUIZ_URL=()=>location.href.split("#")[0]+"#quiz";
const quizModeNames={meaning:"意味当てクイズ",english:"英語表記クイズ",pictogram:"ピクトグラムクイズ"};
function quizInviteText(){return `鹿児島弁ピクトグラムクイズに挑戦しよう！\nあなたは10問中何問正解できる？\n${QUIZ_URL()}\n#鹿児島弁ピクトグラム #鹿児島弁クイズ`;}
function quizResultText(){const total=quizQuestions.length,rate=Math.round(quizScore/total*100);return `【鹿児島弁クイズ結果】\n${quizModeNames[quizMode]}：${quizScore} / ${total}問正解（正答率${rate}%）\nあなたも挑戦してみませんか？\n${QUIZ_URL()}\n#鹿児島弁ピクトグラム #鹿児島弁クイズ`;}
async function shareQuiz(kind){const isResult=kind==="result",title=isResult?"鹿児島弁クイズに挑戦！":"鹿児島弁ピクトグラムクイズ";const text=isResult?quizResultText():quizInviteText();const url=QUIZ_URL();if(navigator.share){try{await navigator.share({title,text,url});return;}catch(e){if(e&&e.name==="AbortError")return;}}try{await navigator.clipboard.writeText(text);alert("共有用の文章をコピーしました");}catch(e){prompt("共有用の文章をコピーしてください",text);}}
function shareQuizX(kind){const text=kind==="result"?quizResultText():quizInviteText();window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(text),"_blank","noopener");}

let quizMode="meaning",quizQuestions=[],quizIndex=0,quizScore=0,quizLocked=false;
const QUIZ_LENGTH=10;
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeQuizQuestions(mode){
  return shuffle(getItems()).slice(0,Math.min(QUIZ_LENGTH,getItems().length)).map(answer=>{
    const distractors=shuffle(getItems().filter(x=>x.id!==answer.id)).slice(0,3);
    const choices=shuffle([answer,...distractors]);
    return {answer,choices};
  });
}
function startQuiz(mode){
  // Close any open pictogram detail dialog before entering quiz mode.
  // This prevents the detail image/content from overlapping the quiz screen.
  if(!modal.classList.contains("hidden"))closeDetail();
  quizMode=mode;quizQuestions=makeQuizQuestions(mode);quizIndex=0;quizScore=0;quizLocked=false;
  $("quizStart").classList.add("hidden");$("quizResult").classList.add("hidden");$("quizPlay").classList.remove("hidden");
  const labels={meaning:"意味当てクイズ",english:"英語表記クイズ",pictogram:"ピクトグラムクイズ"};
  $("quizModeLabel").textContent=labels[mode];renderQuizQuestion();
  document.getElementById("quiz").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderQuizQuestion(){
  const q=quizQuestions[quizIndex],a=q.answer;
  quizLocked=false;$("quizFeedback").classList.add("hidden");$("quizProgressText").textContent=`${quizIndex+1} / ${quizQuestions.length}`;
  $("quizProgressBar").style.width=`${(quizIndex/quizQuestions.length)*100}%`;
  $("quizQuestionNumber").textContent=`QUESTION ${String(quizIndex+1).padStart(2,"0")}`;
  const promptImageWrap=$("quizPromptImageWrap"),promptImage=$("quizPromptImage");
  if(quizMode==="meaning"){
    $("quizQuestion").textContent="このピクトグラムが表している鹿児島弁は？";
    promptImage.removeAttribute("src");promptImageWrap.classList.remove("hidden");promptImage.src=a.image;promptImage.alt=`${a.id}番のピクトグラム`;
  }else if(quizMode==="english"){
    $("quizQuestion").textContent=`「${a.english}」に対応する鹿児島弁は？`;
    promptImageWrap.classList.add("hidden");promptImage.removeAttribute("src");
  }else{
    $("quizQuestion").textContent=`「${a.meaning}」を表すピクトグラムはどれ？`;
    promptImageWrap.classList.add("hidden");promptImage.removeAttribute("src");
  }
  const choices=$("quizChoices");
  choices.classList.toggle("image-choices",quizMode==="pictogram");
  choices.innerHTML=q.choices.map((x,i)=>{
    const label=quizMode==="english"?x.dialect:quizMode==="meaning"?x.dialect:`<img src="${esc(x.image)}" alt="${esc(x.dialect)}"><span>${esc(x.dialect)}</span>`;
    return `<button type="button" class="quiz-choice" data-id="${x.id}"><span class="choice-letter">${String.fromCharCode(65+i)}</span>${label}</button>`;
  }).join("");
  choices.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>answerQuiz(+b.dataset.id)));
}
function answerQuiz(id){
  if(quizLocked)return;quizLocked=true;const q=quizQuestions[quizIndex],correct=id===q.answer.id;if(correct)quizScore++;
  $("quizChoices").querySelectorAll("button").forEach(b=>{const chosen=+b.dataset.id;if(chosen===q.answer.id)b.classList.add("is-correct");else if(chosen===id)b.classList.add("is-wrong");b.disabled=true;});
  $("quizFeedbackTitle").textContent=correct?"正解！":"おしい！";
  const a=q.answer;
  const explanation=quizMode==="meaning"?`${a.dialect}：${a.meaning}`:quizMode==="english"?`${a.english} は「${a.dialect}」。意味は「${a.meaning}」です。`:`${a.dialect}（${a.english}）のピクトグラムです。意味：${a.meaning}`;
  $("quizFeedbackText").textContent=explanation;
  $("quizNext").textContent=quizIndex===quizQuestions.length-1?"結果を見る →":"次の問題へ →";
  $("quizFeedback").classList.remove("hidden");
  $("quizProgressBar").style.width=`${((quizIndex+1)/quizQuestions.length)*100}%`;
}
function finishQuiz(){
  $("quizPlay").classList.add("hidden");$("quizResult").classList.remove("hidden");
  const total=quizQuestions.length,rate=Math.round(quizScore/total*100);
  $("quizScore").textContent=`${quizScore} / ${total}`;$("quizRate").textContent=`正答率 ${rate}%`;
  $("quizResultMessage").textContent=rate===100?"全問正解！鹿児島弁マスターですね！":rate>=70?"すばらしい成績です。知らない表現も図鑑で確認してみましょう。":rate>=40?"なかなかの健闘です。図鑑を見ながら、もう一度挑戦してみましょう。":"ここからが面白いところ。図鑑でことばを知って、また挑戦してみましょう。";
  $("quizProgressBar").style.width="100%";
  $("quizShareResult").dataset.ready="true";
}
function returnQuizHome(){ $("quizPlay").classList.add("hidden");$("quizResult").classList.add("hidden");$("quizStart").classList.remove("hidden"); }
document.querySelectorAll(".quiz-mode").forEach(b=>b.addEventListener("click",()=>startQuiz(b.dataset.mode)));
$("quizNext").addEventListener("click",()=>{if(!quizLocked)return;if(quizIndex===quizQuestions.length-1)finishQuiz();else{quizIndex++;renderQuizQuestion();}});
$("quizExit").addEventListener("click",returnQuizHome);
$("quizRetry").addEventListener("click",()=>startQuiz(quizMode));
$("quizHome").addEventListener("click",returnQuizHome);
$("quizShareTop").addEventListener("click",()=>shareQuiz("invite"));
$("quizShareTopX").addEventListener("click",()=>shareQuizX("invite"));
$("quizShareResult").addEventListener("click",()=>shareQuiz("result"));
$("quizShareResultX").addEventListener("click",()=>shareQuizX("result"));


}

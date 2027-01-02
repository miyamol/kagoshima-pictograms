// Quiz module extracted from app.js. Behavior and visible UI are intentionally unchanged.
export function initQuiz({ getItems, modal, closeDetail }) {
  // ES modules have their own scope; define helpers used by this module locally.
  const $ = id => document.getElementById(id);
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
// Ver.0.12.0: lightweight quiz using the existing pictogram data and images.

// Ver.0.13.0: shareable quiz invitation and result.
// Ver.0.13.2: open quiz panel on demand and isolate quiz image rendering.
// Ver.0.16.4: four progressive quiz modes with unambiguous answer choices.
// Ver.0.16.5: textless pictograms for meaning/dialect modes; clearer mode icons.
const QUIZ_URL=()=>location.href.split("#")[0]+"#quiz";
const quizModeNames={english:"英語表記クイズ",pictogram:"ピクトグラムクイズ",pictogramMeaning:"ピクトー意味クイズ",pictogramDialect:"ピクトー鹿児島弁クイズ",timeAttack:"10問タイムアタック"};
function quizInviteText(){return `鹿児島弁ピクトグラムクイズに挑戦しよう！\nあなたは10問中何問正解できる？\n${QUIZ_URL()}\n#鹿児島弁ピクトグラム #鹿児島弁クイズ`;}
function quizResultText(){
  const total=quizQuestions.length,rate=Math.round(quizScore/total*100);
  const timeAttackDetails=quizMode==="timeAttack"&&quizTimeAttackResultData
    ?`\n称号：${quizTimeAttackResultData.rank}級\n所要時間：${quizTimeAttackResultData.elapsed.toFixed(2)}秒\n評価タイム：${quizTimeAttackResultData.adjusted.toFixed(2)}秒（不正解${quizTimeAttackResultData.wrong}問のペナルティ込み）`
    :"";
  return `【鹿児島弁クイズ結果】\n${quizModeNames[quizMode]}：${quizScore} / ${total}問正解（正答率${rate}%）${timeAttackDetails}\nあなたも挑戦してみませんか？\n${QUIZ_URL()}\n#鹿児島弁ピクトグラム #鹿児島弁クイズ`;
}
async function shareQuiz(kind){const isResult=kind==="result",title=isResult?"鹿児島弁クイズに挑戦！":"鹿児島弁ピクトグラムクイズ";const text=isResult?quizResultText():quizInviteText();const url=QUIZ_URL();if(navigator.share){try{await navigator.share({title,text,url});return;}catch(e){if(e&&e.name==="AbortError")return;}}try{await navigator.clipboard.writeText(text);alert("共有用の文章をコピーしました");}catch(e){prompt("共有用の文章をコピーしてください",text);}}
function shareQuizX(kind){const text=kind==="result"?quizResultText():quizInviteText();window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(text),"_blank","noopener");}

// Create a standalone result image without external libraries.
function makeQuizResultBlob(){
  const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=630;
  const ctx=canvas.getContext("2d");
  const bg=ctx.createLinearGradient(0,0,1200,630);bg.addColorStop(0,"#172b62");bg.addColorStop(1,"#344f91");
  ctx.fillStyle=bg;ctx.fillRect(0,0,1200,630);
  ctx.fillStyle="rgba(255,255,255,.07)";ctx.beginPath();ctx.arc(1080,90,260,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(80,620,190,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f6a23a";ctx.fillRect(80,78,72,8);
  ctx.textAlign="left";ctx.fillStyle="#ffffff";ctx.font="700 30px system-ui, sans-serif";ctx.fillText("鹿児島弁ピクトグラム",80,135);
  ctx.fillStyle="#cbd6f4";ctx.font="600 22px system-ui, sans-serif";ctx.fillText("QUIZ RESULT",80,195);
  ctx.font="700 38px system-ui, sans-serif";ctx.fillStyle="#ffffff";ctx.fillText(quizModeNames[quizMode],80,265);
  const total=quizQuestions.length,rate=Math.round(quizScore/total*100);
  ctx.fillStyle="#ffffff";ctx.font="800 112px system-ui, sans-serif";ctx.fillText(`${quizScore} / ${total}`,80,420);
  ctx.fillStyle="#f6a23a";ctx.font="700 42px system-ui, sans-serif";ctx.fillText(`正答率 ${rate}%`,650,415);
  if(quizMode==="timeAttack"&&quizTimeAttackResultData){
    const r=quizTimeAttackResultData;
    ctx.fillStyle="#f6a23a";ctx.font="800 42px system-ui, sans-serif";ctx.fillText(`${r.rank}級`,650,490);
    ctx.fillStyle="#ffffff";ctx.font="600 27px system-ui, sans-serif";ctx.fillText(`所要時間 ${r.elapsed.toFixed(2)}秒`,80,500);
    ctx.fillStyle="#dce5ff";ctx.font="500 23px system-ui, sans-serif";ctx.fillText(`評価タイム ${r.adjusted.toFixed(2)}秒（不正解 ${r.wrong}問）`,80,545);
  }else{
    ctx.fillStyle="#dce5ff";ctx.font="500 24px system-ui, sans-serif";ctx.fillText(rate===100?"全問正解！鹿児島弁マスター！": "あなたも鹿児島弁クイズに挑戦！",80,500);
  }
  ctx.fillStyle="#ffffff";ctx.font="600 20px system-ui, sans-serif";ctx.fillText("miyamol  |  鹿児島弁を、見て、読んで、楽しむ。",80,590);
  ctx.textAlign="right";ctx.fillStyle="#dce5ff";ctx.font="500 18px system-ui, sans-serif";ctx.fillText("#鹿児島弁ピクトグラム",1120,605);
  return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
}
async function downloadQuizResultImage(){
  const blob=await makeQuizResultBlob();if(!blob){alert("画像を作成できませんでした。");return;}
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="kagoshima-quiz-result.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function shareQuizResultImage(){
  const blob=await makeQuizResultBlob();if(!blob){alert("画像を作成できませんでした。");return;}
  const file=new File([blob],"kagoshima-quiz-result.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
    try{await navigator.share({files:[file],title:"鹿児島弁ピクトグラムクイズ結果",text:quizResultText()});return;}
    catch(e){if(e&&e.name==="AbortError")return;}
  }
  await downloadQuizResultImage();
  try{await navigator.clipboard.writeText(quizResultText());alert("結果画像を保存しました。Xなどの投稿画面で画像を添付し、コピーした文章を貼り付けてください。");}
  catch(e){alert("結果画像を保存しました。SNSの投稿画面で画像を添付してください。");}
}

let quizMode="english",quizQuestions=[],quizIndex=0,quizScore=0,quizLocked=false;
let quizStartedAt=0,quizElapsed=0,quizWrong=0,quizCurrentMode="english",quizTimeAttackResultData=null;
const QUIZ_LENGTH=10;
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function answerKey(mode){
  if(mode==="english"||mode==="pictogramDialect")return "dialect";
  if(mode==="pictogramMeaning")return "meaning";
  if(mode==="pictogram")return "image";
  return "dialect";
}
function makeQuizQuestions(mode){
  const key=answerKey(mode),all=getItems();
  // Some dialect labels are intentionally shared by multiple entries (e.g. ぬき).
  // Deduplicate answer labels so every four-choice question has one unambiguous key.
  const unique=[];const seen=new Set();
  for(const item of shuffle(all)){
    const value=String(item[key]??"").trim();
    if(!value||seen.has(value))continue;
    seen.add(value);unique.push(item);
  }
  return shuffle(unique).slice(0,Math.min(QUIZ_LENGTH,unique.length)).map(answer=>{
    const answerValue=String(answer[key]).trim();
    const distractors=shuffle(unique.filter(x=>x.id!==answer.id&&String(x[key]).trim()!==answerValue)).slice(0,3);
    return {answer,choices:shuffle([answer,...distractors])};
  });
}
function makeTimeAttackQuestions(){
  const modes=["english","pictogram","pictogramMeaning","pictogramDialect"];
  // Prepare a shuffled pool for each style. Select the style separately for
  // every question so the ten-question set is a genuinely mixed random draw.
  const pools=Object.fromEntries(modes.map(mode=>[mode,makeQuizQuestions(mode)]));
  const usedIds=new Set();
  const mixed=[];
  while(mixed.length<QUIZ_LENGTH){
    let available=modes.filter(mode=>pools[mode].some(q=>!usedIds.has(q.answer.id)));
    if(!available.length) break;
    const mode=available[Math.floor(Math.random()*available.length)];
    const candidates=pools[mode].filter(q=>!usedIds.has(q.answer.id));
    const index=Math.floor(Math.random()*candidates.length);
    const q=candidates[index];
    usedIds.add(q.answer.id);
    mixed.push({...q,mode});
  }
  return mixed;
}
function startQuiz(mode){
  // Close any open pictogram detail dialog before entering quiz mode.
  // This prevents the detail image/content from overlapping the quiz screen.
  if(!modal.classList.contains("hidden"))closeDetail();
  quizMode=mode;quizQuestions=mode==="timeAttack"?makeTimeAttackQuestions():makeQuizQuestions(mode);quizIndex=0;quizScore=0;quizLocked=false;quizWrong=0;quizElapsed=0;quizTimeAttackResultData=null;quizStartedAt=mode==="timeAttack"?performance.now():0;
  $("quizStart").classList.add("hidden");$("quizResult").classList.add("hidden");$("quizPlay").classList.remove("hidden");
  $("quizModeLabel").textContent=quizModeNames[mode]||"鹿児島弁クイズ";renderQuizQuestion();
  document.getElementById("quiz").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderQuizQuestion(){
  const q=quizQuestions[quizIndex],a=q.answer;
  quizCurrentMode=q.mode||quizMode;
  $("quizModeLabel").textContent=quizMode==="timeAttack"?`10問タイムアタック ／ ${quizModeNames[quizCurrentMode]}`:(quizModeNames[quizMode]||"鹿児島弁クイズ");
  quizLocked=false;$("quizFeedback").classList.add("hidden");$("quizProgressText").textContent=`${quizIndex+1} / ${quizQuestions.length}`;
  $("quizProgressBar").style.width=`${(quizIndex/quizQuestions.length)*100}%`;
  $("quizQuestionNumber").textContent=`QUESTION ${String(quizIndex+1).padStart(2,"0")}`;
  const promptImageWrap=$("quizPromptImageWrap"),promptImage=$("quizPromptImage");
  const imagePrompt=modeNeedsImagePrompt(quizCurrentMode);
  if(imagePrompt){
    const promptText=quizCurrentMode==="pictogramMeaning"?"このピクトグラムが表している意味は？":"このピクトグラムに対応する鹿児島弁は？";
    $("quizQuestion").textContent=promptText;
    promptImage.removeAttribute("src");promptImageWrap.classList.remove("hidden");promptImage.src=`assets/quiz-textless/${String(a.id).padStart(2,"0")}.png`;promptImage.alt="文字情報のないピクトグラム";
  }else if(quizCurrentMode==="english"){
    $("quizQuestion").textContent=`「${a.english}」に対応する鹿児島弁は？`;
    promptImageWrap.classList.add("hidden");promptImage.removeAttribute("src");
  }else{
    $("quizQuestion").textContent=`「${a.meaning}」を表すピクトグラムはどれ？`;
    promptImageWrap.classList.add("hidden");promptImage.removeAttribute("src");
  }
  const choices=$("quizChoices");
  const imageChoices=quizCurrentMode==="pictogram";
  choices.classList.toggle("image-choices",imageChoices);
  choices.innerHTML=q.choices.map((x,i)=>{
    let label;
    if(imageChoices){
      label=`<img src="${esc(x.image)}" alt="選択肢 ${String.fromCharCode(65+i)} のピクトグラム">`;
    }else if(quizCurrentMode==="pictogramMeaning")label=esc(x.meaning);
    else label=esc(x.dialect);
    return `<button type="button" class="quiz-choice" data-id="${x.id}"><span class="choice-letter">${String.fromCharCode(65+i)}</span>${label}</button>`;
  }).join("");
  choices.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>answerQuiz(+b.dataset.id)));
}

 // Ver.0.17.6: share the currently displayed question as a spoiler-free image.
 function quizQuestionShareText(){
   const q=quizQuestions[quizIndex],mode=q.mode||quizMode;
   return `【鹿児島弁ピクトグラムクイズ】\n${quizModeNames[mode]}\nこの問題に挑戦してみよう！\n${QUIZ_URL()}\n#鹿児島弁ピクトグラム #鹿児島弁クイズ`;
 }
 function loadQuizShareImage(src){
   return new Promise((resolve,reject)=>{
     const img=new Image();
     img.onload=()=>resolve(img);
     img.onerror=()=>reject(new Error("画像を読み込めませんでした"));
     img.src=src;
   });
 }
 function drawQuizShareWrappedText(ctx,text,x,y,maxWidth,lineHeight,maxLines=3){
   let line="",lines=[];
   for(const char of String(text)){
     if(ctx.measureText(line+char).width>maxWidth&&line){lines.push(line);line=char;}else line+=char;
   }
   if(line)lines.push(line);
   lines.slice(0,maxLines).forEach((part,i)=>ctx.fillText(part,x,y+i*lineHeight));
   return Math.min(lines.length,maxLines)*lineHeight;
 }
 async function makeQuizQuestionBlob(){
   const q=quizQuestions[quizIndex],mode=q.mode||quizMode,a=q.answer;
   // Square canvas improves legibility and use of space in smartphone previews.
   const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1080;
   const ctx=canvas.getContext("2d");
   const bg=ctx.createLinearGradient(0,0,1080,1080);bg.addColorStop(0,"#172b62");bg.addColorStop(1,"#344f91");
   ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1080);
   ctx.fillStyle="rgba(255,255,255,.07)";ctx.beginPath();ctx.arc(1010,75,270,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.arc(35,1050,190,0,Math.PI*2);ctx.fill();
   ctx.fillStyle="#f6a23a";ctx.fillRect(76,62,68,8);
   ctx.textAlign="left";ctx.fillStyle="#fff";ctx.font="700 32px system-ui,sans-serif";
   ctx.fillText("鹿児島弁ピクトグラム",76,132);
   ctx.fillStyle="#cbd6f4";ctx.font="600 22px system-ui,sans-serif";
   ctx.fillText(`${quizModeNames[mode]}  |  QUESTION ${String(quizIndex+1).padStart(2,"0")}`,76,188);
   ctx.fillStyle="#fff";ctx.font="700 38px system-ui,sans-serif";
   const prompt=modeNeedsImagePrompt(mode)
     ?(mode==="pictogramMeaning"?"このピクトグラムが表している意味は？":"このピクトグラムに対応する鹿児島弁は？")
     :mode==="english"?`「${a.english}」に対応する鹿児島弁は？`:`「${a.meaning}」を表すピクトグラムはどれ？`;
   drawQuizShareWrappedText(ctx,prompt,76,260,928,50,2);

   const imagePrompt=modeNeedsImagePrompt(mode);
   if(imagePrompt){
     const img=await loadQuizShareImage(`assets/quiz-textless/${String(a.id).padStart(2,"0")}.png`);
     const boxX=330,boxY=300,boxW=420,boxH=300;
     const scale=Math.min(boxW/img.width,boxH/img.height);
     ctx.fillStyle="#f5f7ff";ctx.fillRect(boxX,boxY,boxW,boxH);
     ctx.drawImage(img,boxX+(boxW-img.width*scale)/2,boxY+(boxH-img.height*scale)/2,img.width*scale,img.height*scale);
   }

   const imageChoices=mode==="pictogram";
   const startY=imagePrompt?660:430;
   const cardW=450,cardH=imagePrompt?145:(imageChoices?220:205);
   const gapX=24,gapY=20,startX=78;
   for(let i=0;i<q.choices.length;i++){
     const x=startX+(i%2)*(cardW+gapX),y=startY+Math.floor(i/2)*(cardH+gapY);
     ctx.fillStyle="#fff";ctx.strokeStyle="#dce5ff";ctx.lineWidth=2;
     ctx.beginPath();ctx.roundRect(x,y,cardW,cardH,18);ctx.fill();ctx.stroke();
     const badgeY=y+(cardH-46)/2;
     ctx.fillStyle="#eef2ff";ctx.beginPath();ctx.roundRect(x+20,badgeY,46,46,11);ctx.fill();
     ctx.fillStyle="#173da5";ctx.font="700 25px system-ui,sans-serif";ctx.textAlign="center";
     ctx.fillText(String.fromCharCode(65+i),x+43,badgeY+32);ctx.textAlign="left";
     if(imageChoices){
       const img=await loadQuizShareImage(q.choices[i].image);
       const maxW=cardW-100,maxH=cardH-24,scale=Math.min(maxW/img.width,maxH/img.height);
       ctx.drawImage(img,x+82+(maxW-img.width*scale)/2,y+(cardH-img.height*scale)/2,img.width*scale,img.height*scale);
     }else{
       const label=String(mode==="pictogramMeaning"?q.choices[i].meaning:q.choices[i].dialect);
       ctx.fillStyle="#172b62";ctx.font="700 30px system-ui,sans-serif";ctx.textAlign="center";
       // Center each label in the text area to the right of its A-D marker.
       const textX=x+78,textW=cardW-102,lineHeight=40,lines=[];let line="";
       for(const char of label){
         if(ctx.measureText(line+char).width>textW&&line){lines.push(line);line=char;}else line+=char;
       }
       if(line)lines.push(line);
       const shown=lines.slice(0,2),firstY=y+cardH/2-((shown.length-1)*lineHeight)/2+10;
       if(shown.length===1){
         // Short answers remain centered for a balanced card.
         ctx.textAlign="center";
         ctx.fillText(shown[0],textX+textW/2,firstY);
       }else{
         // Longer, wrapped answers are easier to scan when left-aligned.
         ctx.textAlign="left";
         shown.forEach((part,index)=>ctx.fillText(part,textX+10,firstY+index*lineHeight));
       }
       ctx.textAlign="left";
     }
   }
   ctx.textAlign="left";ctx.fillStyle="#dce5ff";ctx.font="600 19px system-ui,sans-serif";
   ctx.fillText("正解は表示されません。あなたも挑戦！",78,1035);
   ctx.textAlign="right";ctx.font="500 18px system-ui,sans-serif";
   ctx.fillText("miyamol  |  #鹿児島弁ピクトグラム",1002,1035);
   return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
 }
 async function shareQuizQuestion(){
   if(!quizQuestions[quizIndex])return;
   try{
     const blob=await makeQuizQuestionBlob();
     if(!blob)throw new Error("画像を作成できませんでした");
     const file=new File([blob],"kagoshima-quiz-question.png",{type:"image/png"});
     if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
       try{await navigator.share({files:[file],title:"鹿児島弁ピクトグラムクイズ",text:quizQuestionShareText()});return;}
       catch(e){if(e&&e.name==="AbortError")return;}
     }
     const url=URL.createObjectURL(blob),a=document.createElement("a");
     a.href=url;a.download="kagoshima-quiz-question.png";document.body.appendChild(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),1000);
     try{await navigator.clipboard.writeText(quizQuestionShareText());alert("問題画像を保存しました。共有用の文章もコピーしました。SNSの投稿画面で画像を添付してください。");}
     catch(e){alert("問題画像を保存しました。SNSの投稿画面で画像を添付してください。");}
   }catch(e){console.error(e);alert("問題画像を作成できませんでした。もう一度お試しください。");}
 }
 
 function modeNeedsImagePrompt(mode){return mode==="pictogramMeaning"||mode==="pictogramDialect";}
function answerQuiz(id){
  if(quizLocked)return;
  quizLocked=true;
  const q=quizQuestions[quizIndex],mode=q.mode||quizMode,correct=id===q.answer.id;
  if(correct)quizScore++;
  else if(quizMode==="timeAttack")quizWrong++;

  if(quizMode==="timeAttack"){
    // Time attack: advance immediately after every answer, including the final one.
    if(quizIndex===quizQuestions.length-1){
      quizElapsed=(performance.now()-quizStartedAt)/1000;
      finishQuiz();
    }else{
      quizIndex++;
      renderQuizQuestion();
    }
    return;
  }

  // Regular quiz modes retain their feedback and manual next-question button.
  $("quizChoices").querySelectorAll("button").forEach(b=>{
    const chosen=+b.dataset.id;
    if(chosen===q.answer.id)b.classList.add("is-correct");
    else if(chosen===id)b.classList.add("is-wrong");
    b.disabled=true;
  });
  $("quizFeedbackTitle").textContent=correct?"正解！":"おしい！";
  const a=q.answer;
  const explanation=mode==="english"?`${a.english} は「${a.dialect}」。意味は「${a.meaning}」です。`:mode==="pictogram"?`${a.dialect}（${a.english}）のピクトグラムです。意味：${a.meaning}`:mode==="pictogramMeaning"?`鹿児島弁：${a.dialect} ／ 英語風表記：${a.english}`:`${a.dialect}（${a.english}） ／ 意味：${a.meaning}`;
  $("quizFeedbackText").textContent=explanation;
  $("quizNext").textContent=quizIndex===quizQuestions.length-1?"結果を見る →":"次の問題へ →";
  $("quizFeedback").classList.remove("hidden");
  $("quizProgressBar").style.width=`${((quizIndex+1)/quizQuestions.length)*100}%`;
}

function finishQuiz(){
  if(quizMode==="timeAttack"){
    if(!quizElapsed)quizElapsed=(performance.now()-quizStartedAt)/1000;
    const penalty=quizWrong,adjusted=quizElapsed+penalty;
    const rank=adjusted<=15?"わっぜ":adjusted<=20?"よかふうじゃが":adjusted<=30?"あくまき":adjusted<=45?"ラーフル":"へ";
    quizTimeAttackResultData={elapsed:quizElapsed,wrong:quizWrong,adjusted,rank};
    const result=$("quizTimeAttackResult");
    result.classList.remove("hidden");
    $("quizTimeAttackTime").textContent=`実時間 ${quizElapsed.toFixed(2)}秒`;
    $("quizTimeAttackPenalty").textContent=`不正解 ${quizWrong}問 × 1秒 = +${penalty}秒`;
    $("quizTimeAttackAdjusted").textContent=`評価タイム ${adjusted.toFixed(2)}秒`;
    $("quizTimeAttackRank").textContent=`${rank}級`;
    try{const old=JSON.parse(localStorage.getItem("kagoshimaQuizTimeAttackBest")||"null");if(!old||adjusted<old.adjusted){localStorage.setItem("kagoshimaQuizTimeAttackBest",JSON.stringify({adjusted,elapsed:quizElapsed,score:quizScore,wrong:quizWrong,rank}));$("quizTimeAttackBest").textContent=`自己ベスト更新！ ${adjusted.toFixed(2)}秒`;}else{$("quizTimeAttackBest").textContent=`自己ベスト ${old.adjusted.toFixed(2)}秒`;} }catch(e){$("quizTimeAttackBest").textContent="記録の保存は利用できません";}
  }else{$("quizTimeAttackResult").classList.add("hidden");}
  $("quizPlay").classList.add("hidden");$("quizResult").classList.remove("hidden");
  const total=quizQuestions.length,rate=Math.round(quizScore/total*100);
  $("quizScore").textContent=`${quizScore} / ${total}`;$("quizRate").textContent=`正答率 ${rate}%`;
  $("quizResultMessage").textContent=rate===100?"全問正解！鹿児島弁マスターですね！":rate>=70?"すばらしい成績です。知らない表現も図鑑で確認してみましょう。":rate>=40?"なかなかの健闘です。図鑑を見ながら、もう一度挑戦してみましょう。":"ここからが面白いところ。図鑑でことばを知って、また挑戦してみましょう。";
  $("quizProgressBar").style.width="100%";
  $("quizShareResult").dataset.ready="true";
}
function returnQuizHome(){ quizTimeAttackResultData=null;$("quizTimeAttackResult").classList.add("hidden");$("quizPlay").classList.add("hidden");$("quizResult").classList.add("hidden");$("quizStart").classList.remove("hidden"); }
document.querySelectorAll(".quiz-mode").forEach(b=>b.addEventListener("click",()=>startQuiz(b.dataset.mode)));
$("quizNext").addEventListener("click",()=>{if(!quizLocked)return;if(quizIndex===quizQuestions.length-1)finishQuiz();else{quizIndex++;renderQuizQuestion();}});
$("quizExit").addEventListener("click",returnQuizHome);
 $("quizShareQuestion").addEventListener("click",shareQuizQuestion);
$("quizRetry").addEventListener("click",()=>startQuiz(quizMode));
$("quizHome").addEventListener("click",returnQuizHome);
$("quizShareTop").addEventListener("click",()=>shareQuiz("invite"));
$("quizShareTopX").addEventListener("click",()=>shareQuizX("invite"));
$("quizShareResult").addEventListener("click",()=>shareQuiz("result"));
$("quizShareResultX").addEventListener("click",()=>shareQuizX("result"));
$("quizDownloadResultImage").addEventListener("click",downloadQuizResultImage);
$("quizShareResultImage").addEventListener("click",shareQuizResultImage);


}

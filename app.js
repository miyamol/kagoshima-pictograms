const DATA_URL="data/pictograms.json";
let items=[],allItemsRandomized=[],activeCategory="すべて",query="",currentItem=null,lastPick=null;
const $=id=>document.getElementById(id);
const grid=$("cardGrid"),search=$("searchInput"),count=$("resultCount"),filters=$("filters"),modal=$("detailModal");
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function itemUrl(x){return location.href.split("#")[0]+"#pictogram-"+x.id;}
function buildFilters(){const cats=["すべて",...new Set(items.map(x=>x.category))];filters.innerHTML=cats.map(c=>`<button class="filter ${c===activeCategory?"active":""}" data-category="${esc(c)}">${esc(c)}</button>`).join("");filters.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;buildFilters();render();}));}
function render(){const q=query.trim().toLocaleLowerCase();const source=activeCategory==="すべて"?allItemsRandomized:items;const found=source.filter(x=>(activeCategory==="すべて"||x.category===activeCategory)&&[x.dialect,x.reading,x.english,x.meaning,x.category,x.description,x.note,x.hitoKoto,x.usageExample,...(x.keywords||[])].join(" ").toLocaleLowerCase().includes(q));count.textContent=`${found.length}ピクトグラム`; $("emptyState").classList.toggle("hidden",found.length!==0);grid.innerHTML=found.map(x=>`<article class="card" tabindex="0" role="button" data-id="${x.id}" aria-label="${esc(x.dialect)}の詳細"><div class="card-image"><img src="${x.image}" alt="${esc(x.dialect)}のピクトグラム" loading="lazy"></div><div class="card-body"><span class="card-no">${String(x.id).padStart(2,"0")} / PICTOGRAM</span><h3 class="card-dialect">${esc(x.dialect)}</h3><div class="card-english">${esc(x.english)}</div><div class="card-meaning">${esc(x.meaning)}</div></div></article>`).join("");grid.querySelectorAll(".card").forEach(c=>{c.addEventListener("click",()=>openDetail(+c.dataset.id));c.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openDetail(+c.dataset.id);}});});}
function fillOptional(id,value){const el=$(id),wrap=el?.closest(".meaning-box");if(!el)return;el.textContent=value||"準備中";if(wrap)wrap.classList.toggle("hidden",!value);}
function openDetail(id,updateHash=true){const x=items.find(v=>v.id===id);if(!x)return;currentItem=x;$("modalImage").src=x.image;$("modalImage").alt=x.dialect;$("modalNumber").textContent=`PICTOGRAM ${String(x.id).padStart(2,"0")}`;$("modalTitle").textContent=x.dialect;$("modalEnglish").textContent=x.english;$("modalMeaning").textContent=x.meaning;fillOptional("modalReading",x.reading);fillOptional("modalUsage",x.usageExample);fillOptional("modalHitoKoto",x.hitoKoto||[x.designStory||x.description,x.note].filter(Boolean).join("\n\n"));fillOptional("modalEnglishStory",x.englishStory);fillOptional("modalRelated",(x.relatedWorks||[]).map(n=>{const r=items.find(v=>v.id===n);return r?`${r.id} ${r.dialect}（${r.english}）`:"";}).filter(Boolean).join("、"));$("modalCategory").textContent=x.category;$("prevDetail").disabled=x.id<=1;$("nextDetail").disabled=x.id>=items.length;$("detailPosition").textContent=`${x.id} / ${items.length}`;$("downloadOriginal").href=x.image;$("downloadOriginal").download=`${String(x.id).padStart(2,"0")}_${x.dialect}_white.png`;$("downloadTransparent").href=x.transparentImage;$("downloadTransparent").download=`${String(x.id).padStart(2,"0")}_${x.dialect}_transparent.png`;modal.classList.remove("hidden");document.body.style.overflow="hidden";if(updateHash)history.replaceState(null,"",`#pictogram-${x.id}`);$("modalClose").focus();}
function closeDetail(){modal.classList.add("hidden");document.body.style.overflow="";if(location.hash.startsWith("#pictogram-"))history.replaceState(null,"",location.pathname+location.search);}
function pickHeroSymbol(){const ids=[25,21,22];const id=ids[Math.floor(Math.random()*ids.length)];const names={25:"よんごひんご",21:"なんかかる",22:"からう"};const el=$("heroSymbol");if(el){el.src=`assets/hero-symbol-${id}.png`;el.alt=names[id];}}
function pickRandom(){let pool=items.filter(x=>x.id!==lastPick);const x=pool[Math.floor(Math.random()*pool.length)];lastPick=x.id;$("pickImage").src=x.image;$("pickImage").alt=x.dialect;$("pickNo").textContent=`NO. ${String(x.id).padStart(2,"0")}`;$("pickDialect").textContent=x.dialect;$("pickEnglish").textContent=x.english;$("pickMeaning").textContent=x.meaning;$("pickDetail").onclick=()=>openDetail(x.id);}
async function copyText(text){try{await navigator.clipboard.writeText(text);alert("URLをコピーしました");}catch(e){prompt("URLをコピーしてください",text);}}
async function shareCurrent(){const url=currentItem?itemUrl(currentItem):location.href.split("#")[0];const title=currentItem?`${currentItem.dialect}｜鹿児島弁ピクトグラム`:"鹿児島弁ピクトグラム";const text=currentItem?`${currentItem.dialect}（${currentItem.english}）：${currentItem.meaning}`:"鹿児島弁をピクトグラムで楽しむデジタル図鑑";if(navigator.share){try{await navigator.share({title,text,url});}catch(e){}}else copyText(url);}
async function shareX(){
  const url=currentItem?itemUrl(currentItem):location.href.split("#")[0];
  const hashtag="#鹿児島弁ピクトグラム";
  const text=currentItem?`${currentItem.dialect}（${currentItem.english}）｜${currentItem.meaning}\n鹿児島弁ピクトグラム図鑑 ${url}\n${hashtag}`:`鹿児島弁ピクトグラム図鑑 ${url}\n${hashtag}`;
  // On browsers that support sharing files, pass the actual pictogram image
  // to the operating-system share sheet. The user can then choose X.
  if(currentItem&&navigator.share&&navigator.canShare){
    try{
      const response=await fetch(new URL(currentItem.image,document.baseURI));
      if(!response.ok)throw new Error("画像を取得できませんでした");
      const blob=await response.blob();
      const ext=(blob.type.split("/")[1]||"png").replace("jpeg","jpg");
      const file=new File([blob],`${String(currentItem.id).padStart(2,"0")}_${currentItem.dialect}.${ext}`,{type:blob.type||"image/png"});
      const payload={files:[file],title:`${currentItem.dialect}｜鹿児島弁ピクトグラム`,text};
      if(navigator.canShare({files:[file]})){
        await navigator.share(payload);
        return;
      }
    }catch(e){
      if(e&&e.name==="AbortError")return;
      console.warn("画像付き共有に対応していないため、URL共有に切り替えます",e);
    }
  }
  // Fallback: X's web intent shares text and a link. X's intent URL cannot
  // attach a local image file, so file attachment requires a compatible
  // native share target on the device.
  window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(text),"_blank","noopener");
}
// Restore the standard pictogram detail controls (regression fix in Ver.0.13.3).
search.addEventListener("input",()=>{query=search.value;render();});
$("clearSearch").addEventListener("click",()=>{search.value="";query="";render();search.focus();});
$("prevDetail").addEventListener("click",()=>{if(currentItem&&currentItem.id>1)openDetail(currentItem.id-1);});
$("nextDetail").addEventListener("click",()=>{if(currentItem&&currentItem.id<items.length)openDetail(currentItem.id+1);});
$("modalClose").addEventListener("click",closeDetail);
$("modalBackdrop").addEventListener("click",closeDetail);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.classList.contains("hidden"))closeDetail();});
$("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("open"));

function openQuizPanel(){
  if(!modal.classList.contains("hidden"))closeDetail();
  $("quizPanel").classList.remove("hidden");
  $("quizEntry").classList.add("hidden");
  requestAnimationFrame(()=>$("quiz").scrollIntoView({behavior:"smooth",block:"start"}));
}
$("quizOpen").addEventListener("click",openQuizPanel);
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{ $("mainNav").classList.remove("open"); if(a.getAttribute("href")==="#quiz")openQuizPanel(); }));
$("pickShuffle").addEventListener("click",pickRandom);$("shareNative").addEventListener("click",shareCurrent);$("shareX").addEventListener("click",shareX);$("copyUrl").addEventListener("click",()=>copyText(currentItem?itemUrl(currentItem):location.href));$("shareTop").addEventListener("click",()=>{currentItem=null;shareCurrent();});$("copyTop").addEventListener("click",()=>copyText(location.href.split("#")[0]));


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
  return shuffle(items).slice(0,Math.min(QUIZ_LENGTH,items.length)).map(answer=>{
    const distractors=shuffle(items.filter(x=>x.id!==answer.id)).slice(0,3);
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

if(location.hash==="#quiz")openQuizPanel();
fetch(DATA_URL).then(r=>{if(!r.ok)throw Error("ピクトグラムデータを読み込めません");return r.json();}).then(data=>{items=data;allItemsRandomized=[...items];for(let i=allItemsRandomized.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[allItemsRandomized[i],allItemsRandomized[j]]=[allItemsRandomized[j],allItemsRandomized[i]];}buildFilters();render();pickHeroSymbol();pickRandom();const m=location.hash.match(/^#pictogram-(\\d+)$/);if(m)openDetail(+m[1],false);}).catch(err=>{grid.innerHTML=`<p class="empty">${esc(err.message)}。ローカルサーバー経由で開いてください。</p>`;});

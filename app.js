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
function buildShareText(item=currentItem){
  const url=item?itemUrl(item):location.href.split("#")[0];
  const hashtag="#鹿児島弁ピクトグラム";
  return item?`${item.dialect}（${item.english}）\n${item.meaning}\n${url}\n${hashtag}`:`鹿児島弁ピクトグラム\n${url}\n${hashtag}`;
}
async function shareCurrent(){
  const title=currentItem?`${currentItem.dialect}（${currentItem.english}）`:"鹿児島弁ピクトグラム";
  const text=buildShareText();
  if(navigator.share){try{await navigator.share({title,text});}catch(e){}}
  else copyText(text);
}
async function shareX(){
  const text=buildShareText();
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
$("menuToggle").addEventListener("click",()=>{const nav=$("mainNav");const opened=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(opened));});

function openQuizPanel(){
  if(!modal.classList.contains("hidden"))closeDetail();
  $("quiz").classList.remove("hidden");
  $("quizPanel").classList.remove("hidden");
  $("quizEntry").classList.add("hidden");
  requestAnimationFrame(()=>$("quiz").scrollIntoView({behavior:"smooth",block:"start"}));
}
$("quizOpen").addEventListener("click",openQuizPanel);
$("openQuizChoice").addEventListener("click",e=>{e.preventDefault();openQuizPanel();});
$("openFortuneChoice").addEventListener("click",e=>{e.preventDefault();$("fortune").classList.remove("hidden");$("drawFortune").click();});

document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{ $("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false"); if(a.getAttribute("href")==="#quiz")openQuizPanel(); if(a.getAttribute("href")==="#fortune"){$("fortune").classList.remove("hidden");if($("fortuneResult").classList.contains("hidden"))$("drawFortune").click();} }));
$("pickShuffle").addEventListener("click",pickRandom);$("shareNative").addEventListener("click",shareCurrent);$("shareX").addEventListener("click",shareX);$("copyUrl").addEventListener("click",()=>copyText(currentItem?itemUrl(currentItem):location.href));$("shareTop").addEventListener("click",()=>{currentItem=null;shareCurrent();});$("copyTop").addEventListener("click",()=>copyText(location.href.split("#")[0]));


// Quiz behavior is maintained in an independent ES module.
import { initQuiz } from "./js/quiz.js";
initQuiz({ getItems: () => items, modal, closeDetail });

window.addEventListener("hashchange",()=>{
  const match=location.hash.match(/^#pictogram-(\d+)$/);
  if(match){const id=Number(match[1]);if(items.some(item=>item.id===id)){openDetail(id,false);}else if(!modal.classList.contains("hidden")){closeDetail();}return;}
  if(location.hash==="#quiz"){if(!modal.classList.contains("hidden"))closeDetail();openQuizPanel();return;}
  if(!modal.classList.contains("hidden"))closeDetail();
});
if(location.hash==="#quiz")openQuizPanel();
fetch(DATA_URL).then(r=>{if(!r.ok)throw Error("ピクトグラムデータを読み込めません");return r.json();}).then(data=>{items=data;allItemsRandomized=[...items];for(let i=allItemsRandomized.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[allItemsRandomized[i],allItemsRandomized[j]]=[allItemsRandomized[j],allItemsRandomized[i]];}buildFilters();render();pickHeroSymbol();pickRandom();const m=location.hash.match(/^#pictogram-(\d+)$/);if(m)openDetail(+m[1],false);}).catch(err=>{grid.innerHTML=`<p class="empty">${esc(err.message)}。ローカルサーバー経由で開いてください。</p>`;});

import { initFortune } from "./js/fortune.js";
initFortune();

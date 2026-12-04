// Extra countries that only appear as wrong answers
const DECOYS=["Italy","France","Egypt","Australia","Kenya","Turkey","Greece","Sweden","Nigeria","Thailand"];

const $=id=>document.getElementById(id);
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\b(the|a|an)\b/g," ").replace(/\s+/g," ").trim();
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let O,L,COUNTRIES,deck=[],qi=0,score=0,streak=0,best=0;
function showQ(){
 if(qi>=deck.length){deck=shuf(O);qi=0}
 const {item,country:ans,fact,category:kind}=deck[qi];
 const others=shuf(COUNTRIES.filter(c=>c!==ans)).slice(0,3);
 const opts=shuf([ans,...others]);
 $("q").innerHTML=`<span class="kind">${kind}</span><div class="big">${item}</div><div class="opts">${opts.map(o=>`<button class="opt" data-c="${o}">${o}</button>`).join("")}</div><div class="reveal" id="rv1" aria-live="polite"></div><div id="nx1"></div>`;
 $("q").querySelectorAll(".opt").forEach(b=>b.onclick=()=>pick(b,ans,fact));
}
function pick(b,ans,fact){
 const ok=b.dataset.c===ans;
 document.querySelectorAll("#q .opt").forEach(x=>{x.disabled=true;if(x.dataset.c===ans)x.classList.add("right")});
 if(!ok)b.classList.add("wrong");
 if(ok){score++;streak++;best=Math.max(best,streak)}else streak=0;
 $("sc").textContent=score;$("st").textContent=streak;$("bs").textContent=best;
 $("rv1").innerHTML=`<div class="stamp hit"><small>${ok?"Verified":"Origin"}</small>${ans}</div><p class="fact">${ok?"Correct. ":"Not quite. "}${fact}</p>`;
 $("nx1").innerHTML=`<button class="go" id="nb">Next item</button>`;
 $("nb").onclick=()=>{qi++;showQ()};$("nb").focus();
}
let cur,found;
function newCountry(){
 const names=Object.keys(L);let c;do{c=names[Math.floor(Math.random()*names.length)]}while(c===cur&&names.length>1);
 cur=c;found=new Set();$("cn").textContent=c;$("tt").textContent=L[c].length;
 $("gm").textContent="";$("gi").value="";render(false);$("gi").focus();
}
function render(all){
 $("fd").textContent=found.size;
 $("ch").innerHTML=L[cur].map((t,i)=>found.has(i)?`<span class="chip">${t.name}<small>${t.category}</small></span>`:(all?`<span class="chip miss">${t.name}</span>`:"")).join("");
}
$("gf").onsubmit=e=>{
 e.preventDefault();const g=norm($("gi").value);if(!g)return;
 const i=L[cur].findIndex(t=>[t.name,...t.aliases].some(n=>norm(n)===g));
 if(i<0)$("gm").textContent="Not on our list for "+cur+". It might still be true.";
 else if(found.has(i))$("gm").textContent="You already found that one.";
 else{found.add(i);$("gm").textContent=found.size===L[cur].length?"All found. Try the next country.":"Yes! "+L[cur][i].name+" comes from "+cur+"."}
 $("gi").value="";render(false);
};
$("rv").onclick=()=>render(true);$("nx2").onclick=newCountry;
function tab(n){
 $("m1").classList.toggle("hidden",n!==1);$("m2").classList.toggle("hidden",n!==2);
 $("t1").setAttribute("aria-selected",n===1);$("t2").setAttribute("aria-selected",n===2);
 if(n===2&&!cur&&L)newCountry();
}
$("t1").onclick=()=>tab(1);$("t2").onclick=()=>tab(2);

async function init(){
 try{
  const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u);return r.json()});
  [O,L]=await Promise.all([get("data/origins.json"),get("data/countries.json")]);
  COUNTRIES=[...new Set(O.map(o=>o.country).concat(DECOYS))];
  deck=shuf(O);showQ();
 }catch(e){
  $("q").innerHTML='<p class="end">Couldn’t load the game data.</p><p>If you opened index.html by double-clicking, start a local server instead: <code>npx serve</code> or <code>python3 -m http.server</code>, then open the address it prints.</p>';
 }
}
init();

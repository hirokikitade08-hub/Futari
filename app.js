const $=id=>document.getElementById(id);
const defaultCategories=["食費","日用品","水道光熱費","住居費","通信費","交通費","医療費","娯楽費","衣服・美容","その他"];
const defaultMethods=["現金","クレジットカード","デビットカード","電子マネー","QR決済","口座振替"];
const seed=[
{id:1,date:"2026-11-30",description:"スーパーで食料品",payee:"イオン",category:"食費",method:"クレジットカード",payer:"夫",amount:5280},
{id:2,date:"2026-11-29",description:"ガソリン",payee:"ENEOS",category:"交通費",method:"現金",payer:"妻",amount:6000},
{id:3,date:"2026-11-28",description:"電気代",payee:"関西電力",category:"水道光熱費",method:"口座振替",payer:"夫",amount:12500},
{id:4,date:"2026-11-27",description:"日用品",payee:"Amazon",category:"日用品",method:"クレジットカード",payer:"妻",amount:2400},
{id:5,date:"2026-11-25",description:"外食",payee:"くら寿司",category:"食費",method:"QR決済",payer:"夫",amount:4600}
];
let expenses=JSON.parse(localStorage.getItem("futari-expenses")||"null")||seed;
let settings=JSON.parse(localStorage.getItem("futari-settings")||"null")||{name1:"夫",name2:"妻",ratio:60,masters:["イオン","Amazon","楽天市場","業務スーパー","セブンイレブン"],categories:defaultCategories.slice()};
settings.categories=settings.categories||defaultCategories.slice();
let viewDate=new Date(2026,10,1),payer=settings.name1;
const money=n=>"¥"+Math.round(n).toLocaleString("ja-JP");
const save=()=>{localStorage.setItem("futari-expenses",JSON.stringify(expenses));localStorage.setItem("futari-settings",JSON.stringify(settings));};
const monthKey=d=>d.slice(0,7);
function fillSelect(id,items,all=false){const el=$(id);el.innerHTML="";if(all)el.add(new Option("すべて",""));items.forEach(x=>el.add(new Option(x,x)));}
function populate(){
 fillSelect("category",defaultCategories);fillSelect("method",defaultMethods);
 fillSelect("filter-category",defaultCategories,true);fillSelect("filter-method",defaultMethods,true);
 $("category-master").innerHTML=settings.categories.map((x,i)=>`<div class="master-item"><input aria-label="勘定科目名" data-category-name="${i}" value="${escapeHtml(x)}"><div class="actions"><button data-category-save="${i}" type="button">変更</button><button data-category-remove="${i}" type="button">削除</button></div></div>`).join("");
 $("category-master").querySelectorAll("[data-category-save]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.categorySave),v=$("category-master").querySelector(`[data-category-name="${i}"]`).value.trim();if(!v)return;if(settings.categories.some((x,j)=>x===v&&j!==i)){alert("同じ科目名が既にあります。");return;}settings.categories[i]=v;save();populate();refresh();});
 $("category-master").querySelectorAll("[data-category-remove]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.categoryRemove);if(!confirm("この勘定科目を削除しますか？過去の支出明細の科目名は残ります。"))return;settings.categories.splice(i,1);save();populate();refresh();});
 $("name1").value=settings.name1;$("name2").value=settings.name2;$("ratio").value=settings.ratio;
 $("ratio-value").textContent=settings.ratio+"%";$("ratio-value2").textContent=(100-settings.ratio)+"%";
 $("ratio-name1").textContent=settings.name1+"の負担";$("ratio-name2").textContent=settings.name2+"の負担";
 $("person1-label").textContent=settings.name1+"の支払額";$("person2-label").textContent=settings.name2+"の支払額";
 $("payer-segment").innerHTML=[settings.name1,settings.name2].map(n=>`<button type="button" data-payer="${n}" class="${payer===n?"selected":""}">${n}</button>`).join("");
 $("payer-segment").querySelectorAll("button").forEach(b=>b.onclick=()=>{payer=b.dataset.payer;populate();});
 const payeeSelect=$("payee");
 payeeSelect.innerHTML='<option value="">支払先を選択してください</option>'+settings.masters.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");
 $("master-list").innerHTML=settings.masters.map(x=>`<div class="master-item"><span>${escapeHtml(x)}</span><button data-remove="${escapeHtml(x)}">削除</button></div>`).join("");
 $("master-list").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{settings.masters=settings.masters.filter(x=>x!==b.dataset.remove);save();populate();refresh();});
 fillSelect("filter-payee",Array.from(new Set(expenses.map(e=>e.payee))).sort(),true);
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function currentMonthExpenses(){const key=viewDate.getFullYear()+"-"+String(viewDate.getMonth()+1).padStart(2,"0");return expenses.filter(e=>monthKey(e.date)===key);}
function refresh(){
 const month=currentMonthExpenses(),total=month.reduce((s,e)=>s+e.amount,0),p1=month.filter(e=>e.payer===settings.name1).reduce((s,e)=>s+e.amount,0),p2=month.filter(e=>e.payer===settings.name2).reduce((s,e)=>s+e.amount,0);
 $("month-label").textContent=viewDate.toLocaleDateString("ja-JP",{year:"numeric",month:"long"})+"の支出";$("month-total").textContent=money(total);$("person1-total").textContent=money(p1);$("person2-total").textContent=money(p2);
 $("list-total").textContent=money(total);$("entry-count").textContent=month.length+"件";
 $("expense-list").innerHTML=month.length?month.sort((a,b)=>b.date.localeCompare(a.date)).map(rowHtml).join(""):'<div class="empty">この月の支出はありません。</div>';
 $("expense-list").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("この支出を削除しますか？")){expenses=expenses.filter(e=>e.id!==Number(b.dataset.delete));save();refresh();}});
 $("settle-name1").textContent=settings.name1+"の実際の支払額";$("settle-name2").textContent=settings.name2+"の実際の支払額";$("settle-paid1").textContent=money(p1);$("settle-paid2").textContent=money(p2);$("settle-ratio").textContent=settings.ratio+" : "+(100-settings.ratio);
 const diff=p1-total*settings.ratio/100;
 $("settle-amount").textContent=money(Math.abs(diff));$("settle-direction").textContent=Math.abs(diff)<.5?"精算不要":(diff>0?settings.name2+" → "+settings.name1+" へ渡す":settings.name1+" → "+settings.name2+" へ渡す");
 $("settle-note").textContent="本来の負担額："+settings.name1+" "+money(total*settings.ratio/100)+" / "+settings.name2+" "+money(total*(100-settings.ratio)/100);
 populate();renderAnalysis();
}
function rowHtml(e){return `<div class="expense-row"><div><strong>${escapeHtml(e.description)}</strong><small>${e.date} ・ ${escapeHtml(e.payee)} ・ ${escapeHtml(e.category)}</small><small>${escapeHtml(e.payer)} ・ ${escapeHtml(e.method)}</small></div><div class="expense-amount"><strong>${money(e.amount)}</strong><button class="delete-entry" data-delete="${e.id}">削除</button></div></div>`;}
function renderAnalysis(){
 const period=$("analysis-period").value,month=String(viewDate.getMonth()+1).padStart(2,"0"),year=String(viewDate.getFullYear());
 let data=expenses.filter(e=>{if(period==="month")return monthKey(e.date)===year+"-"+month;if(period==="year")return e.date.startsWith(year);if(period==="custom")return (!$("start-date").value||e.date>=$("start-date").value)&&(!$("end-date").value||e.date<=$("end-date").value);return true;});
 const c=$("filter-category").value,p=$("filter-payee").value,person=$("filter-payer").value,m=$("filter-method").value;
 data=data.filter(e=>(!c||e.category===c)&&(!p||e.payee===p)&&(!person||e.payer===person)&&(!m||e.method===m));
 const total=data.reduce((s,e)=>s+e.amount,0);$("analysis-total").textContent=money(total);$("analysis-count").textContent="抽出結果・"+data.length+"件";$("detail-count").textContent=data.length+"件";$("donut-total").textContent=money(total);
 const group=(key)=>Object.entries(data.reduce((o,e)=>(o[e[key]]=(o[e[key]]||0)+e.amount,o),{})).sort((a,b)=>b[1]-a[1]);
 const merchants=group("payee"),max=Math.max(1,...merchants.map(x=>x[1]));
 $("merchant-breakdown").innerHTML=merchants.length?merchants.map(([name,val])=>`<div><div class="bar-item-head"><span>${escapeHtml(name)}</span><strong>${money(val)}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${val/max*100}%"></div></div></div>`).join(""):'<p class="muted">該当データがありません。</p>';
 const cats=group("category"),colors=["#087EAD","#36A9D6","#7BC8E5","#b9e2f0","#4c9cbb","#8db4c5","#5e8293","#c6dce5"];
 let acc=0;const stops=cats.map((x,i)=>{const start=acc;acc+=total?x[1]/total*100:0;return `${colors[i%colors.length]} ${start}% ${acc}%`;});
 $("category-donut").style.background=stops.length?`conic-gradient(${stops.join(",")})`:"#e9f0f3";
 $("category-legend").innerHTML=cats.map(([n,v],i)=>`<div class="legend-item"><i class="legend-dot" style="background:${colors[i%colors.length]}"></i><span>${escapeHtml(n)} ${total?Math.round(v/total*100):0}%</span></div>`).join("")||'<span class="muted">データなし</span>';
 $("analysis-details").innerHTML=data.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(rowHtml).join("")||'<p class="muted">該当データがありません。</p>';
 drawTrend(data);
 $("analysis-details").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("この支出を削除しますか？")){expenses=expenses.filter(e=>e.id!==Number(b.dataset.delete));save();refresh();}});
}
function drawTrend(data){
 const canvas=$("trend-chart"),ctx=canvas.getContext("2d"),w=canvas.clientWidth||320,h=190,dpr=window.devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const vals={};data.forEach(e=>{const k=e.date.slice(0,7);vals[k]=(vals[k]||0)+e.amount;});let keys=Object.keys(vals).sort();if(!keys.length){ctx.fillStyle="#84939c";ctx.font="11px sans-serif";ctx.fillText("データがありません",12,30);return;}
 const max=Math.max(...Object.values(vals),1),left=38,right=10,top=12,bottom=30,plotW=w-left-right,plotH=h-top-bottom;
 ctx.strokeStyle="#e7eef2";ctx.lineWidth=1;for(let i=0;i<4;i++){const y=top+plotH*i/3;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();}
 const pts=keys.map((k,i)=>({x:left+(keys.length===1?plotW/2:plotW*i/(keys.length-1)),y:top+plotH-(vals[k]/max*plotH)}));
 ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#087EAD";ctx.lineWidth=2.5;ctx.stroke();
 pts.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,Math.PI*2);ctx.fillStyle="#087EAD";ctx.fill();ctx.fillStyle="#71808b";ctx.font="9px sans-serif";ctx.textAlign="center";ctx.fillText(keys[i].slice(5)+"月",p.x,h-9);});
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+b.dataset.tab));if(b.dataset.tab==="analysis")renderAnalysis();}));
$("date").value=new Date().toISOString().slice(0,10);
$("expense-form").addEventListener("submit",e=>{e.preventDefault();const payee=$("payee").value,amount=Number($("amount").value);if(!payee||!settings.masters.includes(payee)||!amount||amount<1)return;
 const item={id:Date.now(),date:$("date").value,description:$("description").value.trim(),payee,category:$("category").value,method:$("method").value,payer,amount};
 expenses.push(item);save();$("form-message").textContent="支出を登録しました。";$("description").value="";$("payee").value="";$("amount").value="";viewDate=new Date(item.date+"T00:00:00");refresh();});
$("ratio").oninput=()=>{$("ratio-value").textContent=$("ratio").value+"%";$("ratio-value2").textContent=(100-$("ratio").value)+"%";};
$("save-settings").onclick=()=>{settings.name1=$("name1").value.trim()||"夫";settings.name2=$("name2").value.trim()||"妻";settings.ratio=Number($("ratio").value);if(payer!==settings.name1&&payer!==settings.name2)payer=settings.name1;save();populate();refresh();alert("設定を保存しました。");};
$("add-master").onclick=()=>{const v=$("new-master").value.trim();if(v&&!settings.masters.includes(v)){settings.masters.push(v);$("new-master").value="";save();populate();}};
$("analysis-period").onchange=()=>{$("custom-range").hidden=$("analysis-period").value!=="custom";renderAnalysis();};
["filter-category","filter-payee","filter-payer","filter-method","start-date","end-date"].forEach(id=>$(id).addEventListener("change",renderAnalysis));
$("reset-filters").onclick=()=>{["filter-category","filter-payee","filter-payer","filter-method"].forEach(id=>$(id).value="");$("analysis-period").value="all";$("custom-range").hidden=true;renderAnalysis();};
$("prev-month").onclick=()=>{viewDate.setMonth(viewDate.getMonth()-1);refresh();};
$("next-month").onclick=()=>{viewDate.setMonth(viewDate.getMonth()+1);refresh();};
$("add-category").onclick=()=>{const v=$("new-category").value.trim();if(!v)return;if(settings.categories.includes(v)){alert("同じ科目名が既にあります。");return;}settings.categories.push(v);$("new-category").value="";save();populate();refresh();};
$("export-csv").onclick=()=>{const rows=[["支払日","概要","支払先","勘定科目","支払い方法","支払者","金額"],...expenses.map(e=>[e.date,e.description,e.payee,e.category,e.method,e.payer,e.amount])];const csv="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="futari-expenses.csv";a.click();URL.revokeObjectURL(a.href);};
$("clear-data").onclick=()=>{if(confirm("この端末に保存された支出と設定を初期化しますか？")){localStorage.removeItem("futari-expenses");localStorage.removeItem("futari-settings");location.reload();}};
populate();refresh();

window.__futariReady=true;

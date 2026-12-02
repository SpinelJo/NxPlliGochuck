import {getAttendees} from "./store.js";
import {POSITIONS} from "./map-positions.js";
let attendees=[],day="첫콘",selected=null,zoom=1;
const $=s=>document.querySelector(s);
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function render(){
 const filtered=attendees.filter(a=>a.sections?.[day]);
 $("#map-title").textContent=day+" 참석 위치";$("#count").textContent=filtered.length;
 const q=$("#search").value.trim().toLowerCase();
 $("#people-list").innerHTML=filtered.filter(a=>a.name.toLowerCase().includes(q)).map(a=>`<button class="person-card ${selected===a.id?"selected":""}" data-person="${a.id}"><span class="swatch" style="background:${a.color_hex}"></span><span class="person-name">${escapeHtml(a.name)}</span><span class="person-section">${escapeHtml(a.sections[day])}</span></button>`).join("");
 $("#empty").classList.toggle("hidden",filtered.length>0);
 $("#map-markers").innerHTML=filtered.map(a=>{const p=POSITIONS[a.sections[day]]||[50,50];return `<button class="marker ${selected&&selected!==a.id?"dim":""} ${selected===a.id?"selected":""}" data-person="${a.id}" style="left:${p[0]}%;top:${p[1]}%;--marker:${a.color_hex}" title="${escapeHtml(a.name)} · ${escapeHtml(a.sections[day])}"><span class="dot"></span>${escapeHtml(a.name)}</button>`}).join("");
 document.querySelectorAll("[data-person]").forEach(el=>el.addEventListener("click",()=>{selected=selected===el.dataset.person?null:el.dataset.person;render()}));
}
document.querySelectorAll(".day-tab").forEach(b=>b.addEventListener("click",()=>{day=b.dataset.day;selected=null;document.querySelectorAll(".day-tab").forEach(x=>x.classList.toggle("active",x===b));render()}));
$("#search").addEventListener("input",render);
function setZoom(v){zoom=Math.max(.75,Math.min(2.4,v));$("#map-inner").style.transform=`scale(${zoom})`;$("#map-inner").style.marginBottom=`${($("#seat-map").height||600)*(zoom-1)}px`}
$("#zoom-in").onclick=()=>setZoom(zoom+.2);$("#zoom-out").onclick=()=>setZoom(zoom-.2);$("#zoom-reset").onclick=()=>setZoom(1);
try{attendees=await getAttendees();render()}catch(e){toast("데이터를 불러오지 못했어요.");console.error(e)}

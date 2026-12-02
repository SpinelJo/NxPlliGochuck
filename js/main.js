import {getAttendees} from "./store.js";
import {POSITIONS} from "./map-positions.js";
const style=document.createElement("style");style.textContent=`
.seat-ball-group{position:absolute;transform:translate(-50%,-50%);display:grid;grid-template-columns:repeat(var(--cols),var(--ball));gap:2px;justify-content:center;pointer-events:none}
.seat-ball-group:focus-within,.seat-ball-group:hover{z-index:10}
.seat-ball{position:relative;width:var(--ball);height:var(--ball);border:1px solid white;border-radius:50%;padding:0;background:var(--marker);box-shadow:0 0 0 1px #3335;cursor:pointer;pointer-events:auto}
.seat-ball.dim{opacity:.35}.seat-ball.selected{outline:2px solid var(--marker);outline-offset:2px;z-index:2}.seat-tip{display:none;position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);background:#292536;color:white;padding:5px 8px;border-radius:5px;font-size:11px;white-space:nowrap;pointer-events:none;z-index:20}.seat-ball:hover .seat-tip,.seat-ball:focus-visible .seat-tip,.seat-ball.selected .seat-tip{display:block}
`;document.head.append(style);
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
 const groups = new Map();
 for(const a of filtered){const section=a.sections[day];if(!POSITIONS[section])continue;if(!groups.has(section))groups.set(section,[]);groups.get(section).push(a);}
 $("#map-markers").innerHTML=[...groups].map(([section,people])=>{const p=POSITIONS[section];const cols=Math.min(5,Math.ceil(Math.sqrt(people.length)));return `<div class="seat-ball-group" style="left:${p[0]}%;top:${p[1]}%;--cols:${cols};--ball:${people.length>6?7:10}px">${people.map(a=>`<button class="seat-ball ${selected&&selected!==a.id?"dim":""} ${selected===a.id?"selected":""}" data-person="${escapeHtml(a.id)}" style="--marker:${escapeHtml(a.color_hex)}" aria-label="${escapeHtml(a.name)} · ${escapeHtml(section)}"><span class="seat-tip">${escapeHtml(a.name)} · ${escapeHtml(section)}</span></button>`).join("")}</div>`}).join("");
 document.querySelectorAll("[data-person]").forEach(el=>el.addEventListener("click",()=>{selected=selected===el.dataset.person?null:el.dataset.person;render()}));
}
document.querySelectorAll(".day-tab").forEach(b=>b.addEventListener("click",()=>{day=b.dataset.day;selected=null;document.querySelectorAll(".day-tab").forEach(x=>x.classList.toggle("active",x===b));render()}));
$("#search").addEventListener("input",render);
function setZoom(v){zoom=Math.max(.75,Math.min(2.4,v));$("#map-inner").style.transform=`scale(${zoom})`;$("#map-inner").style.marginBottom=`${($("#seat-map").height||600)*(zoom-1)}px`}
$("#zoom-in").onclick=()=>setZoom(zoom+.2);$("#zoom-out").onclick=()=>setZoom(zoom-.2);$("#zoom-reset").onclick=()=>setZoom(1);
try{attendees=await getAttendees();render()}catch(e){toast("데이터를 불러오지 못했어요.");console.error(e)}

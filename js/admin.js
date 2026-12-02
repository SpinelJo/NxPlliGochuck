import {PALETTE,SECTIONS} from "./config.js";
import {getAttendees,saveAttendee,deleteAttendee,availablePalette,supabaseReady,signIn,signOut,supabase,requireAdmin} from "./store.js";
let attendees=[],chosenColor=null,editingId=null,authorized=false,busy=false;
const $=s=>document.querySelector(s);
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function fillSections(){["#section-first","#section-middle","#section-last"].forEach(sel=>{$(sel).innerHTML=SECTIONS.map(s=>`<option value="${s}">${s||"미참석"}</option>`).join("")})}
function renderPalette(){
 const available=availablePalette(attendees,editingId);
 if(!chosenColor)chosenColor=available[0]?.hex||null;
 $("#palette").innerHTML=PALETTE.map(p=>{const used=!available.some(x=>x.hex===p.hex);const current=editingId&&attendees.find(a=>a.id===editingId)?.color_hex===p.hex;return `<button type="button" class="color-choice ${chosenColor===p.hex?"chosen":""}" data-color="${p.hex}" ${used&&!current?"disabled":""}><span class="swatch" style="background:${p.hex}"></span>${p.name}${used&&!current?" · 사용중":""}</button>`}).join("");
 $("#palette").querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{chosenColor=b.dataset.color;renderPalette()});
 if(!chosenColor){const first=available[0];if(first)chosenColor=first.hex}
}
function renderList(){
 $("#slots").textContent=`${attendees.length} / 15명`;
 $("#admin-empty").classList.toggle("hidden",attendees.length>0);
 $("#admin-list").innerHTML=attendees.map(a=>`<div class="admin-row"><span class="swatch" style="background:${a.color_hex}"></span><div><strong>${escapeHtml(a.name)}</strong><div class="meta">첫콘 ${a.sections?.첫콘||"—"} · 중콘 ${a.sections?.중콘||"—"} · 막콘 ${a.sections?.막콘||"—"}</div></div><div class="row-actions"><button data-edit="${a.id}">수정</button><button data-delete="${a.id}">삭제</button></div></div>`).join("");
 $("#admin-list").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(b.dataset.edit));
 $("#admin-list").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>remove(b.dataset.delete));
}
function reset(){editingId=null;chosenColor=null;$("#attendee-form").reset();$("#edit-id").value="";$("#form-title").textContent="참석자 추가";$("#save-button").textContent="참석자 추가";$("#cancel-edit").classList.add("hidden");renderPalette()}
function edit(id){const a=attendees.find(x=>x.id===id);if(!a)return;editingId=id;chosenColor=a.color_hex;$("#edit-id").value=id;$("#attendee-name").value=a.name;$("#section-first").value=a.sections?.첫콘||"";$("#section-middle").value=a.sections?.중콘||"";$("#section-last").value=a.sections?.막콘||"";$("#form-title").textContent="참석자 수정";$("#save-button").textContent="변경사항 저장";$("#cancel-edit").classList.remove("hidden");renderPalette();window.scrollTo({top:0,behavior:"smooth"})}
async function remove(id){if(!authorized||busy)return;const a=attendees.find(x=>x.id===id);if(!a||!confirm(`${a.name} 참석자를 삭제할까요?`))return;try{await deleteAttendee(id);attendees=await getAttendees();renderList();renderPalette();toast("삭제했어요.")}catch(e){toast(e.message||"삭제에 실패했어요.")}}
$("#attendee-form").addEventListener("submit",async e=>{e.preventDefault();if(!authorized||busy)return;const name=$("#attendee-name").value.trim();if(!name)return;
 if(!editingId&&attendees.length>=15){toast("최대 15명까지 등록할 수 있어요.");return}
 const color=PALETTE.find(p=>p.hex===chosenColor);if(!color){toast("사용 가능한 컬러를 선택해 주세요.");return}
 const item={id:editingId,name,color_name:color.name,color_hex:color.hex,sections:{"첫콘":$("#section-first").value,"중콘":$("#section-middle").value,"막콘":$("#section-last").value}};
 busy=true;$("#save-button").disabled=true;try{await saveAttendee(item);attendees=await getAttendees();renderList();reset();toast("저장했어요.")}catch(err){toast(err.message||"저장에 실패했어요.")}finally{busy=false;$("#save-button").disabled=!authorized}});
$("#cancel-edit").onclick=reset;
const panels=[...document.querySelectorAll(".admin-panel")];
const notice=$("#setup-notice");
const auth=document.createElement("form");auth.className="admin-panel";
auth.innerHTML='<h2>관리자 로그인</h2><label>이메일<input type="email" id="login-email" autocomplete="username" required></label><label>비밀번호<input type="password" id="login-password" autocomplete="current-password" required></label><button class="button primary" type="submit">로그인</button><p id="auth-error" role="alert"></p>';
notice.after(auth);
const logout=document.createElement("button");logout.type="button";logout.className="button secondary";logout.textContent="로그아웃";auth.after(logout);
function setAccess(ok){authorized=ok;panels.forEach(p=>{p.style.display=ok?"":"none"});auth.style.display=ok||!supabaseReady?"none":"";logout.style.display=ok?"":"none";}
function status(message){notice.textContent=message;}
setAccess(false);
auth.onsubmit=async e=>{e.preventDefault();const button=auth.querySelector("button");button.disabled=true;$("#auth-error").textContent="";try{const {error}=await signIn($("#login-email").value.trim(),$("#login-password").value);if(error)throw error;$("#login-password").value="";await init();}catch(e){$("#auth-error").textContent=e.message||"로그인 실패";}finally{button.disabled=false;}};
logout.onclick=async()=>{try{const {error}=await signOut();if(error)throw error;setAccess(false);attendees=[];reset();renderList();status("로그아웃되었습니다.");}catch(e){toast(e.message);}};
async function init(){setAccess(false);if(!supabaseReady){status("Supabase 연결 설정이 필요합니다. config.js를 확인하세요.");return;}try{const {data:{session},error}=await supabase.auth.getSession();if(error)throw error;if(!session){status("관리자 로그인이 필요합니다.");return;}await requireAdmin();attendees=await getAttendees();renderList();reset();setAccess(true);status("관리자 로그인 완료 · Supabase DB 연결됨");}catch(e){status(e.message||"관리자 인증 또는 데이터 조회 실패");$("#auth-error").textContent=e.message||"인증 실패";}}
fillSections();await init();

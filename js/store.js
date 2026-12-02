import {SUPABASE_URL,SUPABASE_ANON_KEY,PALETTE} from "./config.js";
import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

export const supabaseReady=Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const supabase=supabaseReady?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
export async function getAttendees(){
 requireConnection();
 const {data,error}=await supabase.from("attendees").select("id,name,color_name,color_hex,appearances(concert_day,section_code)").order("name");
 if(error)throw error;
 return (data||[]).map(a=>({...a,sections:Object.fromEntries((a.appearances||[]).map(x=>[x.concert_day,x.section_code]))}));
}
export async function saveAttendee(item){
 await requireAdmin();
 const payload={name:item.name,color_name:item.color_name,color_hex:item.color_hex};
 let id=item.id?.startsWith("local-")?null:item.id;
 if(id){const {error}=await supabase.from("attendees").update(payload).eq("id",id).select("id").single();if(error)throw error}
 else{const {data,error}=await supabase.from("attendees").insert(payload).select("id").single();if(error)throw error;id=data.id}
 const {error:delError}=await supabase.from("appearances").delete().eq("attendee_id",id);if(delError)throw delError;
 const rows=Object.entries(item.sections).filter(([,section])=>section).map(([concert_day,section_code])=>({attendee_id:id,concert_day,section_code}));
 if(rows.length){const {error}=await supabase.from("appearances").insert(rows);if(error)throw error}
}
export async function deleteAttendee(id){
 await requireAdmin();
 const {error}=await supabase.from("attendees").delete().eq("id",id).select("id").single();if(error)throw error;
}
export function availablePalette(attendees,editingId=null){
 const used=attendees.filter(x=>x.id!==editingId).map(x=>x.color_hex);
 return PALETTE.filter(p=>!used.includes(p.hex));
}
export async function signIn(email,password){if(!supabaseReady)throw new Error("Supabase 설정이 아직 완료되지 않았습니다.");return supabase.auth.signInWithPassword({email,password})}
export async function signOut(){if(supabaseReady)return supabase.auth.signOut()}

function requireConnection(){if(!supabaseReady)throw new Error("Supabase 연결 설정이 필요합니다.")}
export async function requireAdmin(){requireConnection();const {data:{user},error}=await supabase.auth.getUser();if(error||!user)throw new Error("관리자 로그인이 필요합니다.");const {data,error:err}=await supabase.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();if(err)throw err;if(!data)throw new Error("관리자 권한이 없습니다.");return user;}

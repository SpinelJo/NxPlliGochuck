import {SUPABASE_URL,SUPABASE_ANON_KEY,PALETTE} from "./config.js";
import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const KEY="plave-seat-map-demo-v1";
export const supabaseReady=Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const supabase=supabaseReady?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const seed=[
 {id:"demo-1",name:"민트",color_name:"민트",color_hex:"#35B99A",sections:{첫콘:"F6",중콘:"103",막콘:"T04"}},
 {id:"demo-2",name:"레몬",color_name:"레몬",color_hex:"#E5C83B",sections:{첫콘:"F3",중콘:"F10",막콘:"204"}},
 {id:"demo-3",name:"바이올렛",color_name:"바이올렛",color_hex:"#8961D5",sections:{첫콘:"F12",중콘:"T02",막콘:"408"}},
 {id:"demo-4",name:"레드",color_name:"레드",color_hex:"#E65363",sections:{첫콘:"204",중콘:"F5",막콘:"F15"}}
];
function readLocal(){try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):seed}catch{return seed}}
function writeLocal(data){localStorage.setItem(KEY,JSON.stringify(data))}
export async function getAttendees(){
 if(!supabaseReady)return readLocal();
 const {data,error}=await supabase.from("attendees").select("id,name,color_name,color_hex,appearances(concert_day,section_code)").order("name");
 if(error)throw error;
 return (data||[]).map(a=>({...a,sections:Object.fromEntries((a.appearances||[]).map(x=>[x.concert_day,x.section_code]))}));
}
export async function saveAttendee(item){
 if(!supabaseReady){const list=readLocal();const idx=list.findIndex(x=>x.id===item.id);if(idx>=0)list[idx]=item;else list.push(item);writeLocal(list);return}
 const payload={name:item.name,color_name:item.color_name,color_hex:item.color_hex};
 let id=item.id;
 if(id){const {error}=await supabase.from("attendees").update(payload).eq("id",id);if(error)throw error}
 else{const {data,error}=await supabase.from("attendees").insert(payload).select("id").single();if(error)throw error;id=data.id}
 const {error:delError}=await supabase.from("appearances").delete().eq("attendee_id",id);if(delError)throw delError;
 const rows=Object.entries(item.sections).filter(([,section])=>section).map(([concert_day,section_code])=>({attendee_id:id,concert_day,section_code}));
 if(rows.length){const {error}=await supabase.from("appearances").insert(rows);if(error)throw error}
}
export async function deleteAttendee(id){
 if(!supabaseReady){writeLocal(readLocal().filter(x=>x.id!==id));return}
 const {error}=await supabase.from("attendees").delete().eq("id",id);if(error)throw error;
}
export function availablePalette(attendees,editingId=null){
 const used=attendees.filter(x=>x.id!==editingId).map(x=>x.color_hex);
 return PALETTE.filter(p=>!used.includes(p.hex));
}
export async function signIn(email,password){if(!supabaseReady)throw new Error("Supabase 설정이 아직 완료되지 않았습니다.");return supabase.auth.signInWithPassword({email,password})}
export async function signOut(){if(supabaseReady)return supabase.auth.signOut()}

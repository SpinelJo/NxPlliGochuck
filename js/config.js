export const SUPABASE_URL = "";
export const SUPABASE_ANON_KEY = "";
export const PALETTE = [{"name": "민트", "hex": "#35B99A"}, {"name": "레몬", "hex": "#E5C83B"}, {"name": "레드", "hex": "#E65363"}, {"name": "바이올렛", "hex": "#8961D5"}, {"name": "체리", "hex": "#D83270"}, {"name": "오렌지", "hex": "#F18A43"}, {"name": "스카이블루", "hex": "#48A9DE"}, {"name": "라벤더", "hex": "#B18BDF"}, {"name": "코랄", "hex": "#F07878"}, {"name": "에메랄드", "hex": "#239B78"}, {"name": "피치", "hex": "#F3A77E"}, {"name": "로즈핑크", "hex": "#E58CB5"}, {"name": "소다블루", "hex": "#6488E8"}, {"name": "라임", "hex": "#91B943"}, {"name": "플럼", "hex": "#98518D"}];
export const DAYS = ["첫콘","중콘","막콘"];
export const SECTIONS = ["", ...Array.from({length:16},(_,i)=>`F${i+1}`), ...Array.from({length:17},(_,i)=>`T${String(i+1).padStart(2,"0")}`), ...Array.from({length:14},(_,i)=>String(101+i)), ...Array.from({length:10},(_,i)=>String(201+i)), ...Array.from({length:22},(_,i)=>String(301+i)), ...Array.from({length:24},(_,i)=>String(401+i))];

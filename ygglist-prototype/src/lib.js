
export const STORAGE_KEY='ygglist:data:v1';
export const PURCHASES_KEY='ygglist:purchases:v1';
export const USER_KEY='ygglist:user';
export const kcalDB = { 'arroz':130,'feijão':127,'banana':89,'maçã':52,'tomate':18,'carne bovina':217,'frango':165,'leite':42,'azeite':884,'pão':265,'açúcar':387,'batata':77 };
export const categories = { 'Hortifruti':['banana','maçã','tomate','batata','alface','cebola','alho'], 'Laticínios':['leite','queijo','iogurte','manteiga'], 'Carnes':['frango','carne bovina','porco','peixe'], 'Mercearia':['arroz','feijão','açúcar','sal','azeite','pão','macarrão','farinha'], 'Bebidas':['água','refrigerante','suco','cerveja','vinho'] };
export function guessCategory(name){ const n=name.toLowerCase(); for(const [cat,arr] of Object.entries(categories)){ if(arr.some(x=>n.includes(x))) return cat; } return 'Outros'; }
export function save(k,v){ localStorage.setItem(k, JSON.stringify(v)); }
export function load(k,def){ try{ const r=localStorage.getItem(k); return r? JSON.parse(r): def; }catch{ return def; } }
export const fmtBRL = v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const uid = ()=> Math.random().toString(36).slice(2)+Date.now().toString(36);
export const todayISO = ()=>{ const d=new Date(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0'); return `${d.getFullYear()}-${m}-${day}`; };

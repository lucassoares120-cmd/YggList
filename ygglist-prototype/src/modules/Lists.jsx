
import React, {useEffect, useMemo, useState} from 'react';
import { STORAGE_KEY, PURCHASES_KEY, fmtBRL, uid, todayISO, kcalDB, guessCategory, load, save } from '../lib.js';

function imageFor(name){
  const map={ leite:'🥛', banana:'🍌', arroz:'🍚', tomate:'🍅', carne:'🥩', pão:'🍞', ovo:'🥚', azeite:'🫒'};
  const k=Object.keys(map).find(m=>name.toLowerCase().includes(m)); return k? map[k]:'🛒';
}
const CATALOG = ['arroz','feijão','banana','maçã','tomate','batata','alface','cebola','alho','leite','queijo','iogurte','manteiga','frango','carne bovina','porco','peixe','açúcar','sal','azeite','pão','macarrão','farinha','água','refrigerante','suco','cerveja','vinho'];

export default function Lists(){
  const [data, setData] = useState(()=>load(STORAGE_KEY, {}));
  const [dateISO, setDateISO] = useState(todayISO());
  const day = useMemo(()=> data[dateISO] ?? {dateISO, items:[]}, [data, dateISO]);
  useEffect(()=>{ save(STORAGE_KEY, data); },[data]);
  const setDay = (up)=> setData(p=> ({...p, [dateISO]: up(p[dateISO]??{dateISO, items:[]})}));

  const [name, setName] = useState(''); const [qty, setQty]=useState(1); const [unit,setUnit]=useState('un'); const [price,setPrice]=useState(''); const [weight,setWeight]=useState(''); const [note,setNote]=useState(''); const [showSuggest,setShowSuggest]=useState(false);
  const toBuy = day.items.filter(i=>!i.inCart).sort((a,b)=> (a.category||'').localeCompare(b.category||''));
  const cart = day.items.filter(i=>i.inCart).sort((a,b)=> (a.category||'').localeCompare(b.category||''));

  const lastPriceFor = (n)=>{ const all = Object.values(data).flatMap(d=>d.items).filter(i=>i.name.toLowerCase()===n.toLowerCase() && typeof i.price==='number'); const s = all.sort((a,b)=> b.createdAt - a.createdAt)[0]; return s?.price; };

  function addItem(n){
    const nm=(n??name).trim(); if(!nm) return;
    const item={ id:uid(), name:nm, qty:qty||1, unit, price: price? Number(String(price).replace(',','.')):undefined, weight: weight? Number(String(weight).replace(',','.')):undefined, note: note||undefined, image:imageFor(nm), kcalPer100:kcalDB[nm.toLowerCase()], category:guessCategory(nm), inCart:false, createdAt:Date.now() };
    setDay(prev=> ({...prev, items:[item, ...prev.items]}));
    setName(''); setQty(1); setUnit('un'); setPrice(''); setWeight(''); setNote(''); setShowSuggest(false);
  }
  const toggleCart=(id,val)=> setDay(prev=> ({...prev, items: prev.items.map(i=> i.id===id? {...i, inCart:val}:i)}));
  const updateItem=(id,patch)=> setDay(prev=> ({...prev, items: prev.items.map(i=> i.id===id? {...i, ...patch}:i)}));
  const removeItem=(id)=> setDay(prev=> ({...prev, items: prev.items.filter(i=> i.id!==id)}));
  const total = (list)=> list.reduce((a,i)=> a + (i.price||0)*(i.qty||1), 0);
  const finalizePurchase=()=>{ if(cart.length===0) return; const purchases = load(PURCHASES_KEY, []); purchases.push({ id:uid(), dateISO, items:cart, total: total(cart), createdAt:Date.now() }); save(PURCHASES_KEY, purchases); setDay(prev=> ({...prev, items: prev.items.map(i=> cart.find(c=>c.id===i.id)? {...i, inCart:false}:i)})); alert('Compra finalizada e salva!'); };
  const suggestions = name.length>0 ? CATALOG.filter(x=> x.toLowerCase().includes(name.toLowerCase())).slice(0,6) : [];

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl border shadow-sm p-4 flex items-end gap-3 flex-wrap">
        <div><label className="text-sm">Dia</label><input type="date" value={dateISO} onChange={e=>setDateISO(e.target.value)} className="border rounded-lg px-3 py-2"/></div>
        <div className="flex-1 min-w-[200px]">
          <label className="text-sm">Item</label>
          <input value={name} onChange={e=>{setName(e.target.value); setShowSuggest(true);}} onFocus={()=>setShowSuggest(true)} placeholder="Digite o item..." className="w-full border rounded-lg px-3 py-2"/>
          {showSuggest && suggestions.length>0 && (
            <div className="mt-1 border rounded-lg bg-white shadow-sm p-2 text-sm">
              {suggestions.map(s=> <button key={s} onClick={()=>addItem(s)} className="block w-full text-left p-1 rounded hover:bg-ygg-100">{s}</button>)}
              <button onClick={()=>addItem()} className="block w-full text-left p-1 rounded bg-ygg-700 text-white mt-1">➕ Adicionar “{name}”</button>
            </div>
          )}
        </div>
        <div><label className="text-sm">Qtd</label><input type="number" min={0} step={1} value={qty} onChange={e=>setQty(Number(e.target.value))} className="w-20 border rounded-lg px-3 py-2"/></div>
        <div><label className="text-sm">Tipo</label><select value={unit} onChange={e=>setUnit(e.target.value)} className="border rounded-lg px-3 py-2"><option>un</option><option>kg</option><option>g</option><option>L</option><option>mL</option><option>pacote</option><option>caixa</option><option>saco</option><option>bandeja</option><option>garrafa</option><option>lata</option><option>outro</option></select></div>
        <div><label className="text-sm">Preço (R$)</label><input value={price} onChange={e=>setPrice(e.target.value)} inputMode="decimal" placeholder="5,99" className="w-28 border rounded-lg px-3 py-2"/></div>
        <div><label className="text-sm">Peso</label><input value={weight} onChange={e=>setWeight(e.target.value)} inputMode="decimal" placeholder="Opcional" className="w-28 border rounded-lg px-3 py-2"/></div>
        <div className="flex-1 min-w-[160px]"><label className="text-sm">Observação</label><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Marca X, maturação, etc." className="w-full border rounded-lg px-3 py-2"/></div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2"><span>📝</span><h3 className="font-semibold">Lista</h3></div>
          <div className="text-sm text-slate-600 mb-2">Total: {fmtBRL(total(toBuy))}</div>
          <div className="space-y-2">
            {toBuy.map(i=> (
              <div key={i.id} className="border rounded-xl p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><div className="text-2xl">{i.image}</div><div><div className="font-medium">{i.name}</div><div className="text-xs text-slate-500">{i.category}</div></div></div>
                  <div className="text-sm">{typeof i.price==='number'? fmtBRL(i.price*(i.qty||1)):'—'}</div>
                </div>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-6 gap-2 text-sm">
                  <input type="number" value={i.qty} onChange={e=>updateItem(i.id,{qty:Number(e.target.value)})} className="border rounded-lg px-2 py-1"/>
                  <select value={i.unit} onChange={e=>updateItem(i.id,{unit:e.target.value})} className="border rounded-lg px-2 py-1"><option>un</option><option>kg</option><option>g</option><option>L</option><option>mL</option><option>pacote</option><option>caixa</option><option>saco</option><option>bandeja</option><option>garrafa</option><option>lata</option><option>outro</option></select>
                  <input value={i.price ?? ''} onChange={e=>updateItem(i.id,{price:e.target.value? Number(String(e.target.value).replace(',','.')):undefined})} placeholder="Preço" className="border rounded-lg px-2 py-1"/>
                  <input value={i.weight ?? ''} onChange={e=>updateItem(i.id,{weight:e.target.value? Number(String(e.target.value).replace(',','.')):undefined})} placeholder="Peso" className="border rounded-lg px-2 py-1"/>
                  <input value={i.note ?? ''} onChange={e=>updateItem(i.id,{note:e.target.value})} placeholder="Obs." className="border rounded-lg px-2 py-1"/>
                  <div className="text-xs text-slate-500 flex items-center">{(i.kcalPer100? `${i.kcalPer100} kcal/100g` : (lastPriceFor(i.name)? `Último: ${fmtBRL(lastPriceFor(i.name))}` : ''))}</div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={()=>toggleCart(i.id,true)} className="px-3 py-2 rounded-lg bg-ygg-700 text-white text-sm">Adicionar ao Carrinho</button>
                  <button onClick={()=>removeItem(i.id)} className="px-3 py-2 rounded-lg border text-sm">Remover</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2"><span>🛒</span><h3 className="font-semibold">Carrinho</h3></div>
          <div className="text-sm text-slate-600 mb-2">Total: {fmtBRL(total(cart))}</div>
          <div className="space-y-2">
            {cart.map(i=> (
              <div key={i.id} className="border rounded-xl p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><div className="text-2xl">{i.image}</div><div><div className="font-medium">{i.name}</div><div className="text-xs text-slate-500">{i.category}</div></div></div>
                  <div className="text-sm">{typeof i.price==='number'? fmtBRL(i.price*(i.qty||1)):'—'}</div>
                </div>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-6 gap-2 text-sm">
                  <input type="number" value={i.qty} onChange={e=>updateItem(i.id,{qty:Number(e.target.value)})} className="border rounded-lg px-2 py-1"/>
                  <select value={i.unit} onChange={e=>updateItem(i.id,{unit:e.target.value})} className="border rounded-lg px-2 py-1"><option>un</option><option>kg</option><option>g</option><option>L</option><option>mL</option><option>pacote</option><option>caixa</option><option>saco</option><option>bandeja</option><option>garrafa</option><option>lata</option><option>outro</option></select>
                  <input value={i.price ?? ''} onChange={e=>updateItem(i.id,{price:e.target.value? Number(String(e.target.value).replace(',','.')):undefined})} placeholder="Preço" className="border rounded-lg px-2 py-1"/>
                  <input value={i.weight ?? ''} onChange={e=>updateItem(i.id,{weight:e.target.value? Number(String(e.target.value).replace(',','.')):undefined})} placeholder="Peso" className="border rounded-lg px-2 py-1"/>
                  <input value={i.note ?? ''} onChange={e=>updateItem(i.id,{note:e.target.value})} placeholder="Obs." className="border rounded-lg px-2 py-1"/>
                  <div className="text-xs text-slate-500 flex items-center">{i.kcalPer100? `${i.kcalPer100} kcal/100g` : ''}</div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={()=>toggleCart(i.id,false)} className="px-3 py-2 rounded-lg bg-slate-200 text-sm">Voltar p/ Lista</button>
                  <button onClick={()=>removeItem(i.id)} className="px-3 py-2 rounded-lg border text-sm">Remover</button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3"><button onClick={finalizePurchase} className="px-4 py-3 rounded-xl bg-emerald-600 text-white w-full">✅ Compra finalizada (salvar)</button></div>
        </div>
      </div>
    </section>
  );
}

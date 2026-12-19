const express=require('express'),fs=require('fs'),path=require('path');
const app=express();app.use(express.json());app.use(express.static('public'));
const DB=process.env.DB_PATH||'db.json';
const load=()=>{try{return JSON.parse(fs.readFileSync(DB))}catch(e){return{products:[],orders:[],shops:{}}}};
const save=d=>fs.writeFileSync(DB,JSON.stringify(d));
const fmt=n=>n.toLocaleString('ru-RU')+" so'm";
async function tg(chat,text){const t=process.env.TG_TOKEN;if(!t||!chat)return;
 try{await fetch(`https://api.telegram.org/bot${t}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text})})}catch(e){}}
app.get('/api/products',(q,r)=>r.json(load().products));
app.post('/api/products',(q,r)=>{const d=load(),p={...q.body,id:Date.now(),r:5,rv:0};
 if(!p.n||!p.p)return r.status(400).json({error:'nom va narx kerak'});d.products.push(p);
 if(q.body.tg)d.shops[p.s]=q.body.tg;save(d);r.json(p)});
app.post('/api/orders',async(q,r)=>{const d=load(),o={...q.body,no:Math.floor(1e5+Math.random()*9e5),date:new Date().toISOString()};
 d.orders.unshift(o);save(d);
 const byShop={};for(const[id,qty]of Object.entries(o.items||{})){const p=d.products.find(x=>x.id==id);if(p)(byShop[p.s]=byShop[p.s]||[]).push(`${p.n} × ${qty} = ${fmt(p.p*qty)}`)}
 for(const[s,l]of Object.entries(byShop))await tg(d.shops[s]||process.env.TG_ADMIN,`🛒 Yangi buyurtma №${o.no}\n${l.join('\n')}\n👤 ${o.n}\n📞 ${o.ph}\n📍 ${o.a}\n💳 ${o.pay}`);
 r.json({no:o.no})});
app.get('/api/orders',(q,r)=>r.json(load().orders));
app.listen(process.env.PORT||3000,()=>console.log('Bozorchi ishlayapti'));

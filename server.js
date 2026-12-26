const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const web=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(__dirname+'/index.html').pipe(r)});
const wss=new WebSocketServer({server:web,maxPayload:1024});
const salas=Array.from({length:10},()=>new Set());let id=0;
const cuentas=()=>salas.map(s=>s.size);
const manda=(c,o)=>c.readyState===1&&c.send(JSON.stringify(o));
wss.on('connection',c=>{c.id=++id;manda(c,{tu:c.id,lista:cuentas()});
 c.on('message',t=>{let m;try{m=JSON.parse(t)}catch(e){return}if(!m)return;
  if(m.entra){const s=salas[m.entra-1];if(!s||c.sala)return;if(s.size>=50)return manda(c,{lista:cuentas()});c.n=String(m.n).slice(0,14);c.sala=s;s.add(c);manda(c,{dentro:m.entra})}
  else if(c.sala&&[m.e,m.col,m.x,m.y,m.z,m.r].every(Number.isFinite))c.d={id:c.id,n:c.n,e:m.e,col:m.col,rex:!!m.rex,giga:!!m.giga,x:m.x,y:m.y,z:m.z,r:m.r}});
 c.on('error',()=>{});c.on('close',()=>c.sala&&c.sala.delete(c))});
setInterval(()=>{for(const s of salas){const todos=[...s].map(c=>c.d).filter(Boolean);for(const c of s)manda(c,{todos})}},100);
setInterval(()=>{for(const c of wss.clients)if(!c.sala)manda(c,{lista:cuentas()})},3000);
web.listen(process.env.PORT||3000,()=>console.log('Servidor listo'));

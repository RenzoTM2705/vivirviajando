pagina('d-micro','Micro','''
:root{--n:#15171c;--fondo:#ffc91f;--rojo:#c91f2e;--azul:#1b3a8f;--verde:#0d7a4c;--naranja:#e8650a;--cel:#2aa7d6;--mor:#7a3f98;--blanco:#fff}
body{background:var(--fondo);color:var(--n);font:400 17px/1.45 Kanit,sans-serif}
.cab{background:var(--n);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:10px clamp(16px,3vw,44px)}
.marca{font:italic 800 28px/1 Kanit;color:var(--fondo)}.monedas input:checked+span{background:var(--fondo);color:var(--n)}.monedas span{font-weight:600}
main{max-width:1280px;margin:auto;padding:0 clamp(16px,3vw,44px)}
.top{display:grid;grid-template-columns:1fr 1fr;gap:40px;padding:36px 0 30px;align-items:start}
h1{font:italic 800 clamp(38px,5vw,68px)/1 Kanit;letter-spacing:-.025em}
.para{font-size:20px;margin-top:16px;max-width:44ch}.para strong{font-weight:800}
form{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}form .campo:nth-child(3){grid-column:1/-1}
.campo label{display:block;font-size:15px;line-height:1.25;margin-bottom:4px}
form .campo{align-self:end}
select,.importe{width:100%;height:48px;border:2px solid var(--n);border-radius:6px;background:#fff;color:var(--n);padding:0 10px;font-weight:600;font-size:18px}
.importe{display:flex;align-items:center;gap:6px}.importe input{border:0;background:none;width:100%;height:100%;outline:0;font-weight:600}
select:focus-visible,.importe:focus-within{outline:3px solid var(--azul);outline-offset:2px}
.via{background:#4a4d55;margin:0 calc(50% - 50vw);padding:26px max(16px,calc(50vw - 596px)) 30px;color:#fff;overflow:hidden}
.ruta{display:flex;justify-content:space-between;gap:12px;align-items:baseline;font:italic 800 24px/1.1 Kanit;margin-bottom:10px}.ruta .num{font:600 18px Kanit}
.bus{position:relative;margin-bottom:46px;color:var(--n)}.via>div:last-child .bus{margin-bottom:26px}
.carro{position:relative;border-radius:16px 26px 8px 8px;background:#fff;border:3px solid var(--n);overflow:hidden}
.lunas{height:46px;background:repeating-linear-gradient(90deg,#bfe6f5 0 54px,var(--n) 54px 58px);border-bottom:3px solid var(--n)}
.franjas{display:flex;height:76px}.franjas div{flex:none;min-width:0;display:flex;align-items:center;justify-content:center;overflow:hidden;font:italic 800 21px/1 Kanit;color:#fff;background:var(--f);white-space:nowrap}
.franjas .q{color:var(--verde);background:#fff}
.fuera{position:absolute;top:49px;height:76px;display:grid;place-items:center;font:italic 800 18px/1 Kanit;color:var(--n);background:repeating-linear-gradient(135deg,var(--rojo) 0 10px,#fff 10px 20px);border:3px solid var(--n);border-left:0}
.fuera b{background:#fff;padding:7px 12px}.rueda{position:absolute;bottom:-20px;width:44px;height:44px;border-radius:50%;background:#cfd2d8;border:11px solid var(--n)}
.tabla{width:100%;border-collapse:collapse;margin:30px 0 0}.tabla th,.tabla td{padding:9px 4px;border-bottom:2px solid var(--n);text-align:right;font-size:18px}.tabla th:first-child{text-align:left}.tabla td{font-weight:600}
.tabla th{font-weight:600}.c{display:inline-block;width:28px;height:16px;margin-right:12px;vertical-align:-1px;background:var(--f);border:2px solid var(--n)}
.tabla tr:last-child :is(th,td){font-weight:800;font-size:21px}
.pie{display:grid;grid-template-columns:1fr 1fr;gap:40px;padding:34px 0 60px}.pie h2{font:italic 800 26px/1.1 Kanit;margin-bottom:8px}.pie p+p{margin-top:8px}.campos{display:flex;gap:16px;margin-top:14px}.campos .campo{flex:1;align-self:end}
@media(max-width:760px){.top,.pie{grid-template-columns:1fr;gap:24px}.top{padding:24px 0}.top form{order:-1}form .campo:nth-child(3),form .campo:nth-child(5){grid-column:1/-1}form .campo:nth-child(4){grid-column:1/-1}
.franjas{height:60px}.fuera{height:60px;top:37px}.lunas{height:34px;background:repeating-linear-gradient(90deg,#bfe6f5 0 34px,var(--n) 34px 37px)}.franjas div{font-size:15px}.rueda{width:34px;height:34px;border-width:9px;bottom:-16px}.via{padding-left:16px;padding-right:16px}.tabla th,.tabla td{font-size:16px}.c{width:18px;margin-right:8px}}
''','''<header class="cab"><p class="marca">me-mudo</p>{{MON}}</header><main>
<div class="top"><div aria-live="polite"><h1 data-t="frase"></h1>{{PARA}}</div><form onsubmit="return false">{{distrito}}{{perfil}}{{neto}}{{ciudad}}{{oferta}}</form></div>
<div class="via" id="via"></div><table class="tabla" id="tabla"></table><div class="pie">{{CORR}}{{NOTAS}}</div></main>''','''
const C={alquiler:'--rojo',comida:'--azul',transporte:'--naranja',salud:'--verde',casa:'--cel',resto:'--mor'}
let ult;const dib=(r,u)=>{ult=[r,u]
 const max=Math.max(r.aqui.neto,r.aqui.total,r.alla.neto,r.alla.total),an=via.clientWidth-2*parseFloat(getComputedStyle(via).paddingLeft)
 const bus=l=>{const px=v=>v/max*an,cab=px(l.neto);let x=0
  const fr=l.grupos.map(g=>{const w=Math.max(0,Math.min(px(g.valor),cab-x));x+=w;return `<div style="--f:var(${C[g.id]});width:${w}px">${w>g.nombre.length*13?g.nombre:''}</div>`}).join('')
  const q=px(l.queda),nota=l.queda<0?'Falta':'Te queda'
  return `<div><p class="ruta"><span>${l.nombre}</span><span class="num">${u.dinero(u.redondo(l.neto))} al mes</span></p><div class="bus" aria-hidden="true"><div class="carro" style="width:${cab}px"><div class="lunas"></div><div class="franjas">${fr}${q>0?`<div class="q" style="width:${q}px">${q>100?nota:''}</div>`:''}</div></div>${q<0?`<div class="fuera" style="left:${cab-3}px;width:${-q}px">${-q>150?`<b>Faltan ${u.dinero(u.redondo(-l.queda))}</b>`:''}</div>`:''}<span class="rueda" style="left:${Math.min(60,cab*.12)}px"></span><span class="rueda" style="left:${cab-Math.min(110,cab*.26)}px"></span></div></div>`}
 via.innerHTML=bus(r.aqui)+bus(r.alla)
 const f=(n,c,a,b)=>`<tr><th scope="row">${c?`<span class="c" style="--f:var(${c})"></span>`:''}${n}</th><td class="num">${u.dinero(u.redondo(a))}</td><td class="num">${u.dinero(u.redondo(b))}</td></tr>`
 tabla.innerHTML=`<caption class="oculto">Gastos al mes</caption><thead><tr><th scope="col">Al mes</th><th scope="col">${r.aqui.nombre}</th><th scope="col">${r.alla.nombre}</th></tr></thead><tbody>${r.aqui.grupos.map((g,i)=>f(g.nombre,C[g.id],g.valor,r.alla.grupos[i].valor)).join('')}${f('Te queda','',r.aqui.queda,r.alla.queda)}</tbody>`}
MM.iniciar(dib);addEventListener('resize',()=>dib(...ult))''')

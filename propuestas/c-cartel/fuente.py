pagina('c-cartel','Cartel','''
:root{--n:#0d0b10;--rosa:#ff2f92;--am:#fff02a;--ve:#41f04b;--na:#ff8412;--ce:#22d4ff}
body{background:var(--n);color:#fff;font:400 17px/1.45 Figtree,sans-serif}
.cab{display:flex;justify-content:space-between;align-items:center;background:var(--rosa);color:var(--n);padding:8px clamp(16px,3vw,44px)}
.marca,h1,h2,.lin{font-family:"Bowlby One",sans-serif;font-weight:400}.marca{font-size:24px}
.monedas input:checked+span{background:var(--n);color:var(--am)}
form{background:var(--am);color:var(--n);display:grid;grid-template-columns:repeat(5,1fr);gap:14px;padding:16px clamp(16px,3vw,44px) 20px;align-items:end}
.campo label{display:block;font-weight:700;font-size:15px;line-height:1.2;margin-bottom:5px}
select,.importe{width:100%;height:48px;border:3px solid var(--n);border-radius:0;background:#fff;color:var(--n);padding:0 10px;font-weight:700;font-size:18px}
.importe{display:flex;align-items:center;gap:6px}.importe input{border:0;background:none;width:100%;height:100%;outline:0;font-weight:700}
select:focus-visible,.importe:focus-within{outline:4px solid var(--rosa);outline-offset:1px}
main{padding:0 clamp(16px,3vw,44px)}
.resp{text-align:center;padding:44px 0 36px}
h1{font-size:clamp(30px,5vw,68px);line-height:1.02;color:var(--ve);max-width:20ch;margin:auto}
.gran{margin:34px 0 26px}.gran svg{width:min(100%,900px);height:auto;max-height:230px;overflow:visible;font:400 100px "Bowlby One"}.gran text{stroke-linejoin:round}
.sub{font-size:20px;max-width:54ch;margin:auto}
.duelo{display:grid;grid-template-columns:1fr 1fr;border-top:6px solid var(--rosa);border-bottom:6px solid var(--rosa)}
.lado{padding:30px 0 34px;text-align:center;min-width:0;display:flex;flex-direction:column}.lado+.lado{border-left:6px solid var(--rosa)}
.lado h2{font-size:clamp(20px,3vw,38px);line-height:1.1;color:var(--am)}.lado>p{font-size:18px;margin-bottom:20px}
.lin{line-height:1.06;margin:.16em 0;overflow-wrap:anywhere}.lin .num{display:block;font:700 17px/1.4 Figtree;color:#fff}
.fin{margin-top:auto;padding-top:18px;border-top:3px dashed #ffffff88}.fin b{display:block;font:400 clamp(26px,4vw,48px)/1.1 "Bowlby One";color:var(--ve)}.fin.mal b{color:var(--rosa)}
.pie{display:grid;grid-template-columns:1fr 1fr;gap:36px;padding:36px 0 60px}.pie h2{font-size:24px;line-height:1.15;color:var(--ce);margin-bottom:10px}.pie p+p{margin-top:8px}.campos{display:flex;gap:16px;margin-top:16px}.campos .campo{flex:1}
@media(max-width:900px){form{grid-template-columns:1fr 1fr}form .campo:nth-child(n+3){grid-column:1/-1}}
@media(max-width:760px){.pie{grid-template-columns:1fr}.resp{padding:30px 0 26px}.lado{padding:22px 6px}}
''','''<header class="cab"><p class="marca">me-mudo</p>{{MON}}</header><form onsubmit="return false">{{distrito}}{{perfil}}{{neto}}{{ciudad}}{{oferta}}</form>
<main><div class="resp" aria-live="polite"><h1 data-t="frase"></h1><p class="gran" id="gran"></p><p class="sub">netos al mes para vivir igual que en <span data-t="distrito"></span>, <span data-t="rango"></span></p></div>
<div class="duelo" id="duelo"></div><div class="pie">{{CORR}}{{NOTAS}}</div></main>''','''
const C={alquiler:'--rosa',comida:'--na',transporte:'--ce',salud:'--ve',casa:'--am',resto:'--na'}
MM.iniciar((r,u)=>{
 const t=r.textos.igual,capa=(k,s)=>`<text style="fill:var(${k});stroke:var(${k});stroke-width:${s}">${t}</text>`
 gran.innerHTML=`<span class="oculto">${t}</span><svg aria-hidden="true">${capa('--rosa',44)}${capa('--na',30)}${capa('--am',16)}${capa('--n',0)}</svg>`
 const ajustar=()=>{const s=gran.querySelector('svg'),c=s.lastChild.getBBox();s.setAttribute('viewBox',`${c.x-24} ${c.y+14} ${c.width+48} ${c.height-22}`)};ajustar();document.fonts.ready.then(ajustar)
 const max=Math.max(...[...r.aqui.grupos,...r.alla.grupos].map(g=>g.valor)),w=duelo.clientWidth/2-(innerWidth<760?20:110)
 const lado=l=>`<section class="lado"><h2>${l.nombre}</h2><p class="num">${u.dinero(u.redondo(l.neto))} al mes</p>${[...l.grupos].sort((a,b)=>b.valor-a.valor).map(g=>`<p class="lin" style="color:var(${C[g.id]});font-size:${Math.max(14,Math.sqrt(g.valor/max)*w/(g.id==='alquiler'?6.4:Math.max(8,g.nombre.length*.8)))}px">${g.nombre}<span class="num">${u.dinero(u.redondo(g.valor))}</span></p>`).join('')}<p class="fin${l.queda<0?' mal':''}">${l.queda<0?'Te falta':'Te queda'}<b class="num">${u.dinero(u.redondo(Math.abs(l.queda)))}</b></p></section>`
 duelo.innerHTML=lado(r.aqui)+lado(r.alla)
})''')

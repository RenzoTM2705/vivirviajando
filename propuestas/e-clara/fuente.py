pagina('e-clara','Clara','''
:root{--n:#17211d;--g:#0b6b4d;--s:#e3f1ea;--gris:#56625c;--l:#d5ddd8;--ambar:#b45309}
body{background:#fff;color:var(--n);font:400 16px/1.5 Onest,sans-serif}
.cab{display:flex;justify-content:space-between;align-items:center;padding:12px clamp(16px,4vw,48px);border-bottom:1px solid var(--l)}
.marca{font-weight:700;font-size:20px;color:var(--g)}
.monedas{background:var(--s);border-radius:10px;padding:3px}.monedas span{border-radius:8px;min-height:38px;padding:7px 12px}.monedas input:checked+span{background:var(--g);color:#fff}
main{max-width:1160px;margin:auto;padding:36px clamp(16px,4vw,48px) 60px;display:grid;grid-template-columns:320px 1fr;gap:28px 64px}
.campo{margin-bottom:16px}.campo label{display:block;font-weight:600;font-size:15px;margin-bottom:5px}
select,.importe{width:100%;height:48px;border:1px solid #8b9791;border-radius:10px;background:#fff;padding:0 12px}
.importe{display:flex;align-items:center;gap:8px}.importe>span{color:var(--gris)}.importe input{border:0;background:none;width:100%;height:100%;outline:0}
select:focus-visible,.importe:focus-within{outline:3px solid #0b6b4d66;outline-offset:1px;border-color:var(--g)}
.res{background:var(--s);border-radius:16px;padding:30px 32px}
h1{font-size:clamp(28px,3.4vw,42px);line-height:1.12;letter-spacing:-.025em;font-weight:700}
.para{font-size:18px;margin-top:10px}.para strong{font-weight:700}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:22px;padding-top:20px;border-top:1px solid #0b6b4d44}.dos dt{color:#3c4f46}.dos dd{font-size:26px;font-weight:700;letter-spacing:-.02em}
.det{margin-top:34px}.det h2,.corregir h2,.notas h2{font-size:20px;font-weight:700;margin-bottom:10px}
.fila{display:grid;grid-template-columns:170px 1fr;gap:16px;padding:12px 0;border-top:1px solid var(--l)}.fila h3{font-size:16px;font-weight:600}
.b{display:grid;grid-template-columns:1fr 92px;gap:12px;align-items:center;font-size:15px}.b+.b{margin-top:4px}.b .num{text-align:right}
.b i{display:block;height:14px;border-radius:3px;background:var(--c);min-width:2px}.b:first-child{--c:#9dbdae}.b+.b{--c:var(--g)}
.ley{display:flex;gap:20px;margin-bottom:12px;font-size:15px}.ley span::before{content:"";display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:8px;vertical-align:-2px;background:#9dbdae}.ley span+span::before{background:var(--g)}
.corregir{margin-top:28px;padding-top:24px;border-top:1px solid var(--l)}.corregir p,.notas p{color:var(--gris)}.campos{margin-top:14px}.notas{margin-top:34px}.notas p+p{margin-top:8px}
@media(max-width:800px){main{grid-template-columns:1fr;padding-top:20px}.fila{grid-template-columns:1fr;gap:6px}.res{padding:22px 20px}.datos{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.datos .campo:nth-child(n+3){grid-column:1/-1}.lat{display:contents}.lat .corregir{order:3}}
''','''<header class="cab"><p class="marca">me-mudo</p>{{MON}}</header><main><form class="lat" onsubmit="return false"><div class="datos">{{distrito}}{{perfil}}{{neto}}{{ciudad}}{{oferta}}</div>{{CORR}}</form>
<div><div class="res" aria-live="polite"><h1 data-t="frase"></h1>{{PARA}}<dl class="dos"><div><dt><span data-t="aquiQuedaRotulo"></span> en <span data-t="distrito"></span></dt><dd class="num" data-t="aquiQuedaAbs"></dd></div><div><dt><span data-t="allaQuedaRotulo"></span> en <span data-t="ciudad"></span></dt><dd class="num" data-t="allaQuedaAbs"></dd></div></dl></div>
<section class="det"><h2>En qué se va el sueldo</h2><p class="ley"><span data-t="distrito"></span><span data-t="ciudad"></span></p><div id="barras"></div></section>{{NOTAS}}</div></main>''','''
MM.iniciar((r,u)=>{const max=Math.max(...[...r.aqui.grupos,...r.alla.grupos].map(g=>g.valor))
 const b=(n,v)=>`<div class="b"><i style="width:${v/max*100}%"></i><span class="num"><span class="oculto">${n} </span>${u.dinero(u.redondo(v))}</span></div>`
 barras.innerHTML=r.aqui.grupos.map((g,i)=>`<div class="fila"><h3>${g.nombre}</h3><div>${b(r.aqui.nombre,g.valor)}${b(r.alla.nombre,r.alla.grupos[i].valor)}</div></div>`).join('')
})''')

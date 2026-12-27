pagina('b-mes','El mes','''
:root{--tinta:#14286b;--fondo:#a9dcef;--rojo:#cf1b2b;--amarillo:#f9bd12;--azul:#2a63c9;--verde:#1d8a50;--rosa:#f59ab0;--naranja:#f07a1f;--papel:#fff}
body{background:var(--fondo);color:var(--tinta);font:400 17px/1.45 "Sofia Sans",sans-serif}
.cab,main{max-width:1240px;margin:auto;padding:0 clamp(16px,3vw,40px)}
.cab{display:flex;justify-content:space-between;align-items:center;padding-top:16px;padding-bottom:16px}
.marca{font:900 34px/1 "Sofia Sans Extra Condensed";color:var(--rojo)}
.monedas{background:var(--papel)}.monedas input:checked+span{background:var(--tinta);color:#fff}
.frase{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end;background:var(--tinta);color:#fff;padding:18px 22px 22px}
.campo{flex:1 1 150px}.campo label{display:block;font-size:15px;margin-bottom:4px}
select,.importe{width:100%;height:48px;border:0;border-radius:0;background:#fff;color:var(--tinta);padding:0 10px;font-weight:700;font-size:18px}
.importe{display:flex;align-items:center;gap:6px}.importe input{border:0;background:none;width:100%;height:100%;outline:0;font-weight:700}
select:focus-visible,.importe:focus-within{outline:3px solid var(--amarillo);outline-offset:2px}
.resp{display:grid;grid-template-columns:1.15fr 1fr;gap:16px 48px;align-items:end;margin:32px 0 26px}
h1{font:900 clamp(44px,6.4vw,84px)/.92 "Sofia Sans Extra Condensed";letter-spacing:-.01em;color:var(--rojo)}
.para{font-size:20px;max-width:46ch}
.meses{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.mes{background:var(--papel);padding:0 18px 20px}
.mes header{background:var(--rojo);color:#fff;margin:0 -18px 14px;padding:12px 18px;display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.mes h2{font:900 38px/1 "Sofia Sans Extra Condensed"}.mes header p{font-weight:700}
.dias{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.dias i{font:700 clamp(24px,3vw,38px)/1 "Sofia Sans Extra Condensed";aspect-ratio:1.25;display:grid;place-items:center;font-style:normal;border:1.500px solid var(--tinta);background:var(--f,#fff)}
.dias i.libre{color:var(--rojo)}.dias i.extra{border:2px dashed var(--rojo);color:var(--rojo)}
.libres{font:900 30px/1.05 "Sofia Sans Extra Condensed";margin:16px 0 0;color:var(--rojo);text-wrap:balance}
.tabla{width:100%;border-collapse:collapse;background:var(--papel);margin-top:28px}
.tabla caption{text-align:left;font:900 32px/1 "Sofia Sans Extra Condensed";padding:0 0 12px}
.tabla th,.tabla td{padding:10px 18px;border-top:1.500px solid #14286b44;text-align:right}.tabla th:first-child{text-align:left}
.tabla tbody th{font-weight:700}.tabla .c{display:inline-block;width:18px;height:18px;margin-right:10px;vertical-align:-3px;border:1.500px solid var(--tinta);background:var(--f)}
.tabla small{display:block;font-size:15px}
.pie{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding:32px 0 56px}.pie h2{font:900 30px/1 "Sofia Sans Extra Condensed";margin-bottom:8px}.pie p+p{margin-top:8px}
.campos{display:flex;gap:16px;margin-top:14px}
@media(max-width:760px){.resp,.meses,.pie{grid-template-columns:1fr}.meses{gap:16px}.campo{flex-basis:130px}.frase .campo:nth-child(n+3){flex-basis:100%}.frase{margin:0 -16px}.tabla th,.tabla td{padding:9px 8px}.mes{padding:0 12px 14px}.mes header{margin:0 -12px 12px;padding:10px 12px}.resp{margin:24px 0 20px}}
''','''<header class="cab"><p class="marca">me-mudo</p>{{MON}}</header><main>
<form class="frase" onsubmit="return false">{{distrito}}{{perfil}}{{neto}}{{ciudad}}{{oferta}}</form>
<div class="resp" aria-live="polite"><h1 data-t="frase"></h1>{{PARA}}</div>
<div class="meses" id="meses"></div><table class="tabla" id="tabla"></table>
<div class="pie">{{CORR}}{{NOTAS}}</div></main>''','''
const C={alquiler:'--rojo',comida:'--amarillo',transporte:'--azul',salud:'--verde',casa:'--rosa',resto:'--naranja'},CLARO=['comida','casa','resto']
const dd=n=>{const x=n<9.500?Math.round(n*2)/2:Math.round(n);return x===0?'casi nada':x===.5?'medio día':String(x).replace('.5','½').replace(/^0½/,'½')+(x===1?' día':' días')}
MM.iniciar((r,u)=>{
 const mes=l=>{let acc=0;const tr=l.grupos.map(g=>{const d=g.valor/l.neto*30,o={id:g.id,de:acc,a:acc+d};acc+=d;return o})
  const total=Math.min(63,Math.max(30,Math.ceil(acc-.05)));let h=''
  for(let d=0;d<total;d++){const ps=tr.filter(t=>t.a>d+.02&&t.de<d+.98)
   let g='';if(ps.length){const st=[];ps.forEach(p=>{const x=Math.max(0,p.de-d)*100,y=Math.min(1,p.a-d)*100;st.push(`var(${C[p.id]}) ${x}% ${y}%`)})
    const fin=Math.min(1,ps.at(-1).a-d)*100;if(fin<98)st.push(`#fff ${fin}% 100%`);g=`linear-gradient(90deg,${st.join(',')})`}
   const p=ps.find(p=>p.de<=d+.5&&p.a>=d+.5),osc=p&&!CLARO.includes(p.id)&&d<30
   h+=`<i class="${d>=30?'extra':ps.length?'':'libre'}" style="${d<30&&g?`--f:${g};`:''}${osc?'color:#fff':''}">${d+1}</i>`}
  const lib=30-acc
  return `<section class="mes"><header><h2>${l.nombre}</h2><p class="num">${u.dinero(u.redondo(l.neto))}</p></header><div class="dias" aria-hidden="true">${h}</div><p class="libres">${lib>=.25?`Te quedan ${dd(lib)} de sueldo para ti`:lib>-.25?'El sueldo se va justo en los gastos':`Necesitarías ${dd(acc)} de sueldo para pagar el mes`}</p></section>`}
 meses.innerHTML=mes(r.aqui)+mes(r.alla)
 const celda=(l,v)=>`<td class="num">${dd(Math.abs(v)/l.neto*30)}<small>${u.dinero(u.redondo(v))}</small></td>`
 tabla.innerHTML=`<caption>Días de sueldo que se lleva cada gasto</caption><thead><tr><th scope="col">Gasto</th><th scope="col">${r.aqui.nombre}</th><th scope="col">${r.alla.nombre}</th></tr></thead><tbody>`+r.aqui.grupos.map((g,i)=>`<tr><th scope="row"><span class="c" style="--f:var(${C[g.id]})"></span>${g.nombre}</th>${celda(r.aqui,g.valor)}${celda(r.alla,r.alla.grupos[i].valor)}</tr>`).join('')+'</tbody>'
})''')

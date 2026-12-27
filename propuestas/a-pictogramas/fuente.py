pagina('a-pictogramas','Pictogramas','''
:root{--tinta:#1b1d1c;--fondo:#e6ebe4;--azul:#1d4a72;--rojo:#c3301c;--amarillo:#e6a417;--verde:#2c7348;--violeta:#6d4a8c;--teja:#a85a17;--cian:#17767f}
body{background:var(--fondo);color:var(--tinta);font:400 17px/1.45 Jost,sans-serif}
h1,h2,strong,.nombre{font-weight:600}
::selection{background:var(--amarillo)}
.marco{display:grid;grid-template-columns:320px 1fr;min-height:100vh}
.panel{background:var(--azul);color:#fff;padding:28px 28px 40px}
.marca{font-size:26px;font-weight:800;letter-spacing:-.02em;margin-bottom:28px}
.campo{margin-bottom:18px}.campo label{display:block;margin-bottom:4px}
select,.importe{width:100%;height:48px;border:0;border-radius:0;background:#fff;color:var(--tinta);padding:0 12px;font-weight:600;font-size:19px}
.importe{display:flex;align-items:center;gap:8px}.importe input{border:0;background:none;width:100%;height:100%;outline:0;font-weight:600}
select:focus-visible,.importe:focus-within{outline:3px solid var(--amarillo);outline-offset:2px}
.panel .corregir{border-top:1px solid #ffffff55;margin-top:28px;padding-top:24px}summary{display:none;cursor:pointer;font-weight:600;padding:10px 0;text-decoration:underline;text-underline-offset:4px}summary:focus-visible{outline:3px solid var(--amarillo)}.corregir h2{font-size:20px}.corregir p{margin:4px 0 16px}
main{padding:28px clamp(20px,4vw,64px) 56px;min-width:0}
.arriba{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px}
.monedas span{border:2px solid var(--tinta);margin-left:-2px}.monedas input:checked+span{background:var(--tinta);color:#fff}
h1{font-size:clamp(34px,4.4vw,60px);line-height:1.04;letter-spacing:-.025em;font-weight:800;max-width:18ch}
.para{font-size:20px;margin:14px 0 0;max-width:60ch}
.clave{display:flex;align-items:center;gap:8px;font-weight:600}
.clave svg{width:26px;height:26px;fill:var(--amarillo)}
.fila{display:grid;grid-template-columns:128px 1fr;gap:4px 20px;border-top:2px solid var(--tinta);padding:14px 0 16px}
.fila h2{font-size:19px;line-height:1.2}
.lado{display:grid;grid-template-columns:128px 1fr 92px;gap:14px;align-items:start;min-height:30px}
.lado+.lado{margin-top:8px}.lados{min-width:0}
.lado .num{text-align:right;font-weight:600;line-height:28px}.lado>span:first-child{line-height:28px}
.figuras{display:grid;grid-template-columns:repeat(20,minmax(0,28px));gap:4px 3px}
.figuras i{aspect-ratio:1;display:block;overflow:hidden}.figuras svg{display:block;width:100%;height:100%;fill:var(--c)}
.falta svg{fill:none;stroke:var(--c);stroke-width:2;stroke-dasharray:3 2}
.notas{border-top:2px solid var(--tinta);margin-top:0;padding-top:20px;max-width:70ch}.notas h2{font-size:20px}.notas p{margin-top:6px}
@media(max-width:1000px){.fila{grid-template-columns:1fr}}
@media(max-width:760px){summary{display:list-item}.panel .corregir{margin-top:6px;padding-top:14px}.marco{display:block}.panel{padding:18px 20px 22px}.marca{margin-bottom:14px}.campo{margin-bottom:12px}
.panel .campos-p{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.panel .ancho{grid-column:1/-1}
.lado{grid-template-columns:1fr auto;gap:2px 10px}.figuras{grid-column:1/-1;grid-row:2;grid-template-columns:repeat(10,minmax(0,30px))}}
''','''<div class="marco"><form class="panel" onsubmit="return false"><p class="marca">me-mudo</p>
<div class="campos-p">{{distrito}}{{perfil}}<div class="ancho">{{neto}}</div><div class="ancho">{{ciudad}}</div><div class="ancho">{{oferta}}</div></div><details id="otro" open><summary>Corregir el alquiler</summary>{{CORR}}</details></form>
<main><div class="arriba"><p class="clave"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#queda"/></svg><span id="unidad"></span></p>{{MON}}</div>
<div aria-live="polite"><h1 data-t="frase"></h1>{{PARA}}</div><div id="grafico" style="margin-top:28px"></div>{{NOTAS}}</main></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="alquiler" viewBox="0 0 24 24"><path d="M12 2 1 11h3v11h6v-7h4v7h6V11h3z"/></symbol>
<symbol id="comida" viewBox="0 0 24 24"><path d="M1 11h22a11 9 0 0 1-7 8v3H8v-3a11 9 0 0 1-7-8zM7 2h2v7H7zm4 0h2v7h-2zm4 0h2v7h-2z"/></symbol>
<symbol id="transporte" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M3 3h18v16h-2v3h-4v-3H9v3H5v-3H3zm2 3v6h6V6zm8 0v6h6V6zM5 14.500v2.500h3v-2.500zm11 0v2.500h3v-2.500z"/></symbol>
<symbol id="salud" viewBox="0 0 24 24"><path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6z"/></symbol>
<symbol id="casa" viewBox="0 0 24 24"><path d="M8 2a4 3 0 0 0 8 0l7 4-3 6-3-1v11H7V11l-3 1-3-6z"/></symbol>
<symbol id="resto" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M6 1h12v22H6zm2 3v13h8V4zm3 15v2h2v-2z"/></symbol>
<symbol id="queda" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm-1.500 5h3v12h-3z"/></symbol></defs></svg>''','''
const C={alquiler:'--rojo',comida:'--verde',transporte:'--azul',salud:'--cian',casa:'--violeta',resto:'--teja',queda:'--amarillo'}
otro.open=innerWidth>760
MM.iniciar((r,u)=>{
 const filas=r.aqui.grupos.map((g,i)=>({id:g.id,nombre:g.nombre,a:g.valor,b:r.alla.grupos[i].valor}))
 filas.push({id:'queda',nombre:'Lo que queda',a:r.aqui.queda,b:r.alla.queda})
 const max=Math.max(...filas.flatMap(f=>[Math.abs(f.a),Math.abs(f.b)]))
 const un=[5,10,20,50,100,200,500,1000,2000,5000,1e4,5e4].find(x=>max/x<=45)||1e5
 unidad.textContent='Cada figura vale '+u.dinero(un)+' al mes'
 const figs=(id,v)=>{const n=Math.abs(v)/un,s=`<svg viewBox="0 0 24 24"><use href="#${id}"/></svg>`;let h=''
  for(let i=0;i<Math.floor(n);i++)h+=`<i>${s}</i>`
  const p=n%1;if(p>.2)h+=`<i style="clip-path:inset(0 ${100-p*100}% 0 0)">${s}</i>`
  return `<div class="figuras${v<0?' falta':''}" style="--c:var(${v<0?'--rojo':C[id]})" aria-hidden="true">${h}</div>`}
 grafico.innerHTML=filas.map(f=>`<section class="fila"><h2>${f.nombre}</h2><div class="lados">${[[r.aqui.nombre,f.a],[r.alla.nombre,f.b]].map(([n,v])=>`<div class="lado"><span>${n}</span>${figs(f.id,v)}<span class="num">${u.dinero(u.redondo(v))}</span></div>`).join('')}</div></section>`).join('')
})''')

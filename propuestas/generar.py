"""Escribe la propuesta elegida a partir de su fuente."""
from pathlib import Path
B=Path(__file__).parent
MON='''<fieldset class="monedas"><legend class="oculto">Moneda en la que se muestran los importes</legend>
<label><input type="radio" name="m" data-campo="moneda" value="PEN"><span>S/</span></label>
<label><input type="radio" name="m" data-campo="moneda" value="USD"><span>US$</span></label>
<label><input type="radio" name="m" data-campo="moneda" value="EUR"><span>€</span></label></fieldset>'''
def campo(i,t,c,extra=''): return f'<div class="campo"><label for="{i}">{t}</label>{c}{extra}</div>'
SEL=lambda i,t:campo(i,t,f'<select id="{i}" data-campo="{i}"></select>')
NUM=lambda i,t,u='':campo(i,t,f'<div class="importe"><span aria-hidden="true">{u}</span><input id="{i}" data-campo="{i}" type="number" inputmode="decimal" min="0" step="any"></div>')
LOC='<span data-t="monedaDestino"></span>'
F=dict(distrito=SEL('distrito','Vives en'),perfil=SEL('perfil','Sois'.replace('Sois','Hogar')),neto=NUM('neto','Sueldo neto al mes, con gratificaciones','S/'),
 ciudad=SEL('ciudad','Te irías a'),oferta=NUM('oferta','Oferta neta al mes (opcional)',LOC),
 rentaAqui=NUM('rentaAqui','Tu alquiler en Lima','S/'),rentaAlla=NUM('rentaAlla','Alquiler en <span data-t="ciudad"></span>',LOC))
PARA='''<p class="para"><span data-si="oferta">Para vivir igual que en <span data-t="distrito"></span> </span><span data-si="sin">Para vivir igual que en <span data-t="distrito"></span> </span>necesitarías <strong class="num" data-t="igual"></strong> netos al mes, <span data-t="rango"></span>.</p>'''.replace('<span data-si="oferta">Para vivir igual que en <span data-t="distrito"></span> </span><span data-si="sin">Para vivir igual que en <span data-t="distrito"></span> </span>','Para vivir igual que en <span data-t="distrito"></span> ')
CORR=f'''<section class="corregir"><h2>¿Pagas otro alquiler?</h2><p>Es lo que más cambia el resultado. Escribe el tuyo si lo sabes; si no, usamos una estimación.</p><div class="campos">{F['rentaAqui']}{F['rentaAlla']}</div></section>'''
NOTAS='''<section class="notas"><h2>De dónde salen los números</h2>
<p>En Lima, el alquiler se deduce de los precios de venta que publica el BCRP. En <span data-t="ciudad"></span>: <span data-t="mide"></span> (<span data-t="fecha"></span>). Los demás gastos parten del promedio de Lima (INEI) y de los precios por país del Banco Mundial.</p>
<p>No incluye agua, luz ni gas. <span class="num" data-t="cambio"></span></p></section>'''
V=dict(MON=MON,PARA=PARA,CORR=CORR,NOTAS=NOTAS,LOC=LOC,**F)
def pagina(carpeta,titulo,css,html,js):
    for k,v in V.items(): html=html.replace('{{'+k+'}}',v)
    assert '{{' not in html,html[html.index('{{'):][:40]
    (B/carpeta/'index.html').write_text(f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{titulo}: ¿me conviene mudarme?</title>
<link rel="stylesheet" href="../comun/letras.css"><link rel="stylesheet" href="../comun/base.css"><style>{css}</style></head>
<body>{html}<script src="../comun/nucleo.js"></script><script>{js}</script></body></html>
''',encoding='utf8',newline='\n')
for f in sorted(B.glob('?-*/fuente.py')): exec(compile(f.read_text(encoding='utf8'),str(f),'exec'))

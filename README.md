# VivirViajando

**¿Me conviene mudarme?** Parte de tu sueldo en Perú y estima cuánto tendrías que ganar en otro país para vivir igual, o cuánto te queda si cobras en dólares o euros sin moverte.

**[Pruébalo en vivirviajando.vercel.app](https://vivirviajando.vercel.app)**

![Comparación entre Perú y España](docs/captura.png)

- De Perú a 28 países, sin elegir ciudades. Los alquileres los pones tú; los demás gastos se estiman con promedios nacionales y puedes escribir los tuyos o marcarlos como fijos.
- Muestra rangos, no solo una cifra, y explica [de dónde sale cada número](src/app/metodologia/page.tsx).
- Las cuentas se hacen en el navegador: el sueldo no se envía ni se guarda. El enlace para compartir no lleva importes salvo que la persona los incluya; la imagen, que se guarda en su equipo, muestra todo el resultado.
- Sin base de datos, cuentas, cookies ni analítica.

## Cómo funciona

Una tarea mensual de GitHub lee las fuentes públicas, descarta los saltos sospechosos y guarda los datos en `datos/`. El tipo de cambio se consulta una vez al día en el servidor, con el último guardado como respaldo. Las páginas son estáticas.

Hecho con Next.js, React, TypeScript y Tailwind CSS; zod valida los datos, y Vitest y Playwright los cálculos y la página.

## Desarrollo

Requiere Node 22 (22.18 o posterior) y pnpm 11.

```powershell
pnpm install
pnpm dev                # página en http://localhost:3000
pnpm test
pnpm build
pnpm exec playwright install chromium   # solo la primera vez
pnpm test:e2e           # en navegador, después de la build
pnpm datos:actualizar   # lee las fuentes y guarda lo válido en datos/
pnpm datos:verificar    # comprueba que los datos sean coherentes
```

Alcance y supuestos en [docs/PLANIFICACION.md](docs/PLANIFICACION.md); fuentes y condiciones de uso en [docs/LICENCIAS.md](docs/LICENCIAS.md).

Son estimaciones: no es asesoría financiera ni migratoria.

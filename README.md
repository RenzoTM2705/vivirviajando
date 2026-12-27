# me-mudo (nombre provisional)

Comparador «¿me conviene mudarme?»: parte de un sueldo en Perú y estima cuánto rinde en otra ciudad o país. En desarrollo; la página funciona en local y no está publicada.

```powershell
pnpm install
pnpm dev                # página en http://localhost:3000
pnpm build
pnpm test:e2e           # en navegador, después de la build
pnpm datos:actualizar   # lee las fuentes y guarda lo válido en datos/
pnpm datos:verificar    # comprueba que los datos sean coherentes
pnpm test
pnpm typecheck
```

Requiere Node 22.18 o superior y pnpm 11. Alcance en [docs/PLANIFICACION.md](docs/PLANIFICACION.md); fuentes y atribuciones en [docs/LICENCIAS.md](docs/LICENCIAS.md).

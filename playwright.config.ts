import { defineConfig, devices } from '@playwright/test'

const PUERTO = 5191
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: { baseURL: `http://localhost:${PUERTO}`, locale: 'es-PE', timezoneId: 'America/Lima' },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'android', use: { ...devices['Pixel 7'] } },
    // Firefox y Safari (WebKit) requieren descargar sus navegadores: `pnpm exec playwright install firefox webkit`.
  ],
  // Siempre contra la build actual: ejecuta antes `pnpm build`.
  webServer: { command: `pnpm start --port ${PUERTO}`, url: `http://localhost:${PUERTO}`, reuseExistingServer: false },
})

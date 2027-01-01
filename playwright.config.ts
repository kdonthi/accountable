import { defineConfig } from '@playwright/test'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:5179', channel: 'chrome', viewport: { width: 1440, height: 900 } },
  webServer: [
    {
      command: 'uv run uvicorn backend.main:app --host 127.0.0.1 --port 8019',
      url: 'http://127.0.0.1:8019/api/houses',
      env: { HOUSEFORM_DB: join(mkdtempSync(join(tmpdir(), 'houseform-')), 'test.db') },
    },
    {
      command: 'npm run dev -w frontend -- --port 5179',
      url: 'http://127.0.0.1:5179',
      env: { API_PORT: '8019' },
    },
  ],
})

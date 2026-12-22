import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";

export const API = "http://127.0.0.1:8001/api";

// Browsers log refused requests (409, 422) as console errors. Those are answers the app
// expects and shows to the user, so they're allowed; anything else fails the test (QA-2).
const EXPECTED = /Failed to load resource: the server responded with a status of (409|422)/;

interface Fixtures {
  api: Api;
  allowConsoleErrors: RegExp[];
}

export class Api {
  constructor(private request: APIRequestContext) {}
  async get<T = any>(path: string): Promise<T> {
    const r = await this.request.get(`${API}${path}`);
    expect(r.ok(), `GET ${path}`).toBeTruthy();
    return r.json();
  }
  async post<T = any>(path: string, body: unknown): Promise<T> {
    const r = await this.request.post(`${API}${path}`, { data: body });
    expect(r.ok(), `POST ${path}: ${await r.text()}`).toBeTruthy();
    return r.json();
  }
  async deal(name: string) {
    const page = await this.get(`/deals?q=${encodeURIComponent(name)}`);
    return page.items.find((d: any) => d.name === name);
  }
  async contact(name: string) {
    const page = await this.get(`/contacts?q=${encodeURIComponent(name)}`);
    return page.items.find((c: any) => c.name === name);
  }
}

export const test = base.extend<Fixtures>({
  allowConsoleErrors: [[], { option: true }],
  api: async ({ request }, use) => use(new Api(request)),
  page: async ({ page, request, allowConsoleErrors }, use) => {
    const reset = await request.post(`${API}/test/reset`);
    expect(reset.status()).toBe(204);
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const text = m.text();
      if (EXPECTED.test(text) || allowConsoleErrors.some((r) => r.test(text))) return;
      problems.push(`console: ${text}`);
    });
    page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
    page.on("response", (r) => {
      if (r.status() >= 500 && !allowConsoleErrors.length) problems.push(`server error: ${r.status()} ${r.url()}`);
    });
    await use(page);
    expect(problems, "The browser reported errors").toEqual([]);
  },
});

export { expect };

/** Go to a section with the top bar's tabs. */
export async function goTo(page: Page, section: string) {
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: section, exact: true }).click();
}

/** Drag with the mouse in small steps, the way a person does, so dnd-kit sees a real drag. */
export async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, from.y + 10, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 18 });
  await page.waitForTimeout(150);
  await page.mouse.move(to.x, to.y + 2, { steps: 2 });
  await page.mouse.up();
}

export async function centre(page: Page, locator: ReturnType<Page["locator"]>) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element isn't on screen");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

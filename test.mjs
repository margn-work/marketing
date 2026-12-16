import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { POST } from "./src/pages/api/leads.ts";
const dir = fs.mkdtempSync("/tmp/margn-review-");
console.log(dir);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(3000);
  const errors = [];
  p.on("pageerror", (err) => {
    errors.push(err);
    console.error(err);
  });
  let delivery = false;
  await p.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.pathname.startsWith("/_vercel/insights/"))
      return route.fulfill({ contentType: "application/javascript", body: "" });
    if (url.pathname === "/api/leads")
      return route.fulfill({
        status: delivery ? 200 : 503,
        json: { ok: delivery },
      });
    const file = path.join(
      ".vercel/output/static",
      url.pathname,
      url.pathname.endsWith("/") ? "index.html" : "",
    );
    if (!fs.existsSync(file)) throw Error(file);
    return route.fulfill({ path: file });
  });
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await p.goto("http://new.test/");
    await p.waitForSelector("h1");
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
    });
    await p.waitForTimeout(200);
    await p.screenshot({
      fullPage: true,
      path: dir + "/new" + width + ".png",
    });
    await p.getByText("Next step").click();
    await p.getByText("Equipment details needed").waitFor();
    await p.locator(".lead .pill").click();
    for (const [name, value] of Object.entries({
      name: "Test",
      email: "test@example.org",
      company: "Test",
      area: "Test",
      trade: "Test",
    }))
      await p.locator("[name=" + name + "]").fill(value);
    await p.locator("dialog button[type=submit], dialog form button").click();
    await p.locator("[role=alert]").waitFor();
    delivery = true;
    await p.locator("dialog button[type=submit], dialog form button").click();
    await p.getByText("Thanks for reaching out.").waitFor();
    await p.locator("dialog button[aria-label=Close]").click();
    await p.locator(".footerCta").click();
    await p.locator("dialog[open]").waitFor();
    await p.keyboard.press("Escape");
    delivery = false;
  }
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
const url = new URL("https://margn.work/api/leads");
const post = (data) =>
  POST({
    url,
    request: new Request(url, {
      method: "POST",
      headers: { origin: url.origin, "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  });
const data = {
  name: "Test",
  email: "test@example.org",
  company: "Test",
  area: "Test",
  trade: "Test",
};
assert.equal((await post({})).status, 400);
assert.equal((await post({ ...data, fax: "bot" })).status, 400);
Object.assign(process.env, {
  LEAD_FROM: "test",
  LEAD_TO: "test",
  RESEND_API_KEY: "test",
});
global.fetch = async () => Response.json({ id: "test" });
assert.equal((await post(data)).status, 200);
global.fetch = async () => new Response(null, { status: 401 });
assert.equal((await post(data)).status, 502);

import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { POST } from "./src/pages/api/leads.ts";
const dir = fs.mkdtempSync("/tmp/margn-review-");
console.log(dir);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(3000);
  p.on("pageerror", console.error);
  let delivery = false;
  await p.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.pathname.startsWith("/_vercel/insights/")) return route.fulfill({contentType:"application/javascript",body:""});
    if (url.pathname === "/api/leads")
      return route.fulfill({
        status: delivery ? 200 : 503,
        json: { ok: delivery },
      });
    const root =
      url.hostname === "old.test"
        ? "../margn-brand/dist"
        : ".vercel/output/static";
    const file = path.join(
      root,
      url.pathname,
      url.pathname.endsWith("/") ? "index.html" : "",
    );
    if (!fs.existsSync(file)) throw Error(file);
    return route.fulfill({ path: file });
  });
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    let previous;
    for (const [label, url] of [
      ["old", "http://old.test/website/"],
      ["new", "http://new.test/"],
    ].slice(fs.existsSync("../margn-brand/dist/website/index.html") ? 0 : 1)) {
      await p.goto(url);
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
      const shot = await p.screenshot({
        fullPage: true,
        path: dir + "/" + label + width + ".png",
      });
      const pixels = await sharp(shot).removeAlpha().raw().toBuffer();
      if (previous) {
        console.log(
          width,
          "changed channels %",
          (100 *
            pixels.reduce(
              (a, v, i) => a + (Math.abs(v - previous[i]) > 5),
              0,
            )) /
            pixels.length,
        );
        assert.equal(previous.length, pixels.length);
      }
      previous = pixels;
    }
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
    await p.getByText("Request a follow-up").click();
    await p.locator("[role=alert]").waitFor();
    delivery = true;
    await p.getByText("Request a follow-up").click();
    await p.getByText("Thanks for reaching out.").waitFor();
    delivery = false;
  }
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

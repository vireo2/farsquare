import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
const places = JSON.parse(await readFile("places.json"));
assert.equal(new Set(places.map((p) => p.id)).size, places.length);
for (const p of places) {
  assert.match(p.id, /^[a-z0-9-]+$/);
  assert.equal(new URL(p.source).protocol, "https:");
  assert.ok(p.lat > 51 && p.lat < 51.3 && p.lng > 71 && p.lng < 72);
}
const server = createServer(async (req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  if (!["index.html", "app.js", "style.css", "leaflet.css"].includes(file))
    return res.writeHead(404).end();
  res.setHeader(
    "content-type",
    file.endsWith("css")
      ? "text/css"
      : file.endsWith("js")
        ? "application/javascript"
        : "text/html",
  );
  res.end(await readFile("docs/" + file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [375, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    page.setDefaultTimeout(4000);
    const errors = [],
      external = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("https://**/*", (r) => {
      external.push(r.request().url());
      return r.abort();
    });
    await page.goto(
      process.env.DEMO_URL || "http://127.0.0.1:" + server.address().port,
    );
    assert.deepEqual(errors, []);
    assert.equal(await page.locator(".card").count(), places.length);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator("#query").fill("Astana Hub");
    assert.equal(await page.locator(".card").count(), 1);
    await page.locator(".card").click();
    await page.getByText("Save in this tab").click();
    await page.getByText("Add tip or meetup").click();
    await page.selectOption("#kind", "Tip");
    await page.fill("#details", "<img src=x onerror=alert(1)>");
    await page.click("#editor button");
    assert.equal(await page.locator("#events img").count(), 0);
    await page.getByText("Remove", { exact: true }).click();
    await page.getByText("Join sample").first().click();
    assert.equal(await page.getByText("Leave sample").count(), 1);
    assert.equal(external.length, 0);
    await page.reload();
    await page.click("#favorites");
    assert.equal(await page.locator(".card").count(), 0);
    await page.click("#loadmap");
    await page.waitForFunction(() =>
      document.querySelector("#notice").textContent.includes("unavailable"),
    );
    assert.ok(
      external.every((url) =>
        url.startsWith("https://tile.openstreetmap.org/"),
      ),
    );
    assert.deepEqual(errors, []);
    console.log("Passed at", width);
  }
} finally {
  await browser.close();
  server.close();
}

import { build } from "esbuild";
import { mkdir, copyFile, cp, readFile, writeFile } from "node:fs/promises";
await mkdir("docs", { recursive: true });
for (const name of ["index.html", "style.css"])
  await copyFile(name, "docs/" + name);
await copyFile("node_modules/leaflet/dist/leaflet.css", "docs/leaflet.css");
await cp("node_modules/leaflet/dist/images", "docs/images", {
  recursive: true,
});
const notices = await Promise.all(
  ["leaflet", "lucide"].map((name) =>
    readFile("node_modules/" + name + "/LICENSE", "utf8"),
  ),
);
await writeFile("docs/NOTICE.txt", notices.join("\n\n"));
await writeFile("docs/.nojekyll", "");
await build({
  entryPoints: ["main.js"],
  bundle: true,
  outfile: "docs/app.js",
  minify: true,
});

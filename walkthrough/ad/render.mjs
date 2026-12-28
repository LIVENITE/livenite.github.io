// Makes the LIVENITE ad video from film.html: steps through it one frame at a time (30 a second), takes a picture
// of each, and has ffmpeg join them into an MP4 (H.264, 1920x1080), plus a poster picture from the end card.
// Run from the repository folder (needs ffmpeg):
//   node walkthrough/ad/render.mjs                    -> walkthrough/ad/livenite-ad-youtube.mp4 and poster.jpg
//   node walkthrough/ad/render.mjs --stills 3,10,22   -> still pictures at those seconds, in tests/.out/ad-stills/
import { launch, OUT } from "../../tests/lib.mjs";
import { spawn } from "child_process";
import { mkdirSync, writeFileSync } from "fs";
import { pathToFileURL, fileURLToPath } from "url";
import { join } from "path";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const FPS = 30, arg = process.argv.indexOf("--stills"), stills = arg > 0 ? process.argv[arg + 1].split(",").map(Number) : null;
const b = await launch([], { motion: true });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto(pathToFileURL(join(HERE, "film.html")).href + "?render");
await p.evaluate(() => window.__ready);
const total = await p.evaluate(() => window.TOTAL);
const frame = async (t) => { await p.evaluate((t) => window.__frame(t), t); return p.screenshot({ type: "png", caret: "hide" }); };

if (stills) {
  const dir = join(OUT, "ad-stills"); mkdirSync(dir, { recursive: true });
  for (const s of stills) { const f = join(dir, `t${String(s).replace(".", "_")}.png`); writeFileSync(f, await frame(s)); console.log(f); }
} else {
  const mp4 = join(HERE, "livenite-ad-youtube.mp4");
  const ff = spawn("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS), "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((res, rej) => ff.on("close", (c) => c === 0 ? res() : rej(new Error("ffmpeg exited " + c))));
  const n = Math.round(total * FPS);
  for (let i = 0; i < n; i++) {
    const png = await frame(i / FPS);
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 150 === 0) console.log(`frame ${i} / ${n}`);
  }
  ff.stdin.end(); await done;
  await p.evaluate((t) => window.__frame(t), 40);
  writeFileSync(join(HERE, "poster.jpg"), await p.screenshot({ type: "jpeg", quality: 88 }));
  console.log("wrote", mp4);
}
if (errs.length) console.log("page errors:", errs);
await b.close();

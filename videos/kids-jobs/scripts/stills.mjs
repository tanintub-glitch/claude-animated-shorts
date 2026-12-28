// node scripts/stills.mjs out/prefix_ 30,90 [scale=0.5]   (frames; or scene:sec like fire:1.2)
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill, openBrowser } from "@remotion/renderer"; import fs from "fs";
const [, , pre, list, sc = "0.5"] = process.argv, T = JSON.parse(fs.readFileSync("src/timing.json")), px = +sc;
const frames = list.split(",").map((s) => { if (!s.includes(":")) return [s, +s]; const [id, t] = s.split(":"); return [`${id}_${t}`, Math.round((T.scenes.find((x) => x.id === id).t0 + +t) * 30)]; });
const browserExecutable = process.env.CHROME ?? fs.globSync("/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")[0], chromiumOptions = { gl: "swangle" }, serveUrl = await bundle({ entryPoint: "src/index.tsx" }), inputProps = { px };
const o = { serveUrl, inputProps, browserExecutable, chromiumOptions, chromeMode: "headless-shell" }, composition = await selectComposition({ ...o, id: "KidsJobs" });
const run = async (part) => { const br = await openBrowser("chrome", { browserExecutable, chromiumOptions, chromeMode: "headless-shell" }); for (const [n, f] of part) { const s = Date.now(); await renderStill({ ...o, puppeteerInstance: br, composition, frame: f, scale: px, output: `${pre}${n}.png`, onBrowserLog: (l) => l.type === "error" && console.log(l.text) }); console.log(n, f, Date.now() - s); } await br.close({ silent: true }); };
const n = Math.min(3, frames.length); await Promise.all([...Array(n)].map((_, i) => run(frames.filter((_, j) => j % n === i)))); process.exit(0);

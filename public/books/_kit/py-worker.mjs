// Runs the reader's Python in its own thread, so the page never freezes and Stop always works.
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";
const ready = (async () => {
  return loadPyodide();
})();
ready.then(() => postMessage({ ready: true }), () => postMessage({ broken: true }));
const have = new Set();
onmessage = async ({ data: { id, code, check, files = [] } }) => {
  try {
    const py = await ready;
    for (const f of files) if (!have.has(f)) { const r = await fetch(f); if (!r.ok) throw new Error(`${f.split("/").pop()} didn't load. Check your connection and run it again.`); py.FS.writeFile(f.split("/").pop(), new Uint8Array(await r.arrayBuffer())); have.add(f); }
    py.setStdout({ batched: (s) => postMessage({ id, out: s + "\n" }) });
    py.setStderr({ batched: () => {} });
    await py.loadPackagesFromImports(code + "\n" + (check || ""), { messageCallback() {}, errorCallback() {} });
    const globals = py.toPy({ __name__: "__main__" }); // a fresh start for every run
    await py.runPythonAsync(code, { globals });
    let verdict = null;
    if (check) {
      try { await py.runPythonAsync(check, { globals }); verdict = { ok: true, say: String(globals.get("well_done") ?? "That's right.") }; }
      catch (e) { const m = String(e.message).match(/AssertionError: ([\s\S]*)$/); verdict = { ok: false, say: m ? m[1].trim() : "Not yet. " + last(e) }; }
    }
    postMessage({ id, done: true, verdict });
  } catch (e) { postMessage({ id, done: true, error: last(e) }); }
};
// Only the part of Python's message a beginner can use: which line, and what went wrong.
function last(e) {
  const t = String(e.message || e).trim().split("\n"), line = [...t].reverse().find((l) => /File "<exec>", line \d+/.test(l));
  return (line ? "Line " + line.match(/line (\d+)/)[1] + ": " : "") + t[t.length - 1];
}

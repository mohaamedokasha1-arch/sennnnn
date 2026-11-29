/**
 * غلاف حول node:fs يقرأ من حزمة المحتوى المولّدة وقت البناء (lib/content-bundle.mjs)
 * بدل نظام الملفات — لأن بيئة Cloudflare Workers لا تحتوي على نظام ملفات.
 * يُستخدم داخل lib/content.mjs فقط.
 */
import realFs from "node:fs";
import path from "node:path";
import BUNDLE from "./content-bundle.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const KEYS = Object.keys(BUNDLE.files || {});
const POSTERS = BUNDLE.posters || [];

const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const relPublic = (p) => path.relative(path.join(ROOT, "public"), p).split(path.sep).join("/");

const fs = {
  readFileSync(p, enc) {
    const r = rel(p);
    if (BUNDLE.files && BUNDLE.files[r] !== undefined) return BUNDLE.files[r];
    return realFs.readFileSync(p, enc);
  },
  existsSync(p) {
    const r = rel(p);
    if (BUNDLE.files && BUNDLE.files[r] !== undefined) return true;
    if (KEYS.some((k) => k.indexOf(r + "/") === 0)) return true;    if (POSTERS.indexOf(relPublic(p)) !== -1) return true;
    try {
      return realFs.existsSync(p);
    } catch (e) {
      return false;
    }
  },
  readdirSync(p, opts) {
    try {
      return realFs.readdirSync(p, opts);
    } catch (e) {
      const r = rel(p);
      const names = new Set();
      for (const k of KEYS) {
        if (k.indexOf(r + "/") === 0) {
          const rest = k.slice(r.length + 1);
          names.add(rest.indexOf("/") === -1 ? rest : rest.split("/")[0]);
        }
      }
      if (names.size === 0) throw e;
      const out = Array.from(names).sort();
      if (opts && opts.withFileTypes) {
        return out.map((name) => ({
          name,
          isDirectory: () => KEYS.some((k) => k.indexOf(r + "/" + name + "/") === 0),
          isFile: () => KEYS.indexOf(r + "/" + name) !== -1,
        }));
      }
      return out;
    }
  },
};

export default fs;

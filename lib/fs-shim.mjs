/**
 * غلاف حول node:fs يقرأ من حزمة المحتوى المولّدة وقت البناء (lib/content-bundle.mjs)
 * بدل نظام الملفات — لأن بيئة Cloudflare Workers لا تحتوي على نظام ملفات.
 * يُستخدم داخل lib/content.mjs فقط.
 */
import realFs from "node:fs";
import BUNDLE from "./content-bundle.mjs";

const KEYS = Object.keys(BUNDLE.files || {});
const POSTERS = BUNDLE.posters || [];

// مفاتيح الحزمة نسبية لجذر المشروع: content/... و public/...
// نستخرجها من المسار المطلق بدون الاعتماد على قيمة ROOT (تختلف بين البناء والتشغيل).
function norm(p) {
  const s = String(p).split("\\").join("/");
  for (const root of ["content", "public"]) {
    if (s === root || s.endsWith("/" + root)) return root;
    const i = s.lastIndexOf("/" + root + "/");
    if (i !== -1) return s.slice(i + 1);
    if (s.indexOf(root + "/") === 0) return s;
  }
  return s.replace(/^\.?\//, "");
}

function normPublic(p) {
  const s = String(p).split("\\").join("/");
  const i = s.lastIndexOf("/public/");
  if (i !== -1) return s.slice(i + "/public/".length);
  if (s.indexOf("public/") === 0) return s.slice("public/".length);
  return s.replace(/^\.?\//, "");
}

const fs = {
  readFileSync(p, enc) {
    const key = norm(p);
    if (BUNDLE.files && BUNDLE.files[key] !== undefined) return BUNDLE.files[key];
    return realFs.readFileSync(p, enc);
  },
  existsSync(p) {
    const key = norm(p);
    if (BUNDLE.files && BUNDLE.files[key] !== undefined) return true;
    if (KEYS.some((k) => k.indexOf(key + "/") === 0)) return true;
    if (POSTERS.indexOf(normPublic(p)) !== -1) return true;
    try {
      return realFs.existsSync(p);
    } catch (e) {
      return false;
    }
  },
  readdirSync(p, opts) {
    const key = norm(p);
    const names = new Set();
    for (const k of KEYS) {
      if (k.indexOf(key + "/") === 0) {
        const rest = k.slice(key.length + 1);
        names.add(rest.indexOf("/") === -1 ? rest : rest.split("/")[0]);
      }
    }
    let real = null;
    try {
      real = realFs.readdirSync(p, opts);
    } catch (e) {
      real = null;
    }
    if (!names.size) {
      if (real === null) throw new Error("readdirSync: " + p);
      return real;
    }
    const out = Array.from(names).sort();
    if (opts && opts.withFileTypes) {
      return out.map((name) => ({
        name,
        isDirectory: () => KEYS.some((k) => k.indexOf(key + "/" + name + "/") === 0),
        isFile: () => KEYS.indexOf(key + "/" + name) !== -1,
      }));
    }
    return out;
  },
};

export default fs;

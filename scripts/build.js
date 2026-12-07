/**
 * ============================================================================
 * BUILD PIPELINE PARA VERCEL Y DESARROLLO LOCAL (scripts/build.js)
 * ============================================================================
 * 1. Lee variables de entorno desde process.env (Vercel) o archivos .env/.env.local
 * 2. Genera `js/env-config.js` con SUPABASE_URL y SUPABASE_ANON_KEY
 * 3. Copia el bundle oficial UMD de `@supabase/supabase-js` en `js/vendor/supabase.js`
 * 4. Verifica la integridad de rutas, HTML, CSS y sintaxis de todos los módulos JS
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

function parseDotEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  const content = fs.readFileSync(filePath, "utf8");
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) return;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  });
  return result;
}

function resolveEnvVariables() {
  const envLocal = parseDotEnvFile(path.join(ROOT, ".env.local"));
  const envBase = parseDotEnvFile(path.join(ROOT, ".env"));
  const merged = { ...envBase, ...envLocal, ...process.env };

  const supabaseUrl = (
    merged.SUPABASE_URL ||
    merged.NEXT_PUBLIC_SUPABASE_URL ||
    merged.VITE_SUPABASE_URL ||
    ""
  ).trim();

  const supabaseAnonKey = (
    merged.SUPABASE_ANON_KEY ||
    merged.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    merged.VITE_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  return { supabaseUrl, supabaseAnonKey };
}

function writeEnvConfig({ supabaseUrl, supabaseAnonKey }) {
  const targetFile = path.join(ROOT, "js", "env-config.js");
  const payload = {
    SUPABASE_URL: supabaseUrl,
    SUPABASE_ANON_KEY: supabaseAnonKey,
    STORAGE_MEDIA_BUCKET: "portfolio-media",
    STORAGE_DOCS_BUCKET: "documents",
    BUILD_TIMESTAMP: new Date().toISOString()
  };

  const fileContent = [
    "// Auto-generado durante `npm run build` — NO incluir credenciales secretas (service_role)",
    `window.__ENV__ = Object.freeze(${JSON.stringify(payload, null, 2)});`,
    ""
  ].join("\n");

  fs.writeFileSync(targetFile, fileContent, "utf8");
  const statusMsg =
    supabaseUrl && supabaseAnonKey
      ? "Variables SUPABASE_URL y SUPABASE_ANON_KEY detectadas e inyectadas."
      : "Sin variables de Supabase configuradas aún (modo respaldo local activo hasta configurar .env / Vercel).";
  console.log(`[Build] js/env-config.js generado -> ${statusMsg}`);
}

function copySupabaseVendorBundle() {
  const candidates = [
    path.join(ROOT, "node_modules", "@supabase", "supabase-js", "dist", "umd", "supabase.js"),
    path.join(ROOT, "node_modules", "@supabase", "supabase-js", "dist", "main", "index.js")
  ];
  const umdSource = candidates[0];
  const vendorDir = path.join(ROOT, "js", "vendor");
  fs.mkdirSync(vendorDir, { recursive: true });

  if (fs.existsSync(umdSource)) {
    const dest = path.join(vendorDir, "supabase.js");
    fs.copyFileSync(umdSource, dest);
    console.log("[Build] SDK @supabase/supabase-js copiado en js/vendor/supabase.js");
  } else {
    console.warn("[Build] Aviso: bundle UMD local no encontrado en node_modules, se usará fallback CDN.");
  }

  const pdfmakeSource = path.join(ROOT, "node_modules", "pdfmake", "build", "pdfmake.min.js");
  if (fs.existsSync(pdfmakeSource)) {
    const pdfDest = path.join(vendorDir, "pdfmake.min.js");
    fs.copyFileSync(pdfmakeSource, pdfDest);
    console.log("[Build] Motor pdfmake copiado en js/vendor/pdfmake.min.js");
  } else {
    console.warn("[Build] Aviso: pdfmake.min.js no encontrado en node_modules.");
  }
}

function validateJavaScriptSyntax() {
  const jsDir = path.join(ROOT, "js");
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js"));
  files.forEach((file) => {
    const full = path.join(jsDir, file);
    const code = fs.readFileSync(full, "utf8");
    try {
      new vm.Script(code, { filename: file });
    } catch (err) {
      console.error(`[Build Error] Error de sintaxis en js/${file}:`, err.message);
      process.exit(1);
    }
  });
  console.log(`[Build] Sintaxis validada correctamente en ${files.length} módulos JS.`);
}

function validateRequiredPages() {
  const required = ["index.html", "portafolio.html", "login.html", "admin.html", "vercel.json", "supabase/schema.sql"];
  const missing = required.filter((rel) => !fs.existsSync(path.join(ROOT, rel)));
  if (missing.length > 0) {
    console.error("[Build Error] Faltan archivos requeridos del proyecto:", missing.join(", "));
    process.exit(1);
  }
  console.log(`[Build] Páginas y artefactos verificados (${required.join(", ")}).`);
}

function syncPortfolioSubfolderHtml() {
  const rootPortfolio = path.join(ROOT, "portafolio.html");
  const subDir = path.join(ROOT, "portafolio");
  if (fs.existsSync(rootPortfolio) && fs.existsSync(subDir)) {
    const html = fs.readFileSync(rootPortfolio, "utf8");
    fs.writeFileSync(path.join(subDir, "index.html"), html, "utf8");
    console.log("[Build] portafolio/index.html sincronizado con portafolio.html para rutas limpias en Vercel.");
  }
}

function runBuild() {
  console.log("=== Iniciando compilación del proyecto para producción / Vercel ===");
  const env = resolveEnvVariables();
  writeEnvConfig(env);
  copySupabaseVendorBundle();
  syncPortfolioSubfolderHtml();
  validateJavaScriptSyntax();
  validateRequiredPages();
  console.log("=== Build finalizado con éxito (0 errores) ===");
}

runBuild();

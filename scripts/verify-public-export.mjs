import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const routes = ["", "jayeone-os", "research", "ai-engineering", "about", "legal/privacy", "legal/terms"];
const components = ["contour-motif", "site-footer", "site-header", "three-parts-diagram", "workflow-diagram"];
const sourcePaths = [
  ...routes.map((route) => route ? `app/${route}/page.tsx` : "app/page.tsx"),
  ...components.map((component) => `components/${component}.tsx`),
  "app/globals.css",
  "app/icon.svg",
  "app/layout.tsx",
];
const importedModules = new Set([
  "next", "next/link", "lucide-react", "./globals.css",
  ...components.map((component) => `@/components/${component}`),
]);
const robots = "User-agent: *\nDisallow: /\n";
const credential = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_[\w]{20,}|github_pat_[\w]{20,}|sk-(?:proj-)?[\w-]{20,}|sb_secret_[\w-]{15,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[\w-]{35}|eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+)\b|https?:\/\/[^\s/@]+:[^\s/@]+@/i;
const service = /@supabase\/|SUPABASE_(?:URL|ANON_KEY|SERVICE_ROLE_KEY)|service_role|NEXT_PUBLIC_(?:GATEWAY|API)|NEXT_SERVER_ACTIONS_ENCRYPTION_KEY|https?:\/\/(?:[\w.-]+\.)?(?:supabase\.(?:co|com)|triaiiag\.com|openai\.com|anthropic\.com|googleapis\.com)\b/i;
const legacyRoute = /(?:["'\x60=]|\\")\/(?:login|dashboard|auth|api)(?=[/?#"'\x60\\])/i;
// The reviewed icon is a complete SVG document using only svg, rect and path.
const reviewedIconDigest = "a0b442d6af269b8b4340d0840daeb63f2a37960b9456c68faf6fb882bd5e719c";
const assetPath = /^\/(?:icon\.svg|_next\/static\/(?:[\w-]+\/)*[\w-]+\.[a-z0-9]+)$/;
const assetAttributes = new Set(["src", "srcset", "imagesrcset", "poster", "background", "href", "xlink:href"]);
const presentationStyles = new Set(["clip-path", "cursor", "fill", "filter", "marker", "marker-end",
  "marker-mid", "marker-start", "mask", "stroke"]);
const cssAtRules = new Set(["container", "keyframes", "layer", "media", "property", "starting-style", "supports"]);
// The approved site uses system fonts and the pinned Tailwind output. Unknown
// functions are rejected, including string-based image sources such as image-set().
const cssValueFunctions = new Set([
  "blur", "calc", "clamp", "color", "color-mix", "conic-gradient", "contrast", "cubic-bezier", "drop-shadow",
  "env", "grayscale", "hsl", "hsla", "hue-rotate", "invert", "lab", "lch", "light-dark",
  "linear-gradient", "matrix", "matrix3d", "max", "min", "minmax", "mod", "oklab", "oklch", "opacity",
  "perspective", "radial-gradient", "rem", "repeat", "repeating-conic-gradient",
  "repeating-linear-gradient", "repeating-radial-gradient", "rgb", "rgba", "rotate", "rotate3d",
  "rotatex", "rotatey", "rotatez", "round", "saturate", "scale", "scale3d", "scalex", "scaley",
  "scalez", "sepia", "skew", "skewx", "skewy", "translate", "translate3d", "translatex",
  "translatey", "translatez", "var",
  "has", "is", "lang", "not", "nth-child", "nth-last-child", "nth-last-of-type", "nth-of-type",
  "selector", "where",
]);
const htmlStyleEntities = { amp: "&", apos: "'", gt: ">", lt: "<", quot: '"' };
const preloadTypes = { script: "js", style: "css", image: "svg" };
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

function fileInfo(path) {
  const info = lstatSync(path, { throwIfNoEntry: false });
  requireCondition(info, `missing ${path}`);
  requireCondition(!info.isSymbolicLink(), `symlink ${path}`);
  return info;
}

function filesIn(directory, permittedEmpty = "", relative = "", entries = []) {
  const location = join(directory, relative);
  requireCondition(fileInfo(location).isDirectory(), `expected directory ${location}`);
  for (const name of readdirSync(location).sort()) {
    const path = relative ? `${relative}/${name}` : name;
    const info = fileInfo(join(directory, path));
    if (info.isDirectory()) {
      const before = entries.length;
      filesIn(directory, permittedEmpty, path, entries);
      requireCondition(entries.length > before || path === permittedEmpty, `empty directory ${join(directory, path)}`);
    } else {
      requireCondition(info.isFile() && info.nlink === 1, `unsafe file ${join(directory, path)}`);
      entries.push(path);
    }
  }
  return entries;
}

function readFile(directory, path) {
  // Check ancestors too when reading a prescribed manifest or source file.
  let location = directory;
  requireCondition(fileInfo(location).isDirectory(), `expected directory ${location}`);
  const parts = path.split("/");
  for (const part of parts.slice(0, -1)) {
    location = join(location, part);
    requireCondition(fileInfo(location).isDirectory(), `expected directory ${location}`);
  }
  location = join(location, parts.at(-1));
  const info = fileInfo(location);
  requireCondition(info.isFile() && info.nlink === 1 && info.size > 0, `expected nonempty regular file ${location}`);
  return readFileSync(location);
}

function exactPaths(actual, expected, label) {
  const actualSet = new Set(actual);
  const expectedSet = new Set(expected);
  const unexpected = actual.filter((path) => !expectedSet.has(path));
  const missing = expected.filter((path) => !actualSet.has(path));
  requireCondition(!unexpected.length && !missing.length && actualSet.size === actual.length,
    `${label}: unexpected [${unexpected.join(", ")}]; missing [${missing.join(", ")}]`);
}

function checkContent(text, path, publicContent) {
  requireCondition(!credential.test(text), `possible credential in ${path}`);
  if (publicContent) {
    requireCondition(!service.test(text) && !legacyRoute.test(text), `backend or console reference in ${path}`);
  }
}

function verifySource() {
  exactPaths(filesIn("src"), sourcePaths, "public source inventory");
  for (const path of sourcePaths) {
    const source = readFile("src", path).toString("utf8");
    checkContent(source, `src/${path}`, true);
    if (path.endsWith(".tsx")) {
      // The reviewed modules have only static imports; refuse alternate loaders
      // and re-exports rather than following an open-ended module graph.
      requireCondition(!/\b(?:import|require)\s*\(|\bexport\s+(?:\*|\{)|["']use server["']|\bfetch\s*\(/.test(source),
        `unexpected loader, request or action in src/${path}`);
      for (const entry of source.matchAll(/\bimport\s+[^;"']*?from\s*(["'])([^"']+)\1|\bimport\s*(["'])([^"']+)\3/g)) {
        requireCondition(importedModules.has(entry[2] ?? entry[4]), `unapproved import in src/${path}`);
      }
    }
  }
  const css = readFile("src", "app/globals.css").toString("utf8");
  exactPaths(css.match(/@import\s+[^;]+;/g) ?? [], ['@import "tailwindcss" source("../");'], "CSS imports");
  requireCondition(!/@source\b|--font-(?:inter|source-serif)\b/.test(css), "unexpected CSS source or font");
  const config = readFile(".", "next.config.ts").toString("utf8");
  requireCondition(/^import type \{ NextConfig \} from "next";\s*const nextConfig: NextConfig = \{\s*output: "export",\s*trailingSlash: true,\s*\};\s*export default nextConfig;\s*$/.test(config),
    "expected static Next export config");
  exactPaths(filesIn("public"), ["robots.txt"], "public input inventory");
  requireCondition(readFile("public", "robots.txt").equals(Buffer.from(robots)), "incorrect preview robots bytes");

  exactPaths(filesIn("docs"), ["PUBLIC-EXPORT.md"], "standalone docs inventory");
  const denied = readdirSync(".").filter((name) =>
    ["apps", "packages", ".aws", ".agents"].includes(name) || /^\.env(?:\.|$)/.test(name));
  requireCondition(denied.length === 0, "private workspace or environment input in standalone root");
  console.log(`source verified: ${sourcePaths.length} public source files and no legacy archive`);
}

function jsonFile(directory, path) {
  const bytes = readFile(directory, path);
  try {
    return JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new Error(`malformed JSON in ${directory}/${path}`);
  }
}

function object(value) {
  return value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype;
}

function emptyMap(value, label) {
  requireCondition(object(value), `expected object map for ${label}`);
  requireCondition(Object.keys(value).length === 0, `nonempty ${label}`);
}

function verifyManifests() {
  const actions = jsonFile(".next", "server/server-reference-manifest.json");
  requireCondition(object(actions) && Object.hasOwn(actions, "node") && Object.hasOwn(actions, "edge")
    && Object.hasOwn(actions, "encryptionKey") && typeof actions.encryptionKey === "string"
    && /^[A-Za-z0-9+/]{43}=$/.test(actions.encryptionKey), "unexpected server action manifest shape");
  exactPaths(Object.keys(actions), ["node", "edge", "encryptionKey"], "server action manifest fields");
  emptyMap(actions.node, "node action map");
  emptyMap(actions.edge, "edge action map");

  const middleware = jsonFile(".next", "server/middleware-manifest.json");
  requireCondition(object(middleware) && Array.isArray(middleware.sortedMiddleware)
    && middleware.sortedMiddleware.length === 0, "unexpected middleware manifest");
  emptyMap(middleware.middleware, "middleware map");
  emptyMap(middleware.functions, "edge function map");

  const appPaths = jsonFile(".next", "app-path-routes-manifest.json");
  requireCondition(object(appPaths), "unexpected app paths manifest shape");
  const expected = Object.fromEntries(routes.map((route) => [route ? `/${route}/page` : "/page", `/${route}`]));
  expected["/_not-found/page"] = "/_not-found";
  expected["/icon.svg/route"] = "/icon.svg";
  exactPaths(Object.keys(appPaths), Object.keys(expected), "app route manifest");
  for (const [path, route] of Object.entries(expected)) {
    requireCondition(appPaths[path] === route, `wrong app route mapping for ${path}`);
  }

  const prerender = jsonFile(".next", "prerender-manifest.json");
  requireCondition(object(prerender) && object(prerender.routes), "unexpected prerender manifest shape");
  emptyMap(prerender.dynamicRoutes, "dynamic prerender routes");
  const authored = routes.map((route) => `/${route}`);
  exactPaths(Object.keys(prerender.routes).filter((route) => route !== "/_not-found"),
    [...authored, "/icon.svg"], "prerendered routes");
  for (const route of authored) {
    const entry = prerender.routes[route];
    requireCondition(object(entry) && entry.initialRevalidateSeconds === false
      && entry.dataRoute === `${route === "/" ? "/index" : route}.rsc`, `wrong prerender data route for ${route}`);
  }

  const routing = jsonFile(".next", "routes-manifest.json");
  requireCondition(object(routing) && routing.basePath === ""
    && Array.isArray(routing.headers) && routing.headers.length === 0
    && Array.isArray(routing.redirects) && routing.redirects.every((rule) => rule.internal === true)
    && Array.isArray(routing.dynamicRoutes) && routing.dynamicRoutes.length === 0,
  "unexpected runtime routing rules");
  const rewrites = Array.isArray(routing.rewrites)
    ? [routing.rewrites]
    : ["beforeFiles", "afterFiles", "fallback"].map((phase) => routing.rewrites?.[phase]);
  requireCondition(rewrites.every((rules) => Array.isArray(rules) && rules.length === 0),
    "unexpected runtime rewrites");

  const exportDetail = jsonFile(".next", "export-detail.json");
  requireCondition(object(exportDetail) && exportDetail.version === 1 && exportDetail.success === true,
    "missing successful Next export result");
  return prerender.routes;
}

function verifyAsset(reference, types, output, path) {
  const pathname = reference.split(/[?#]/, 1)[0];
  const hasControl = [...reference].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127);
  requireCondition(assetPath.test(pathname) && !/[\s\\]/.test(reference) && !hasControl,
    `unsafe asset URL in ${path}`);
  const type = pathname.split(".").at(-1);
  requireCondition(types.includes(type), `unexpected asset type in ${path}`);
  const label = type === "js" || type === "css" ? "chunk" : "asset";
  requireCondition(output.has(pathname.slice(1)), `missing referenced ${label} in ${path}`);
}

function verifyCssAssets(css, output, path) {
  // Tokenize strings, comments and names so selector escapes and visible text
  // do not turn into resource references. URL arguments use a smaller grammar.
  const tokens = /\/\*[^]*?\*\/|"(?:\\[^]|[^"\\\r\n\f])*"|'(?:\\[^]|[^'\\\r\n\f])*'|@?(?:[\w-]|\\(?:[a-f0-9]{1,6}(?:\r\n|[ \t\r\n\f])?|[^\r\n\f0-9a-f]))+|\S/gi;
  let token;
  while ((token = tokens.exec(css))) {
    const [raw] = token;
    if (raw.startsWith("/*") || ((raw[0] === '"' || raw[0] === "'") && raw.length > 1)) continue;
    const name = raw.toLowerCase();
    const rest = css.slice(tokens.lastIndex);
    requireCondition(!["\\", "'", '"', "@"].includes(raw) && !(raw === "/" && rest.startsWith("*")),
      `unsupported CSS token in ${path}`);
    if (name.startsWith("@")) {
      requireCondition(cssAtRules.has(name.slice(1)), `unsupported CSS at-rule in ${path}`);
      continue;
    }
    if (!/^[\w\\-]/.test(raw)) continue;
    if (!rest.startsWith("(")) {
      if (name === "url") {
        requireCondition(!/^(?:[ \t\r\n\f]+|\/\*[^]*?\*\/)+\(/.test(rest), `unsupported CSS URL in ${path}`);
      }
      continue;
    }
    if (name !== "url") {
      requireCondition(cssValueFunctions.has(name), `unsupported CSS function in ${path}`);
      continue;
    }
    const url = /^\([ \t\r\n\f]*(?:"([^"\\\r\n\f]*)"|'([^'\\\r\n\f]*)'|([^\s"'()\\]+))[ \t\r\n\f]*\)/.exec(rest);
    requireCondition(url, `unsupported CSS URL in ${path}`);
    const reference = url[1] ?? url[2] ?? url[3];
    if (!/^#[\w-]+$/.test(reference)) verifyAsset(reference, ["svg"], output, path);
    tokens.lastIndex += url[0].length;
  }
}

function decodeHtmlStyle(value, path) {
  return value.replace(/&(?:(#(?:x[\da-f]+|\d+)|[a-z][\da-z]*);)?/gi, (_, entity) => {
    const failure = `unsupported HTML style entity in ${path}`;
    requireCondition(entity, failure);
    if (Object.hasOwn(htmlStyleEntities, entity)) return htmlStyleEntities[entity];
    requireCondition(entity.startsWith("#"), failure);
    const code = /^#x/i.test(entity) ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    requireCondition(code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff), failure);
    return String.fromCodePoint(code);
  });
}

function verifyFlightStyles(element, attributes, output, path) {
  if (Object.hasOwn(attributes, "style")) {
    requireCondition(object(attributes.style), `unsupported Flight style in ${path}`);
    for (const value of Object.values(attributes.style)) {
      requireCondition(value === null || typeof value === "number" || typeof value === "string",
        `unsupported Flight style value in ${path}`);
      if (typeof value === "string") {
        requireCondition(!value.startsWith("$"), `unsupported Flight style value in ${path}`);
        verifyCssAssets(value, output, path);
      }
    }
  }
  if (element === "style") {
    const { children } = attributes;
    requireCondition(typeof children === "string" && !children.startsWith("$")
      && !Object.hasOwn(attributes, "dangerouslysetinnerhtml"), `unsupported Flight style element in ${path}`);
    verifyCssAssets(children, output, path);
  }
}

function verifyElementAssets(element, attributes, output, path) {
  if (["iframe", "embed", "object", "form"].includes(element)) {
    throw new Error(`unexpected interactive or network element in ${path}`);
  }
  for (const [name, value] of Object.entries(attributes)) {
    if (presentationStyles.has(name)) {
      requireCondition(typeof value === "string" && !value.startsWith("$"), `unsupported presentation style in ${path}`);
      verifyCssAssets(value, output, path);
    }
    if (!assetAttributes.has(name)) continue;
    if ((name === "href" || name === "xlink:href") && ["a", "area"].includes(element)) continue;
    requireCondition(typeof value === "string", `invalid asset attribute in ${path}`);
    if (name === "srcset" || name === "imagesrcset") {
      for (const candidate of value.split(",")) {
        const [url, descriptor, ...rest] = candidate.trim().split(/\s+/);
        requireCondition(!rest.length && (!descriptor || /^(?:[1-9]\d*w|\d+(?:\.\d+)?x)$/.test(descriptor)),
          `invalid image candidate in ${path}`);
        verifyAsset(url, ["svg"], output, path);
      }
      continue;
    }
    if (element === "use" && /^#[\w-]+$/.test(value)) continue;
    let types = ["svg"];
    if (element === "script") types = ["js"];
    if (element === "link") {
      const rel = attributes.rel?.toLowerCase();
      const type = rel === "stylesheet" ? "css"
        : rel === "modulepreload" ? "js"
          : rel === "icon" ? "svg"
            : rel === "preload" && Object.hasOwn(preloadTypes, attributes.as) ? preloadTypes[attributes.as] : "";
      requireCondition(type, `unexpected resource link in ${path}`);
      types = [type];
    }
    verifyAsset(value, types, output, path);
  }
}

function verifyFlightAssets(content, output, path) {
  for (const line of content.split("\n")) {
    const row = /^(?:[a-f0-9]+)?:([A-Za-z]*)([[{].*)$/.exec(line);
    if (!row) continue;
    const [, kind, payload] = row;
    // Next's Flight hints have an array payload. Other tagged rows may carry
    // opaque text or binary content and are not resource declarations.
    if (kind !== "" && kind !== "I" && !kind.startsWith("H")) continue;
    let data;
    try {
      data = JSON.parse(payload);
    } catch {
      throw new Error(`invalid Flight asset row in ${path}`);
    }
    if (kind.startsWith("H")) {
      requireCondition(Array.isArray(data) && typeof data[0] === "string", `invalid Flight resource hint in ${path}`);
      const type = kind === "HL" && Object.hasOwn(preloadTypes, data[1]) ? preloadTypes[data[1]]
        : kind === "HS" ? "css" : ["HX", "HM", "Hm"].includes(kind) ? "js" : "";
      requireCondition(type, `unexpected Flight resource hint in ${path}`);
      verifyAsset(data[0], [type], output, path);
      continue;
    }
    const pending = [data];
    while (pending.length) {
      const value = pending.pop();
      if (Array.isArray(value)) {
        if (value[0] === "$" && typeof value[1] === "string" && object(value[3])) {
          const attributes = Object.fromEntries(Object.entries(value[3]).map(([key, prop]) => [key.toLowerCase(), prop]));
          const element = value[1].toLowerCase();
          verifyFlightStyles(element, attributes, output, path);
          verifyElementAssets(element, attributes, output, path);
        }
        pending.push(...value);
      } else if (object(value)) {
        pending.push(...Object.values(value));
      } else if (typeof value === "string" && /^(?:\/_next\/)?static\/(?:chunks|css)\//.test(value)) {
        const url = value.startsWith("/") ? value : `/_next/${value}`;
        verifyAsset(url, ["js", "css"], output, path);
      }
    }
  }
}

function verifyHtml(html, path, authored, output) {
  // Match raw text elements before interpreting comments inside their bodies.
  const markup = html.replace(/<!--[^]*?-->|(<(script|style)(?=[\s/>])(?:"[^"]*"|'[^']*'|[^'">])*>)((?:[^])*?)<\/\2\s*>/gi,
    (_, opening, element, content) => {
      if (element?.toLowerCase() === "style") verifyCssAssets(content, output, path);
      return element?.toLowerCase() === "script" ? opening : "";
    });
  const meta = [...markup.matchAll(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["'][^>]*>/gi)];
  const directives = meta.map((entry) => entry[1].split(",").map((item) => item.trim().toLowerCase()));
  const valid = authored
    ? directives.length === 1 && directives[0].length === 2
      && directives[0].includes("noindex") && directives[0].includes("nofollow")
    : directives.length > 0 && directives.every((tokens) => tokens.includes("noindex")
      && tokens.every((token) => token === "noindex" || token === "nofollow"));
  requireCondition(valid, `incorrect preview robots metadata in ${path}`);
  requireCondition(!/<base\b|<link\b[^>]*\brel=["'][^"']*\bcanonical\b|<meta\b[^>]*(?:\bproperty=["']og:url["']|\bhttp-equiv=["']refresh["'])/i.test(markup),
    `canonical or Open Graph origin in ${path}`);

  for (const [, element, raw] of markup.matchAll(/<([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
    const attributes = Object.create(null);
    requireCondition(element.toLowerCase() !== "style", `unsupported unclosed style element in ${path}`);
    const fields = /\s+([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/y;
    while (!/^\s*\/?$/.test(raw.slice(fields.lastIndex))) {
      const field = fields.exec(raw);
      requireCondition(field, `unsupported HTML attribute syntax in ${path}`);
      const [, name, double, single, bare] = field;
      const key = name.toLowerCase();
      const css = key === "style" || presentationStyles.has(key);
      requireCondition(!(assetAttributes.has(key) || css) || !Object.hasOwn(attributes, key), `ambiguous asset attribute in ${path}`);
      const value = double ?? single ?? bare;
      if (css) requireCondition(typeof value === "string", `invalid style attribute in ${path}`);
      attributes[key] = css ? decodeHtmlStyle(value, path) : value;
    }
    if (Object.hasOwn(attributes, "style")) verifyCssAssets(attributes.style, output, path);
    verifyElementAssets(element.toLowerCase(), attributes, output, path);
  }
}

function verifyFrameworkFiles() {
  // Next 15.5.28 copies the static metadata route's .body to out/icon.svg.
  const icon = readFile("out", "icon.svg");
  requireCondition(hash(icon) === reviewedIconDigest, "invalid reviewed SVG icon");
  requireCondition(icon.equals(readFile(".next", "server/app/icon.svg.body")), "incorrect icon build output");

  // The App Router 404 is copied to the Pages manifest entry. The exporter
  // writes that static page to both 404/index.html and the 404.html alias.
  const pages = jsonFile(".next", "server/pages-manifest.json");
  requireCondition(object(pages) && pages["/404"] === "pages/404.html", "unexpected framework 404 manifest");
  const notFound = readFile(".next", "server/app/_not-found.html");
  const page404 = readFile(".next", "server/pages/404.html");
  requireCondition(notFound.equals(page404), "incorrect framework 404 compiler copy");
  for (const path of ["404.html", "404/index.html"]) {
    requireCondition(readFile("out", path).equals(page404), `incorrect framework 404 build output for ${path}`);
  }
}

function verifyArtifacts() {
  requireCondition(fileInfo("out").isDirectory(), "expected out directory");
  requireCondition(readdirSync("out").length > 0, "empty export directory");
  const buildId = readFile(".next", "BUILD_ID").toString("utf8").trim();
  requireCondition(/^[A-Za-z0-9_-]+$/.test(buildId), "invalid Next build ID");
  // The exporter initializes this Pages Router directory even for an app-only export.
  const output = filesIn("out", `_next/${buildId}`);
  const prerender = verifyManifests();
  const staticFiles = filesIn(join(".next", "static"));
  const chunk = /^(?:chunks\/(?:[\w-]+\/)*[\w-]+\.js|css\/[a-f0-9]+\.css)$/;
  const manifestNames = [`${buildId}/_buildManifest.js`, `${buildId}/_ssgManifest.js`];
  requireCondition(staticFiles.every((path) => chunk.test(path) || manifestNames.includes(path)),
    "unexpected Next static asset family");
  requireCondition(manifestNames.every((path) => staticFiles.includes(path)), "missing Next static build manifest");
  const staticOutput = staticFiles.map((path) => `_next/static/${path}`);
  const pages = routes.map((route) => route ? `${route}/index` : "index");
  exactPaths(output, [
    ...pages.flatMap((page) => [`${page}.html`, `${page}.txt`]),
    "404.html", "404/index.html", "icon.svg", "robots.txt", ...staticOutput,
  ], "export inventory");
  requireCondition(readFile("out", "robots.txt").equals(Buffer.from(robots)), "incorrect exported robots bytes");

  for (const path of staticFiles) {
    requireCondition(readFile("out", `_next/static/${path}`).equals(readFile(".next", `static/${path}`)),
      `static asset differs from build output: ${path}`);
  }

  for (const [index, page] of pages.entries()) {
    const data = readFile("out", `${page}.txt`);
    const dataRoute = prerender[`/${routes[index]}`].dataRoute.slice(1);
    requireCondition(data.equals(readFile(".next", `server/app/${dataRoute}`))
      && data.includes(Buffer.from(buildId)), `incorrect RSC payload for ${page}`);
    const html = readFile("out", `${page}.html`);
    requireCondition(html.equals(readFile(".next", `server/app/${dataRoute.replace(/\.rsc$/, ".html")}`)),
      `incorrect HTML build output for ${page}`);
  }

  const inventory = new Set(output);
  const assets = new Set(staticFiles);
  for (const path of output) {
    const bytes = readFile("out", path);
    const content = bytes.toString("utf8");
    checkContent(content, `out/${path}`, true);
    if (path.endsWith(".css")) verifyCssAssets(content, inventory, path);
    if (path.endsWith(".html")) verifyHtml(content, path, !path.startsWith("404"), inventory);
    if (path.endsWith(".txt") && path !== "robots.txt") verifyFlightAssets(content, inventory, path);
    if (/\.(?:html|txt)$/.test(path)) {
      const refs = [...content.matchAll(/(?:\/_next\/)?(static\/(?:chunks|css)\/[\w/-]+\.(?:js|css))/g)]
        .map((match) => match[1].slice("static/".length));
      requireCondition(refs.every((ref) => assets.has(ref)), `missing referenced chunk in ${path}`);
      if (path.endsWith(".html")) {
        requireCondition(refs.some((ref) => ref.endsWith(".js")) && refs.some((ref) => ref.endsWith(".css")),
          `missing JS or CSS references in ${path}`);
      }
    }
    console.log(`${hash(bytes)}  ${path}`);
  }
  verifyFrameworkFiles();
  console.log(`export verified: ${output.length} files across ${routes.length} authored routes and framework 404`);
}

try {
  const mode = process.argv[2];
  requireCondition(process.argv.length <= 3 && [undefined, "--source", "--artifacts"].includes(mode),
    "usage: node scripts/verify-public-export.mjs [--source|--artifacts]");
  if (mode !== "--artifacts") verifySource();
  if (mode !== "--source") verifyArtifacts();
} catch (error) {
  console.error(`Public export denied: ${error.message}`);
  process.exitCode = 1;
}

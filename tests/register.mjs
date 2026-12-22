import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

process.env.NEXT_PUBLIC_API_URL ??= "http://api.test";
process.env.NEXT_PUBLIC_SITE_URL ??= "http://site.test";

const candidateExtensions = [
  "",
  ".ts",
  ".tsx",
  ".mjs",
  ".js",
  "/index.ts",
  "/index.tsx",
  "/index.mjs",
  "/index.js",
];

function findModuleFile(basePath) {
  for (const extension of candidateExtensions) {
    const candidate = `${basePath}${extension}`;

    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const found = findModuleFile(
        path.join(projectRoot, "src", specifier.slice(2))
      );

      if (found) {
        return {
          url: pathToFileURL(found).href,
          shortCircuit: true,
        };
      }
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentPath = fileURLToPath(context.parentURL);
      const found = findModuleFile(
        path.resolve(path.dirname(parentPath), specifier)
      );

      if (found) {
        return {
          url: pathToFileURL(found).href,
          shortCircuit: true,
        };
      }
    }

    return nextResolve(specifier, context);
  },
});

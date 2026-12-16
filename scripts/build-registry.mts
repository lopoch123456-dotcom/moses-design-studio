import fs from "node:fs";
import path from "node:path";

import { getMotionPackages } from "../src/lib/motion-packages.ts";
import { REGISTRY_HERO_COMPONENT as MOSES_HERO_COMPONENT, REGISTRY_HERO_NAME as MOSES_HERO_REGISTRY_NAME } from "../src/lib/registry-install.ts";
import { INTERACTION_COMPONENTS } from "../src/data/interaction-components.ts";
import { PUBLIC_SITE_URL } from "../src/lib/site-url.ts";
import { buildLiquidGlassRegistry } from "./build-liquid-glass.mjs";

const OUT_DIR = path.join(process.cwd(), "public/r");

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
const liquidGlassItems = await buildLiquidGlassRegistry(OUT_DIR);


// Serve the homepage's own implementation instead of relabeling upstream code.
const heroPackage = (await getMotionPackages(MOSES_HERO_COMPONENT)).find((entry) => entry.framework === "react")!;
const heroEntry = INTERACTION_COMPONENTS.find((entry) => entry.slug === MOSES_HERO_COMPONENT)!;
const msdItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: MOSES_HERO_REGISTRY_NAME,
  type: "registry:block",
  title: `Moses Design Studio · ${heroEntry.name} (React)`,
  description: heroEntry.description,
  author: "Moses Design Studio",
  dependencies: heroPackage.dependencies,
  files: heroPackage.files.map((file) => ({
    path: `registry/msd/${MOSES_HERO_COMPONENT}/${file.fileName}`,
    type: "registry:file",
    target: `@components/msd/${MOSES_HERO_COMPONENT}/${file.fileName}`,
    content: file.source,
  })),
  meta: { implementation: "Moses Design Studio recreation", designReference: heroEntry.referenceUrl, designAuthor: heroEntry.referenceAuthor },
  docs: `Import { ${heroPackage.component} } from '@/components/msd/${MOSES_HERO_COMPONENT}/${heroPackage.component}'. Design reference: ${heroEntry.referenceUrl}`,
};
fs.writeFileSync(path.join(OUT_DIR, `${MOSES_HERO_REGISTRY_NAME}.json`), JSON.stringify(msdItem, null, 2));

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "moses-design-studio",
  homepage: PUBLIC_SITE_URL,
  items: [msdItem, ...liquidGlassItems].map((item) => ({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies,

    files: item.files.map((file) => ({
      path: file.path,
      type: file.type,
      target: file.target,
    })),
  })),
};
fs.writeFileSync(
  path.join(OUT_DIR, "registry.json"),
  JSON.stringify(registry, null, 2),
);

console.log("Built the Moses Design Studio registry entry and index.");

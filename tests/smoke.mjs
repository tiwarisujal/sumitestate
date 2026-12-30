import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const tmp = await mkdtemp(join(process.cwd(), ".smoke-"));
try {
  await writeFile(
    join(tmp, "entry.jsx"),
    `
    import React from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import Website from '../src/components/ApprovedWebsite';
    import {createPropertyAssistant} from '../src/lib/propertyAssistant';
    import {seed} from '../src/data/sampleData';
    export const markup = renderToStaticMarkup(<Website/>);
    export const answer = createPropertyAssistant(seed, []);
  `,
  );
  await build({
    entryPoints: [join(tmp, "entry.jsx")],
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    packages: "external",
    outfile: join(tmp, "bundle.mjs"),
  });
  const { markup, answer } = await import(
    pathToFileURL(join(tmp, "bundle.mjs"))
  );
  assert.match(markup, /home-hero/);
  assert.match(markup, /Sumit Real Estate/);
  assert.match(markup, /Explore projects/);
  assert.match(markup, /Architecture/);
  assert.match(answer("Property names and locations"), /The Grove.*Lonavala/);
  assert.doesNotMatch(answer("Property names and locations"), /₹/);
  assert.match(answer("Prices"), /₹4.8 Cr/);
  assert.match(answer("Frequently asked questions"), /20\./);
  assert.match(answer("Hello"), /Hello|Welcome/);
  console.log(
    "PASS: React homepage render and website-data assistant responses.",
  );
} finally {
  await rm(tmp, { recursive: true, force: true });
}

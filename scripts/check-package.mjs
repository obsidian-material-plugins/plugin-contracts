import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

if (!process.env.npm_execpath) throw new Error("Run npm run pack:check.");
const result = spawnSync(process.execPath, [process.env.npm_execpath, "pack", "--dry-run", "--json", "--ignore-scripts"], { encoding: "utf8", timeout: 60000 });
assert.equal(result.status, 0, result.stderr);
const files = JSON.parse(result.stdout)[0].files.map(file => file.path);
for (const filename of files) assert.doesNotMatch(filename, /(^|\/)(AGENTS\.md|\.github|\.gitlab|scripts|node_modules)(\/|$)/i);
assert.ok(files.includes("templates/contract/proposal.schema.json"));
assert.ok(files.includes("templates/contract/merge-request.md.tpl"));
console.log(`Verified ${files.length} data/documentation package files; proposal templates included, maintenance code excluded.`);

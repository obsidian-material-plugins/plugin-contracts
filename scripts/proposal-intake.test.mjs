import assert from "node:assert/strict";
import test from "node:test";
import { inspectContractProposal, runIntake } from "./proposal-intake.mjs";

const spec = "contracts/example/v1/README.md";
const packetPath = "proposals/example-v1.json";
const packet = { schemaVersion: 1, contractId: "example", contractVersion: 1, title: "Example", summary: "Portable example.", kind: "document", hosts: ["quartz"], startingPoint: "original", repositories: { quartz: "https://github.com/example/quartz-example" }, specification: spec, fixtures: "fixtures/example/v1/cases.json" };
const entry = { id: "example", kind: "document", versions: [{ version: 1, status: "draft", specification: spec, fixtures: packet.fixtures }] };
const files = [{ status: "added", filename: spec }, { status: "added", filename: packetPath }];
function data() { return new Map([
  [spec, "# Example\nDefines portable values; the reader never writes notes."],
  [packetPath, JSON.stringify(packet)],
  [packet.fixtures, JSON.stringify({ contract: "example/v1", cases: [{ id: "valid", valid: true, input: {} }, { id: "invalid", valid: false, input: null }] })],
  ["catalog.json", JSON.stringify({ catalogVersion: 1, contracts: [entry] })]
]); }
const inspect = map => inspectContractProposal(files, async name => map.get(name) ?? null);

test("complete external Quartz proposal needs no Obsidian release or organization adoption", async () => {
  assert.deepEqual(await inspect(data()), { applicable: true, errors: [] });
});
test("missing packet, placeholders, mismatched catalog and invalid fixtures are rejected", async () => {
  for (const change of [
    map => map.delete(packetPath),
    map => map.set(spec, "TODO: complete semantics"),
    map => map.set(packet.fixtures, JSON.stringify({ contract: "example/v1", cases: [] })),
    map => map.set("catalog.json", '{"contracts":[]}'),
    map => map.set(packetPath, JSON.stringify({ ...packet, specification: "../outside.md" })),
    map => map.set(packetPath, JSON.stringify({ ...packet, repositories: {} }))
  ]) { const map = data(); change(map); assert.ok((await inspect(map)).errors.length); }
});
test("ordinary documentation PR is outside automatic closure", async () => {
  assert.equal((await inspectContractProposal([{ filename: "README.md", status: "modified" }], () => { throw new Error("must not read"); })).applicable, false);
});

function api({ draft = false, stale = false, failure = false } = {}) {
  const map = data(); map.delete(packetPath);
  const mutations = [];
  let reads = 0;
  const pull = { state: "open", draft, head: { sha: "a".repeat(40), repo: { full_name: "outside/contracts" } }, base: { sha: "b".repeat(40) } };
  return { mutations, request: async (url, options) => {
    if (failure) throw new Error("network unavailable");
    if (options) { mutations.push({ url, ...options }); return {}; }
    if (url.includes("/files?")) return files;
    if (url.includes("/contents/")) {
      const name = decodeURIComponent(url.split("/contents/")[1].split("?")[0]);
      const text = map.get(name);
      return text === undefined ? null : { type: "file", encoding: "base64", size: text.length, content: Buffer.from(text).toString("base64") };
    }
    reads++;
    return stale && reads > 1 ? { ...pull, head: { ...pull.head, sha: "c".repeat(40) } } : pull;
  } };
}
test("invalid ready proposal gets repair comment then closes; stale/draft PRs remain open", async () => {
  const normal = api();
  assert.equal(await runIntake({ ...normal, repository: "org/contracts", number: 1 }), "closed-incomplete");
  assert.equal(normal.mutations[0].method, "POST");
  assert.match(normal.mutations[0].body.body, /reopen/);
  assert.deepEqual(normal.mutations[1].body, { state: "closed" });
  for (const options of [{ draft: true }, { stale: true }]) {
    const mock = api(options);
    await runIntake({ ...mock, repository: "org/contracts", number: 1 });
    assert.equal(mock.mutations.length, 0);
  }
});
test("infrastructure failures cannot close a contribution", async () => {
  const mock = api({ failure: true });
  await assert.rejects(runIntake({ ...mock, repository: "org/contracts", number: 1 }), /network/);
  assert.equal(mock.mutations.length, 0);
});

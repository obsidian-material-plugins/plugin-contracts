import assert from "node:assert/strict";
import test from "node:test";
import {
  json,
  validateDescriptor,
  validateRegistry,
  validateSchema,
  validateNoteWorkflow,
} from "./schema-validation.mjs";

const registry = await json("providers/registry.json");
const conventionSchema = "contracts/settings-note-convention/v1/schema.json";
const convention = await json(
  "fixtures/settings-note-convention/v1/cases.json",
);
const descriptorCases = await json(
  "fixtures/property-descriptor/v1/cases.json",
);
const registryCases = await json(
  "fixtures/compatible-plugin-registry/v1/cases.json",
);
const workflowCases = await json("fixtures/note-workflow/v1/cases.json");
const sortingCases = await json("fixtures/custom-sort-adapter/v1/cases.json");
const fenceCases = await json("fixtures/exercise-fence/v2/cases.json");
for (const fixture of fenceCases.cases)
  validity("exercise fence", fixture, (value) => validateSchema("contracts/exercise-fence/v2/schema.json", value), fixture.input);
for (const fixture of sortingCases.cases)
  validity(
    "custom sort adapter shape",
    fixture,
    (value) =>
      validateSchema("contracts/custom-sort-adapter/v1/schema.json", value),
    fixture.input,
  );
for (const fixture of workflowCases.cases) {
  if (fixture.validation === "timestamp") continue;
  validity(
    "note workflow",
    fixture,
    (value) => validateNoteWorkflow(value, fixture.scope),
    fixture.input,
  );
}

// Fixtures use data-only path assignments to avoid duplicating a complete
// reviewed snapshot in every negative case. This is never shipped as runtime.
function changed(base, fixture) {
  const value = structuredClone(base);
  for (const change of fixture.changes ?? []) {
    const parent = change.path
      .slice(0, -1)
      .reduce((node, key) => node[key], value);
    parent[change.path.at(-1)] = change.repeatWord
      ? Array(change.count).fill(change.repeatWord).join(" ")
      : structuredClone(change.value);
  }
  if (
    fixture.duplicate === "property" ||
    fixture.duplicate === "owner" ||
    fixture.duplicate === "alias"
  ) {
    const property = structuredClone(value.properties[0]);
    if (fixture.duplicate !== "property") property.id = "competing-descriptor";
    if (fixture.duplicate === "owner")
      property.owner = { id: "book-appearance", version: 2 };
    if (fixture.duplicate === "alias") {
      value.properties[0].aliases.push({
        key: "old-preview-limit",
        scope: "global",
        mode: "read-only-migration",
        conflict: "report",
      });
      property.key = "old-preview-limit";
    }
    value.properties.push(property);
  }
  if (fixture.duplicate === "third-party") {
    const provider = structuredClone(value.providers[0]);
    provider.id = "reviewed-example-provider";
    provider.classification = "third-party";
    provider.repository =
      "https://github.com/reviewed-example/preview-provider";
    provider.installation = {
      kind: "documentation",
      url: `${provider.repository}/blob/${provider.package.revision}/README.md`,
    };
    provider.verification.evidence = [
      `${provider.repository}/blob/${provider.package.revision}/src/config.ts`,
    ];
    provider.verification.note =
      "Synthetic reviewed-provider fixture; not a real installation recommendation.";
    value.providers.push(provider);
  }
  return value;
}

function validity(name, fixture, validate, value) {
  test(`${name}: ${fixture.id}`, () => {
    if (fixture.valid) validate(value);
    else
      assert.throws(
        () => validate(value),
        fixture.error ? new RegExp(fixture.error) : undefined,
        fixture.id,
      );
  });
}

for (const fixture of convention.cases) {
  validity(
    "convention schema",
    fixture,
    (value) => validateSchema(conventionSchema, value),
    fixture.input,
  );
}
for (const fixture of descriptorCases.cases) {
  const validate =
    fixture.validation === "schema"
      ? (value) =>
          validateSchema("contracts/property-descriptor/v1/schema.json", value)
      : validateDescriptor;
  validity(
    "descriptor",
    fixture,
    validate,
    changed(registry.properties[0], fixture),
  );
}
for (const fixture of registryCases.cases) {
  validity("registry", fixture, validateRegistry, changed(registry, fixture));
}

// A reference evaluator checks the portable resolution truth table. Consumers
// still implement their own readers and run these same fixtures in their host.
function resolve(fixture) {
  if (fixture.readErrors?.includes("new"))
    return { status: "error", sources: ["new"] };
  const records = fixture.records;
  if (Object.hasOwn(records, "new")) {
    try {
      validateSchema(conventionSchema, records.new);
    } catch {
      return { status: "error", sources: ["new"] };
    }
  }
  const selected = records.new ?? {
    globalNote: "index.md",
    localNotePattern: "index.md",
  };
  return {
    status: "resolved",
    source: Object.hasOwn(records, "new") ? "new" : "fallback",
    globalNote: selected.globalNote,
    localNotePattern: selected.localNotePattern,
  };
}

for (const fixture of convention.resolutionCases) {
  test(`convention resolution: ${fixture.id}`, () =>
    assert.deepEqual(resolve(fixture), fixture.expected));
}
for (const fixture of convention.writerCases) {
  test(`convention writer targets: ${fixture.id}`, () => {
    const resolution = resolve({ records: fixture.records });
    if (!fixture.valid) {
      assert.notEqual(resolution.status, "resolved");
      assert.deepEqual(fixture.expectedTargets, []);
      return;
    }
    assert.equal(resolution.status, "resolved");
    validateSchema(conventionSchema, {
      contract: "settings-note-convention/v1",
      ...fixture.next,
    });
    const needsRecord =
      Object.keys(fixture.records).length > 0 ||
      fixture.next.globalNote !== "index.md" ||
      fixture.next.localNotePattern !== "index.md";
    const targets = needsRecord ? ["new"] : [];
    assert.deepEqual(targets, fixture.expectedTargets);
  });
}
for (const fixture of convention.pathCases) {
  test(`local note path: ${fixture.id}`, () => {
    const name = fixture.pattern.replace(
      "{{folder_name}}",
      fixture.folder.split("/").at(-1),
    );
    let actual = null;
    try {
      validateSchema(conventionSchema, {
        contract: "settings-note-convention/v1",
        globalNote: name,
        localNotePattern: "index.md",
      });
      actual = `${fixture.folder}/${name}`;
    } catch {
      // An unsafe expansion is an explicit per-folder error, with no path.
    }
    assert.equal(actual, fixture.expected);
  });
}

test("reviewed registry validates without network or plugin runtimes", () =>
  validateRegistry(registry));
test("provider hosts, rather than repository names, determine available hosts", () => {
  const example = changed(registry, { duplicate: "third-party" });
  validateRegistry(example);
  const hosts = [
    ...new Set(
      example.providers
        .filter((provider) =>
          provider.propertyIds.includes("exercise-preview-size-limit"),
        )
        .map(({ host }) => host),
    ),
  ].sort();
  assert.deepEqual(hosts, ["obsidian", "quartz"]);
  assert.equal(
    example.providers.filter(
      ({ host, propertyIds }) =>
        host === "obsidian" &&
        propertyIds.includes("exercise-preview-size-limit"),
    ).length,
    2,
  );
});
test("oversized registry is rejected", () => {
  const oversized = structuredClone(registry);
  oversized.providers[0].verification.note = "x".repeat(256 * 1024);
  assert.throws(() => validateRegistry(oversized), /256 KiB/);
});
test("packaged interface contains only data and documentation", async () => {
  const pkg = await json("package.json");
  assert.ok(pkg.files.includes("providers"));
  assert.equal(pkg.exports["./providers/*"], "./providers/*");
  assert.ok(!pkg.files.includes("scripts"));
  assert.equal(pkg.dependencies, undefined);
});

test("owned book/workflow descriptors validate without inventing public providers", async () => {
  const properties = await json("providers/owned-properties.json");
  for (const property of properties) validateDescriptor(property);
  assert.equal(
    properties.find((p) => p.key === "add-date-to-new-notes").scope,
    "both-inherited",
  );
});

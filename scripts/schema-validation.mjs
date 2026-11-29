// Repository-only validation support. This file is deliberately not packaged.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";

const root = path.resolve(import.meta.dirname, "..");
export const json = async (relative) =>
  JSON.parse(await fs.readFile(path.join(root, relative), "utf8"));
const catalog = await json("catalog.json");
const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
const schemas = new Map();
for (const contract of catalog.contracts) {
  for (const entry of contract.versions) {
    if (!entry.schema) continue;
    const schema = await json(entry.schema);
    schemas.set(entry.schema, schema);
    ajv.addSchema(schema);
  }
}

export function validateSchema(relative, value) {
  const [file, pointer = ""] = relative.split("#");
  const schema = schemas.get(file);
  assert.ok(schema, `Unknown local schema: ${file}`);
  const validator = ajv.getSchema(
    `${schema.$id}${pointer ? `#${pointer}` : ""}`,
  );
  assert.ok(validator, `Unknown schema pointer: ${relative}`);
  assert.ok(validator(value), ajv.errorsText(validator.errors));
}

function text(value, maxWords = Infinity) {
  assert.ok(value.trim().length, "Text must be nonempty");
  assert.ok(!/[<>`\r\n]|\[[^\]]*\]\(/u.test(value), "Text must be plain text");
  assert.ok(
    value.trim().split(/\s+/u).length <= maxWords,
    "Description exceeds 50 words",
  );
}

function contractEntry(reference) {
  const contract = catalog.contracts.find(({ id }) => id === reference.id);
  const version = contract?.versions.find(
    ({ version }) => version === reference.version,
  );
  assert.ok(version, `Unknown contract ${reference.id}/v${reference.version}`);
  assert.ok(
    !["retired", "deprecated"].includes(version.status),
    "Owner must be current",
  );
  return { ...version, kind: contract.kind };
}

export function validateDescriptor(descriptor) {
  validateSchema("contracts/property-descriptor/v1/schema.json", descriptor);
  const owner = contractEntry(descriptor.owner);
  const declaration = owner.frontmatter?.find(
    ({ key }) => key === descriptor.key,
  );
  assert.ok(declaration, "Key is not declared by the owner contract");
  assert.equal(
    descriptor.scope,
    declaration.scope,
    "Scope differs from owner contract",
  );
  assert.deepEqual(
    descriptor.aliases,
    declaration.aliases,
    "Aliases differ from owner contract",
  );
  text(descriptor.description, 50);
  text(descriptor.inheritanceRule);
  assert.equal(
    descriptor.valueSchema.split("#")[0],
    owner.schema,
    "Value schema must belong to owner",
  );
  assert.equal(
    descriptor.valueSchema.split("#")[1],
    `/properties/${descriptor.key}`,
    "Schema pointer must match canonical key",
  );
  // Compile even when no concrete default is present, so bad pointers fail.
  const [file, pointer = ""] = descriptor.valueSchema.split("#");
  assert.ok(
    ajv.getSchema(`${schemas.get(file).$id}${pointer ? `#${pointer}` : ""}`),
  );
  if (descriptor.default.kind === "value") {
    validateSchema(descriptor.valueSchema, descriptor.default.value);
  }
  const keys = new Set([descriptor.key]);
  for (const alias of descriptor.aliases) {
    assert.ok(!keys.has(alias.key), "Duplicate or canonical alias");
    keys.add(alias.key);
    assert.ok(
      descriptor.scope.startsWith("both-") || descriptor.scope === alias.scope,
      "Alias scope differs from owner",
    );
  }
}

export function validateNoteWorkflow(value, scope) {
  assert.ok(["global", "local"].includes(scope), "Unknown workflow scope");
  validateSchema(
    `contracts/note-workflow/v1/schema.json#/$defs/${scope}`,
    value,
  );
}

function date(value, upperBound) {
  assert.equal(
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10),
    value,
    "Invalid calendar date",
  );
  if (upperBound) assert.ok(value <= upperBound, "Review postdates snapshot");
}

function url(value) {
  const parsed = new URL(value);
  assert.equal(parsed.protocol, "https:");
  assert.ok(
    [
      "github.com",
      "raw.githubusercontent.com",
      "docs.obsidian.md",
      "help.obsidian.md",
    ].includes(parsed.hostname),
  );
  assert.ok(
    !parsed.username && !parsed.password && !parsed.port,
    "Credentials/ports are forbidden",
  );
  assert.ok(
    !value.includes("\\") && !/[\u0000-\u0020]/u.test(value),
    "Unsafe URL",
  );
}

function pinned(provider, evidence) {
  const repository = provider.repository.slice("https://github.com/".length);
  const actual = new URL(evidence).href;
  return (
    actual.startsWith(
      `${provider.repository}/blob/${provider.package.revision}/`,
    ) ||
    actual.startsWith(
      `https://raw.githubusercontent.com/${repository}/${provider.package.revision}/`,
    )
  );
}

export function validateRegistry(registry) {
  assert.ok(
    Buffer.byteLength(JSON.stringify(registry), "utf8") <= 256 * 1024,
    "Registry exceeds 256 KiB",
  );
  validateSchema(
    "contracts/compatible-plugin-registry/v1/schema.json",
    registry,
  );
  date(registry.publishedOn);
  const properties = new Map();
  const keys = new Set();
  for (const descriptor of registry.properties) {
    assert.ok(!properties.has(descriptor.id), "Duplicate descriptor id");
    properties.set(descriptor.id, descriptor);
    for (const key of [
      descriptor.key,
      ...descriptor.aliases.map(({ key }) => key),
    ]) {
      assert.ok(!keys.has(key), "Two owners for a key or alias");
      keys.add(key);
    }
  }
  for (const descriptor of registry.properties) validateDescriptor(descriptor);
  const capabilities = new Map();
  for (const capability of registry.capabilities ?? []) {
    assert.ok(
      !capabilities.has(capability.id) && !properties.has(capability.id),
      "Duplicate capability id",
    );
    capabilities.set(capability.id, capability);
    text(capability.name);
    text(capability.description, 50);
    const contract = contractEntry(capability.owner);
    assert.equal(
      capability.kind === "runtime" ? "runtime-capability" : "document",
      contract.kind,
      "Capability kind differs from contract",
    );
  }
  const providerIds = new Set();
  const provided = new Set();
  const providedCapabilities = new Set();
  for (const provider of registry.providers) {
    assert.ok(!providerIds.has(provider.id), "Duplicate provider id");
    providerIds.add(provider.id);
    text(provider.name);
    text(provider.verification.note);
    contractEntry(provider.implements);
    assert.ok(
      provider.propertyIds.length || provider.capabilityIds?.length,
      "Provider must offer at least one property or capability",
    );
    if (provider.classification === "organization") {
      assert.ok(
        provider.repository.startsWith(
          "https://github.com/obsidian-material-plugins/",
        ),
        "Organization attribution mismatch",
      );
    }
    for (const id of provider.propertyIds) {
      const descriptor = properties.get(id);
      assert.ok(descriptor, `Unknown property ${id}`);
      assert.deepEqual(
        provider.implements,
        descriptor.owner,
        "Provider contract differs from owner",
      );
      provided.add(id);
    }
    for (const id of provider.capabilityIds ?? []) {
      const capability = capabilities.get(id);
      assert.ok(capability, `Unknown capability ${id}`);
      assert.deepEqual(
        provider.implements,
        capability.owner,
        "Provider contract differs from capability owner",
      );
      providedCapabilities.add(id);
    }
    const verification = provider.verification;
    date(verification.reviewedOn, registry.publishedOn);
    for (const evidence of verification.evidence) url(evidence);
    assert.ok(
      verification.evidence.some((evidence) => pinned(provider, evidence)),
      "Evidence must include pinned provider source",
    );
    const installation = provider.installation;
    if (installation.kind === "documentation") {
      url(installation.url);
      continue;
    }
    url(installation.verification.url);
    date(installation.verification.reviewedOn, registry.publishedOn);
    if (installation.kind === "quartz-github") {
      assert.equal(
        installation.source,
        `github:${provider.repository.slice("https://github.com/".length)}`,
        "Install source differs from provider",
      );
      assert.ok(
        pinned(provider, installation.verification.url),
        "Install method needs pinned evidence",
      );
    } else {
      assert.match(
        installation.verification.url,
        /^https:\/\/(?:github\.com\/obsidianmd\/obsidian-releases\/blob|raw\.githubusercontent\.com\/obsidianmd\/obsidian-releases)\/(?:master|[a-f0-9]{40})\/community-plugins\.json$/u,
        "Install ID needs Community Directory evidence",
      );
    }
  }
  assert.equal(
    provided.size,
    properties.size,
    "Every property needs a reviewed provider",
  );
  assert.equal(
    providedCapabilities.size,
    capabilities.size,
    "Every capability needs a reviewed provider",
  );
}

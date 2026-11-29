# Add a compatible plugin

For contributor-owned original plugins, forks or separate extensions, use the
[contribution guide](CONTRIBUTING.md) and canonical `templates/contract/` starter
when no suitable contract exists. Plugin Toolkit provides a local-preview
guided assistant and native Obsidian presentation package; publication and
real-consumer integration are separate gates. A Quartz-only project does not
need an Obsidian UI dependency. Do not copy toolkit maintenance prompts/AGENTS
into consumer projects. Contributors retain repositories, maintenance and
independent releases. Draft proposals can precede published implementations;
installable provider listings require evidence for every claimed host.

The Obsidian and Quartz implementations remain independent. A plugin can use
these contracts without installing Quartz Workspace Sync or Root Books
Workspace. For an original plugin, copy the appropriate starter template and
follow its setup instructions. For an existing plugin or upstream fork,
preserve its project and history and follow the adoption route in
[`README.md`](README.md#make-a-new-or-existing-plugin-compatible); use a template
only for a new counterpart or missing tooling.

1. Pick only the contract IDs and versions your plugin actually consumes.
   Read each versioned specification and its `fixtures/.../cases.json` before
   designing settings. Declare those versions in `package.json` under
   `pluginContracts` and document them in the README.
2. Define the owning frontmatter property, scope, default, and inheritance
   rule. A missing local value should inherit only if the property's contract
   says so. Keep another plugin's grammar under that plugin's ownership.
3. For settings-note discovery, read the `settings-note-convention/v1` configuration-directory record
   when present. If absent, use the documented standalone `index.md` fallback.
   Reject unsupported contract versions and path-like names. Never read the
   coordinator's private Obsidian `data.json`.
4. In Obsidian, keep note reads and UI actions inside your plugin. In Quartz,
   adapt source filenames before content discovery when canonical index routes
   are required. Root Books Workspace ships a staging adapter for this;
   consumers can read the staged `index.md` files under v1 semantics.
5. Run the catalog's fixtures in each implementation's test suite. Add a
   small host test for both standalone fallback and portable record. Check
   that local overrides, malformed values, and canonical routes behave as
   documented. Run `npm test` here to verify catalog integrity.
6. Release each plugin on its own schedule. A contract version change calls
   for a compatibility review, not synchronized package version numbers.

## Preparing optional discovery

The current draft set selects only the configuration-directory filename record.
Published book-structure/v2 and preview-limit/v2 remain historical; new book
staging uses book-structure/v3 and preview limits use exercise-preview-limit/v3.
Release and actual-host verification remain separate from source support.

1. Read settings-note-convention/v1 and its resolution/path fixtures. Implement
   only the current record and absent-record index.md defaults. Use Vault.configDir
   in Obsidian and a safe content-relative override in Quartz. Invalid current
   records block dependent operations. Readers never write records on load.

2. Define an owner contract before registering a key. Declare its key, scope,
   and read-only aliases under that version's `frontmatter` in `catalog.json`;
   this is specification metadata, not an implementation listing. A local
   override must use the same canonical key. Published semantics stay intact.
3. Add a `property-descriptor/v1` entry to `providers/registry.json` and reviewed
   providers with explicit hosts, read/write access, exact source revisions,
   and installation evidence. If an install method cannot be verified, use
   documentation. Declare a new contract for note-workflow behavior and an
   attributed adapter for upstream sorting before cataloging either.
   For a per-note or runtime feature without a settings key, add a `capabilities`
   descriptor (`id`, `name`, `description`, `owner`, and `kind`) instead. Use
   `capabilityIds` on its reviewed providers and an empty `propertyIds` list.
   The owner identifies the actual document/runtime contract; a catalog listing
   alone does not negotiate a live API or create any property.
4. Keep a plugin's own settings controls useful without a coordinator. A
   discovery listing does not itself grant runtime write permissions. Select
   one writer per host, allow explicit delegated edits, and keep default
   insertion opt-in and restricted to missing global keys.
5. Run `npm ci`, `npm test`, and `npm run pack:check`. Run the portable fixtures
   in each reader's own test suite and verify the actual host separately.
   A passing registry check is not proof that a new release implements it.

The current development Exerciser pair reads the same neutral filename record
and global-only preview limit. Each retains standalone fixtures and host-specific
path protections. This is local source evidence, not a new public release.

## Property metadata during development

Book/workflow owners have validated descriptors in
`providers/owned-properties.json`. Use the same semantic definition for scopes,
aliases, editor ordering, markers and permitted defaults. An unpublished local
capability may be shown as local development information; it is not a reviewed
public installation listing. Add pinned public provider evidence only when that
source and installation method really exist.

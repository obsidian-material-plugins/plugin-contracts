# Obsidian Material Plugin Contracts

This repository catalogs the small, versioned contracts that let independent
Obsidian and Quartz plugins exchange portable data or optional capabilities.
It contains specifications and fixtures, not shared runtime code. Plugins may
implement any subset and release on their own schedules.

[Settings presentation guidance](SETTINGS-PRESENTATION.md) separates association,
presenter, contract ownership and reviewed implementations without changing the
portable data formats.

## Catalog

| Contract                 | Current version | Purpose                                                     |
| ------------------------ | --------------- | ----------------------------------------------------------- |
| `book-structure`         | `v2`            | Portable settings-note names and canonical index routes.    |
| `book-appearance`        | `v2`            | Portable appearance in a `panel` literal block.             |
| `navigation-sorting`     | `v1`            | Optional runtime ordering capability for Quartz navigation. |
| `exercise-fence`         | `v1`, draft `v2`            | Placement configuration for fenced `exercise` blocks.       |
| `exercise-manifest`      | `v1`            | `.exercise.yml` project metadata and export policy.         |
| `exercise-preview-limit` | `v2`            | Global settings-note property for preview-size limits.      |

`catalog.json` is the machine-readable index. Every entry points to its
specification and portable fixture corpus.

## Discovery foundation (draft)

Current-only selection adds [`book-structure/v3`](contracts/book-structure/v3/README.md)
and [`exercise-preview-limit/v3`](contracts/exercise-preview-limit/v3/README.md).
These replace filename-discovery semantics for new consumers; published v1/v2
files and older verified provider evidence remain unchanged.

The following contracts are drafts pending completed host validation and release:

| Contract                                                                             | Purpose                                                                                                                                               |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`settings-note-convention/v1`](contracts/settings-note-convention/v1/README.md)     | Discover global/local settings notes using configuration under `.obsidian`, with strict current-record validation and standalone `index.md` defaults. |
| [`property-descriptor/v1`](contracts/property-descriptor/v1/README.md)               | Declare one owner, canonical key, scope, values, permissions, and editor metadata.                                                                    |
| [`compatible-plugin-registry/v1`](contracts/compatible-plugin-registry/v1/README.md) | Review providers and installation evidence separately from the specification index.                                                                   |
| [`companion-integration/v1`](contracts/companion-integration/v1/README.md)           | Negotiate optional service ownership, drain old writers, and serialize shared filename transactions.                                                  |
| [`note-workflow/v1`](contracts/note-workflow/v1/README.md)                           | Inherit note templates and date prefixes while preserving authored timestamps.                                                                        |
| [`custom-sort-adapter/v1`](contracts/custom-sort-adapter/v1/README.md)               | Describe the sorting-spec setting and reviewed host readers while retaining SebastianMC's grammar ownership.                                          |

[`providers/registry.json`](providers/registry.json) starts with the Exerciser
preview-limit setting and its two reviewed host implementations, plus upstream
Custom File Explorer Sorting and its Quartz adapter. The sorting listing
documents the upstream source-note configuration required for index/custom names;
it makes no neutral-record or live companion API claim. The registry records
their actual read capability; it does not claim they already implement the new
settings-note reader or discovery UI. Contract-index `frontmatter` declarations
let validation check key/scope ownership without changing published semantics.

The new filename record contains only portable note names, normally in
`.obsidian/plugin-settings.json`. The settings themselves remain in the global
and local Markdown notes. Use `Vault.configDir` in Obsidian and an explicit
record-path override in Quartz for a custom configuration directory. No record
is needed for the default names. Do not migrate existing writers until known
readers support the new location; no consumer may create it simply by loading.

Install development dependencies with `npm ci`, run `npm test`, then
`npm run pack:check`. Schema validation uses a development-only dependency;
the published package still contains only specifications, JSON, fixtures, and
documentation. See [fixture conventions](fixtures/README.md).

## Using a contract

Missing a suitable contract? Use the data-only [proposal starter](templates/contract/README.md)
and [contribution guide](CONTRIBUTING.md). Plugin Toolkit can guide proposal
generation in either host's existing project. Contributor-owned repositories
remain independently maintained; a reviewed provider listing does not require
organization adoption. Template completion is not automatic approval.

Read the versioned specification and run the corresponding fixture cases
against your implementation. Declare the supported contract ID and version in
your plugin documentation or package metadata. Do not infer compatibility from
another plugin's package version.

Fork this repository to experiment with a proposal. If the result should remain
interoperable with this ecosystem, contribute it as a new version of the
existing contract or as a new contract ID. A permanently incompatible fork
should use its own namespace.

Published versions remain available even after deprecation. Consumers can
therefore upgrade deliberately instead of following a moving specification.

For a step-by-step path from an Obsidian or Quartz template, see
[Add a compatible plugin](ONBOARDING.md).

## Make a new or existing plugin compatible

The goal is a small, well-tested integration that preserves the plugin's own
product. A compatible plugin works on its own; Quartz Workspace Sync adds
optional discovery, health, and settings navigation. Implement only the
contracts the feature needs. A Quartz counterpart is optional and releases
independently.

This workflow is being exercised during the current ecosystem migration.
Draft interfaces above and the discovery UI are not a finished starter kit.
Before calling the onboarding experience ready, finish the migration, test
the released artifacts in real hosts, and publish the supported contracts and
examples. A later plugin adaptation should be a separate, explicit project.

| Starting point               | First step                                                                                                                                       | Preserve                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Original plugin              | Copy the appropriate Obsidian or Quartz starter template into a new project; choose names and IDs before connecting a remote.                    | A small standalone feature and normal host installation.                        |
| Existing plugin you maintain | Add a thin contract reader/editor around the existing feature.                                                                                   | Its ID, data, commands, settings, and update path.                              |
| Third-party fork             | Review the license, notices, current release, frontmatter grammar, and write behavior; retain upstream history and a recorded upstream revision. | Attribution, established data/key names, and a clear plan for upstream updates. |

Then follow the same route:

1. **Describe the smallest useful feature.** Separate portable note data,
   inheritable settings, host presentation, and optional runtime services.
   Reuse an existing contract when its meaning matches. For upstream-owned
   syntax, describe the adapter and supported upstream revision instead of
   inventing a second grammar. A fork need not be rebuilt from a template;
   use the template only for a new counterpart or missing tooling.
2. **Choose contracts and ownership.** Declare contract versions in
   `package.json#pluginContracts`. Add a new contract only for a real gap, with
   valid/invalid fixtures. Declare one owner for each shared setting, explicit
   scope, empty/invalid behavior, and same-key local overrides. Per-note data
   belongs in its own document contract; do not pretend it is a global/local
   settings-note property to get a catalog card.
3. **Add one small local adapter.** Resolve settings notes through the neutral
   convention and standalone `index.md`
   fallback. Keep the plugin's own controls. Write only through the owner or an
   explicit delegated edit, with read-before-write checks. No coordinator
   dependency, private-settings writes, startup record creation, or compulsory
   data migration is needed for read-only compatibility.
4. **Register only verified capabilities.** Contribute reviewed descriptors
   and providers to `providers/registry.json` when the plugin exposes portable
   settings. Include host, read/write access, supported contract version,
   install evidence, reviewed source revision, and a description of at most
   50 words. Per-note or runtime features use registry `capabilities` and
   provider `capabilityIds`, with empty `propertyIds` when there is no shared
   settings key. Keep their cards out of property ordering. Optional
   live calls need a versioned capability and must fail softly when absent.
5. **Prove compatibility with reusable fixtures.** Run the contract cases in
   the implementation's own tests, keeping a versioned local fixture snapshot
   or a pinned development-only contracts package. Tests must work outside
   this multi-repository workspace. Cover standalone operation, custom config
   directories, missing/invalid/empty values, unsupported versions, and two
   providers claiming a key. Then test each actual host, with the coordinator
   absent and present, using the release artifact rather than only source.
6. **Ship independently and keep the upgrade small.** Keep install identity
   stable for an in-place update. An independently distributed fork needs an
   explicit new-ID/coexistence/data-transfer decision; reusing upstream's ID
   must never silently replace its Community Directory entry. Preview any
   migration, keep old data until verified, release each host on its own
   schedule, and update provider evidence to the verified artifact.

An adoption is ready when a developer can identify the minimal edits, run one
documented verification entry point in their plugin, and see actionable errors
without reading coordinator internals or assembling a custom test framework.
The migration must supply maintained example integrations, reusable fixture
instructions, and clear compatibility/version errors before claiming this
experience is polished. Templates remain separate projects; adding a contract
must not force every plugin to update or coordinate package releases.

The current local reader examples are the two Exercisers, the coordinator, and
the Quartz book staging adapter. Book Settings demonstrates previewed
record writes, stale-preview rejection, current-record writes, and
rollback that preserves concurrent edits. Each keeps its own small reader and versioned fixture snapshot
under its own tests, run by `npm run check`; none imports a sibling repository
or a coordinator runtime. These are unreleased migration examples. Their
release and real-host evidence must be verified before using them as a finished
starter baseline.

### Future example: Article Navigator

[Article Navigator](https://github.com/IvanHanloth/Obsidian-Article-Navigator)
is a possible future fork, not an existing reviewed ecosystem provider. Its
documented `PreviousArticle`, `NextArticle`, and `SeeAlso` properties are
per-note navigation data, and users can configure their key names. Preserve
that behavior and review it at a pinned upstream revision before adapting it.
An organization contract would describe portable links and key mapping; any
new global/local display settings would have separate settings descriptors.
Do not rename existing data merely to satisfy the descriptor naming format.

The Obsidian implementation would keep editing and reciprocal-link ownership.
A Quartz implementation would read the same data, resolve published routes,
and render navigation without editing authored notes. Sorting remains a
separate optional service with standalone ordering. Audit the existing Quartz
sorting plugin's Article Navigation support before deciding whether a new
renderer or extraction is needed; avoid duplicate cards and competing writers.

At the 2026-10-27 review of
[upstream revision a2dc3e8](https://github.com/IvanHanloth/Obsidian-Article-Navigator/tree/a2dc3e82a678ba390f5e2e4489be6fb3a8f5da3b),
the README labeled the project MIT while the package metadata and license file
identified a different licensing basis. Recheck and resolve this documentation
mismatch before a fork. Record the actual license and required attribution;
do not guess from a README label. This example authorizes no fork, clone,
repository creation, extraction, or publication. The later trial starts only
after the ecosystem migration is tested and published and the maintainer
explicitly starts that separate task.

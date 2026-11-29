# `compatible-plugin-registry/v1` (draft)

`providers/registry.json` is the reviewed implementation/property registry.
`catalog.json` continues to index specifications, not installed plugins. The
registry is data only; shipping it does not claim that consumers implement
these draft discovery contracts.

`registryVersion` versions this transport independently of plugin packages.
`revision` and `publishedOn` identify a snapshot. Each `properties` entry follows
`property-descriptor/v1`. Each provider has a unique ID, explicit host, owner
contract/version, supported property IDs, repository, exact reviewed package
version and source revision, and dated verification evidence. The catalog
validator resolves every reference and rejects duplicate keys/owners, unknown
contracts, unsupported scopes, invalid defaults, and unreviewed install data.

Plugins without a settings-note key use optional `capabilities` descriptors
with `id`, `name`, a plain-text `description` of at most 50 words, `owner`
contract/version, and `kind` (`per-note` or `runtime`). Providers reference
these through `capabilityIds`; their `propertyIds` may be empty. Every provider
must reference at least one property or capability, and every descriptor must
have a reviewed provider implementing its exact owner contract. Descriptor IDs
are unique across both lists. Runtime descriptors require a runtime-capability
contract; per-note descriptors require a document contract. An empty
`properties` list is valid for a capabilities-only registry.

These cards have install/status/documentation actions but no settings-note
order or default-insertion action. Per-note keys and configurable mappings
remain in the document contract. A runtime listing does not establish a live
API connection or grant write permission; negotiate that separately.

The initial snapshot contains only the Exerciser preview-limit setting. Its
providers implement `exercise-preview-limit/v2`; this is not a claim that they
already read `settings-note-convention/v1`. Evidence distinguishes source
support from release availability. Verify the relevant release before telling
users an update contains new behavior.

## Review and installation

Organization and third-party providers use the same review gate. A repository
name or self-claim does not establish a host or compatibility. Evidence links
to the reviewed source revision, identifies the asserted behavior, and records
the review date. `classification` is attribution, not a trust bypass.

Installation is one of these fixed data shapes:

- `obsidian-community`: an ID verified against Obsidian's Community Directory,
  with a verification URL/date. Consumers open Obsidian's own install page.
- `quartz-github`: a verified `github:owner/repository` source matching the
  provider repository, plus a verification URL/date. Consumers may render the
  documented add command and YAML enablement; they never execute it.
- `documentation`: an HTTPS documentation URL when a verified install method
  is unavailable. Do not fabricate an ID or command.

Verification URLs must use HTTPS on `github.com`, `raw.githubusercontent.com`,
`docs.obsidian.md`, or `help.obsidian.md`. Repository URLs are canonical GitHub
repository URLs; install verification must point to the provider's pinned
revision (or the Community Directory for an Obsidian ID). Source evidence must
include at least one link to that pinned provider revision. No credentials,
URL ports, machine paths, shell fragments, remote code, or command templates
are allowed. A third-party repository is welcome when reviewed with the same
evidence; this format does not take ownership of its grammar.

## Truthful discovery

Derive `available in` from reviewed providers for that property, yielding only
Obsidian, Quartz, or Obsidian and Quartz. Installed, enabled, configured,
available, and unknown are separate states established by host adapters, not
by this registry. A provider listing is not evidence of local installation.
Multiple providers of a key require an explicit active-provider selection per
host before writes. Registry order never creates a frontmatter property.

Describe each setting with at most 50 whitespace-separated words of plain
text. Invalid descriptions reject the snapshot; consumers may summarize valid
copy further. Known keys in the wrong note scope or with malformed values do
not become valid managed settings merely because their names are cataloged.

## Transport boundary

A future consumer bundles a reviewed offline snapshot. Online refresh is an
explicit user action fetching JSON from the public contracts repository. Limit
the UTF-8 response to 256 KiB before parsing; reject unsupported schema/version,
invalid cross-references, invalid URLs, and duplicate object keys. Validate the
entire candidate before replacing the last good snapshot; retain that snapshot
on failure and label its source/revision/date. No request at startup by default.
Send no vault paths, settings, or Quartz project link. Refresh never executes
code, installs or updates plugins, or reads/writes their private settings.

Package and source evidence can become stale. Display reviewed version/date,
and treat an unreviewed installed version as unverified rather than inferring
compatibility or silently dropping the property owner. A versioned runtime
capability handshake is separate future work, not implied by this data file.

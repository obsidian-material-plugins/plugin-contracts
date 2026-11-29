# Plugin contracts repository

## Purpose

This repository is the canonical, runtime-independent catalog of contracts
shared by plugins in the `obsidian-material-plugins` organization. It contains
specifications, schemas where useful, and portable fixtures. It must not become
a shared runtime library or a coordinated package-release mechanism.

## Versioning

- Contract IDs and version directories are immutable once published.
- Add a new `vN` directory for a breaking semantic change.
- Additive clarifications may update an unpublished version; after publication,
  prefer a new version whenever a consumer could interpret the change
  differently.
- Never delete a published version. Mark it `deprecated` or `retired` in
  `catalog.json` and point to its replacement.
- Package versions describe delivery of the catalog. They do not replace the
  independent versions of the contracts inside it.
- `draft` entries are proposals, not claims of consumer or release support.
  Published version directories remain immutable even if marked draft.

## Boundaries

- Keep fixtures host-neutral and free of machine paths, private vault content,
  credentials, and implementation-specific runtime objects.
- Reference upstream-owned grammars instead of copying or renaming them as an
  organization contract.
- A plugin may implement only the contracts it needs and release independently.
- Forks are welcome for proposals and experiments. A permanent incompatible
  fork must use a distinct contract namespace and must not claim compatibility
  with the original contract.
- Keep reviewed implementations in `providers/registry.json`, separate from
  the specification index. Verify hosts, key/scope ownership, read/write access,
  installation methods, and pinned source evidence; never infer compatibility
  from a repository name or package version. Use documentation when installation
  is unverified. Descriptions are plain text with at most 50 words.
- Per-note/runtime providers without shared settings use registry `capabilities`
  and provider `capabilityIds`, never dummy settings. Require the exact owner
  contract and matching document/runtime kind; a listing grants no live API.
- The neutral note-convention record belongs in the vault configuration
  directory (`Vault.configDir`, normally `.obsidian`), contains only portable
  names, and requires reader-first migration. Do not write it on load.
- Run `npm ci`, `npm test`, and `npm run pack:check` before publishing changes.
  Keep schema validation dependencies development-only and exclude validation
  scripts from the package; this repository must not become shared runtime code.

Owned property descriptors in `providers/owned-properties.json` describe book
and workflow settings independently of public provider installation evidence.
Validate them against the catalog/schema. Keep unpublished provider review drafts
separate; do not fabricate pinned source URLs for uninitialized local projects.

## Contributor intake and toolkit templates

`templates/contract/` is the authoritative data-only proposal starter. Coordinate
changes with Plugin Toolkit's explicit hashed template snapshot; never make
ordinary consumers depend on sibling checkouts. See `CONTRIBUTING.md`.
Contributors retain ownership/maintenance; apply identical provider evidence
requirements to external and organization implementations. Draft contract PRs
may precede releases; installable listings require every claimed host's evidence.

Maintain the trusted `workflow_run` intake separately from untrusted PR CI.
Never check out or execute PR code/artifacts in a privileged job. Close only
deterministically malformed ready new-contract proposals, explain repairs, and
recheck the current head/base. Leave drafts, infrastructure errors and unrelated
maintenance for normal review. No automatic semantic/security approval.
Package only data/templates/docs; exclude all validation/closure code and agent
instructions. Test auto-closure decisions with mocked API calls; live public
comments/closure require authorization and are not local verification.

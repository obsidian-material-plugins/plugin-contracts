# Contribute a contract or provider

Contributors can own and maintain their Obsidian/Quartz repositories. Review
requirements are the same for organization and external providers. Organization
membership is not a security guarantee or a prerequisite for interoperability.

## New contract

Reuse a matching contract first. Otherwise use `templates/contract/`, directly
or through Plugin Toolkit's proposal assistant. Include:

1. `contracts/CONTRACT/vVERSION/README.md`, with actual semantics, ownership,
   keys/scopes, defaults, missing/invalid behaviour, upstream mappings and
   independent host responsibilities.
2. `fixtures/CONTRACT/vVERSION/cases.json`, with matching identity, unique case
   IDs, explicit boolean validity, inputs, and meaningful valid/invalid examples.
3. `proposals/CONTRACT-vVERSION.json`, matching `proposal.schema.json` in the
   template directory. Provide one implementation repository per claimed host.
4. A matching draft version in `catalog.json`. Merge the entry; do not replace
   the catalog or modify immutable published version directories.

Use `.github/PULL_REQUEST_TEMPLATE/contract.md` or the generated MR body. A
GitLab template is available for mirrors; the canonical submission is a GitHub
pull request. Run `npm ci`, `npm test`, and `npm run pack:check`.

Keep incomplete work in draft. The intake workflow leaves draft PRs alone.
Once ready, a malformed new-contract proposal is closed automatically with
reasons and repair/reopen instructions. It checks required metadata, identity,
repository URLs, placeholders, personal paths, fixtures and matching draft
catalog entries. Ordinary documentation/code maintenance is outside this
automatic closure scope. It does not evaluate whether the proposed semantics
are useful or whether an implementation is safe.

Infrastructure failures and failed build jobs alone never cause closure. A
corrected/stale head is rechecked before any closure. Fix the files and reopen,
or ask maintainers to run the intake manually. CI approval for first-time fork
contributors may be required by repository settings.

The intake uses trusted default-branch code after the ordinary CI workflow. It
fetches proposed files as bounded data through GitHub, never checks out a PR,
executes its scripts or consumes CI artifacts. Automatic closure is deployed
only after the workflow reaches the default branch and GitHub permits the job.
No GitLab auto-close service is claimed by supplying an MR template.

## Provider listing

Specification proposals can precede releases. An installable provider listing
requires a separate compatibility review of exact published source/releases for
every claimed host. A paired listing verifies both hosts; single-host plugins
do not need a dummy counterpart. Use the reviewed provider schema and include
dated installation/source evidence. If installation is unverified, supply a
documentation link rather than an invented ID or command.

For Obsidian, verify the actual implementation's Community Directory entry and
release review; upstream approval does not cover a fork. For Quartz, verify
fixtures, actual host builds and exact source/installation revision. Neither
successful tests nor the contract itself guarantees that code is harmless.
New versions do not automatically inherit an earlier compatibility review.

Provider cards distinguish maintainer attribution, host and reviewed version/date
from installed/enabled/configured/watch state. External Quartz installations
should explain that users must review the repository and dependencies.
Discovery opens documented installation guidance; it does not execute arbitrary
commands or grant writes. Contributor maintenance remains with the contributor.

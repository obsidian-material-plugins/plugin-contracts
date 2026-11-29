# `note-workflow/v1` (draft)

This document contract covers inherited Markdown-note creation. It does not
require a coordinator, book renderer, or synchronized package release.
Resolve settings notes using only `settings-note-convention/v1`, with documented
`index.md` defaults when absent. Never create records or defaults on load.

## Current settings

- `template-date-format`: global nonempty format string, default `DD.MM.YYYY`.
  Readers must validate the actual formatter grammar; schema shape alone is not
  proof that a date format is supported. Invalid authored values are reported,
  retained, and use the read fallback without triggering filename migration.
- `add-date-to-new-notes`: global/local boolean, replace inheritance under the
  same canonical key. Missing local values inherit; missing global values read
  as `false`. Invalid local values report an issue and pause the affected prefix
  action, rather than silently converting a string/number to a boolean.
- `new-note-template`: global/local string. Missing local values inherit; an
  empty string deliberately blocks inheritance. Nonempty values are a canonical
  Obsidian wikilink to a Markdown note. Missing global values read as empty.

Only the canonical keys above affect workflow behavior. Other authored keys
remain untouched and do not act as aliases. Local notes stay sparse.

One active provider per host owns workflow writes. Default insertion is global
and explicitly reviewed, with separate automatic completion off by default.
Ordering/position actions never insert defaults, even with automation enabled.
A coordinator may edit on behalf of an owner only through
explicit negotiated delegation. No per-note metadata key becomes a settings
key merely to appear in discovery.

## Creation and timestamps

Run one new-note transaction: resolve inherited settings, choose/edit the title
and date prefix, seed missing timestamps, apply a Markdown template, then issue
one qualifying sorting refresh. Re-read before each mutation and preserve
concurrent authored values. Templates never import timestamp fields and never
replace existing frontmatter or note body. Fill a folder-note `title` only once
on creation if absent; later edits and deliberate removal remain authored.
Settings notes never receive an ordinary note's date prefix or inherited
template, and filename-date synchronization never renames or derives timestamps
from their selected filenames. This preserves the configuration paths themselves.

Frontmatter Date Manager owns ongoing updates to its configured timestamp keys.
The workflow may seed missing keys once at creation, using the configured keys
and formatter. A parseable filename may supply the creation date at that point.
It must not replace a value already supplied by the user or another writer.

For later filename-date synchronization, a provider may replace only the exact
creation value it can prove it previously wrote. Persist that provenance using
the provider's own configuration, not authored note metadata or a new shared
settings key. Track renames; an external/user edit relinquishes ownership.
An unowned/conflicting timestamp during startup is retained. Correcting such
existing timestamps requires an explicit path/value preview and Apply. Do not
fight Date Manager through background listeners.

Default keys/formats without Date Manager are `created`, `updated`, and the
implementation's documented ISO-style fallback. Selective sorting refreshes
follow new initialized notes, a qualifying workflow-owned creation-date change,
authored creation-date changes, or the first body text. Ordinary body edits and
`updated`-only changes do not trigger refresh.

## Automatic filename dates and ownership

A valid established global date-format change automatically renames existing
matching dated filenames in one batch; no mandatory Preview/Apply. Do not run a
batch from missing, invalid or fallback values. Explain scope, leave collision
targets unchanged and report failed paths and retry/recovery truthfully. Preserve
timestamp ownership and coalesce qualifying sorting refreshes after the batch.

Inherited Note Workflow owns this implementation. QWS has no substitute engine
or duplicate unique-note command. Missing/disabled/incompatible providers get
status and settings/install navigation through `companion-integration/v1`.
Test standalone operation, both startup orders, stop/drain failures, timestamps
changed by other writers and later disable without activating another writer.

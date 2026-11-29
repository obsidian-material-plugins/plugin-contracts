# `companion-integration/v1` (draft)

This optional runtime contract coordinates service ownership between an Obsidian
companion and a control pane. Package versions do not negotiate this API. Both
remain useful alone; discovery may use the reviewed registry without live calls.

An enabled companion exposes a public `compatiblePluginApi` object with
`apiVersion: 1`, its stable `pluginId`, an explicit list of implemented contract
references, and the services it offers. Initial services are `book-appearance`,
`book-naming`, and `note-workflow`. `note-workflow` includes creation, inherited
templates/date prefixes, filename-date synchronization, initial folder titles,
the unique-note action, and selective ordering refreshes. Splitting these
listeners between owners is unsupported.

The live API supplies `getStatus()`, `startServices()`, `stopServices()`, and
`openSettings()`. Validate the exact API version, identity, declarations, callable
methods, service list, and returned status before using it. Unknown/missing,
disabled, malformed, throwing, or version-mismatched APIs fail softly with a
visible state. A known enabled competing writer with an unsupported API is a
conflict: pause overlapping writers until the conflict is resolved.
Do not call methods while probing an incompatible API.

API declarations are own data properties, without getters. The offered services
must exactly match the claim; partial adoption of an inseparable service bundle
is unsupported. Every provider declares `companion-integration/v1`, plus
`book-appearance/v2` for appearance, `settings-note-convention/v1` for naming,
and `note-workflow/v1` for workflow services as applicable.

The canonical unique-note action belongs to Inherited Note Workflow. QWS offers
navigation to that owner, without a second command or a substitute implementation.
There is no generic callback or private-settings writer.

## Handoff

The coordinator exposes its own `compatiblePluginCoordinatorApi` at API version

1. A companion asks it to adopt the companion API before starting listeners.
   If the coordinator is absent/disabled, the companion starts standalone. When a
   coordinator starts later, it discovers already-active companions without starting
   domain listeners of its own. Never start two writers and reconcile afterward.

The coordinator API has `apiVersion: 1`, `adopt(api, pluginId, services)`, and
`release(api)`. Adoption returns `{state: "companion" | "missing" | "disabled" |
"incompatible" | "conflict", message: string}`. A successful result identifies the
named feature owner. Release returns whether that exact instance relinquished its
claim. Its public window slot at
`Symbol.for("obsidian-material-plugins:companion-integration:v1")` contains
`{apiVersion: 1, api, draining?: Promise<void>}`. Publish before initialization;
on unload publish the complete pending coordinator/ownership drain promise synchronously. A
companion or replacement coordinator waits for that fence before deciding that
no coordinator exists. Clear only a successfully drained slot still owned by
that instance. Retain a rejected fence as a visible conflict. This closes the
gap between synchronous host unload and asynchronous write completion.

Serialize ownership changes. For a compatible enabled provider, suspend and
drain the old service before calling the replacement's `startServices()`. Confirm
its status before committing ownership. Failed startup calls `stopServices()`
and confirms suspension before another selected provider may start. If shutdown cannot be
confirmed, keep both sides suspended/conflicted; never resume a second writer
on an ambiguous failure. A stale completion or release cannot revoke a newer
claim. Repeated adoption of the same active instance is idempotent.

On companion disable/unload, stop/drain its writes before relinquishing its
claim. An absent companion leaves its feature missing or disabled; the coordinator
never resumes a domain fallback. If the coordinator unloads, an active companion continues
standalone. No integration writes another plugin's private settings.

Multiple providers for a writable contract require explicit per-host provider
selection; order of registration is not a selection. Report every contender and
pause central writes while selection or ownership is ambiguous.

## Shared filename transactions

Independent settings-note writers also coordinate while a naming owner renames
settings notes. The window slot at
`Symbol.for("obsidian-material-plugins:settings-note-writes:v1")` contains a
versioned transaction gate with `apiVersion: 1`, a nonnegative integer `epoch`,
`write(operation, token?)`, and `migrate(operation)`. Consumers ship their own
small implementation; this contract package exports no runtime.

Ordinary writes may run together. A write receives an opaque token that permits
its nested work to finish after a migration has queued. A migration blocks new
writes immediately, drains existing writes, then runs exclusively. Increment the
reader epoch on completion, including rollback/failure, and release queued work.
Readers refresh the applied record before their next write after an epoch change.
Never await a new write permit from inside an exclusive migration; its own
transaction performs the previewed record/note mutations directly. Malformed or
incompatible gate objects pause writes. The gate operates without a coordinator.

## Status and fixtures

QWS owns coordination, not book appearance/naming or note creation. Owner status
distinguishes missing, disabled, incompatible and conflict from active runtime
ownership. Catalog membership is separate evidence and grants no live API.
Ownership does not transfer private settings or provenance. No automatic
installation, enablement, publication or package version matching is included.

The portable fixtures describe required transitions. Consumers must implement
them in their own tests, including draining pending writes, startup in either
order, failed stop/start, stale claims and complete standalone operation.

## Optional book diagnostics

A book owner may declare `capabilities: { bookHealth: 1 }` and
`readBookHealth(): Array<{ id: string; label: string; detail: string; status:
"ok" | "warning" | "error" }>`. This is read-only and useful in standalone
Book Settings settings. A coordinator calls it only on the active book owner,
validates bounded unique entries, and aggregates copied results. Missing support
shows diagnostics unavailable with owner navigation; malformed/throwing support shows an
unavailable-provider warning. Never infer this capability from a package version.

# `exercise-preview-limit/v3` (draft)

The global note selected by `settings-note-convention/v1` may define
`exercise-preview-size-limit`. Missing convention records use root `index.md`;
invalid or unsupported current records report selection unavailable. Never use
another record or silently select a different note. This property is global-only.

The value is a positive byte count or a positive decimal number followed by
`KB`, `MB`, or `GB` (case-insensitive), using powers of 1024. Floor the resolved
byte count. Missing, non-positive, non-finite, malformed and unsupported values
use the consumer's documented fallback; Exerciser uses 50 MiB. The UI identifies
the fallback and its source. A manifest-level per-exercise bypass is separate.
This changes filename discovery from v2, while retaining its value semantics.

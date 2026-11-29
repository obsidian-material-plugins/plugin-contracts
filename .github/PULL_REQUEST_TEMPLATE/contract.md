## Contract proposal

Use the versioned starter in `templates/contract/`, or generate a proposal with
Plugin Toolkit. Include `proposals/CONTRACT-vVERSION.json`, specification,
valid/invalid fixtures and the matching catalog entry.

- Contract ID/version:
- Summary and existing-contract gap:
- Claimed hosts:
- Contributor-owned implementation repositories:
- Upstream revision, attribution and integration/coexistence approach:

## Review checklist

- [ ] Ownership, keys, scope, defaults, invalid values and inheritance defined.
- [ ] Per-note data and settings are distinguished; upstream grammar preserved.
- [ ] Meaningful valid/invalid fixtures; no TODO or unexpanded placeholders.
- [ ] `npm ci`, `npm test`, `npm run pack:check` pass.
- [ ] Specification-only draft, OR exact reviewed releases for all listed hosts.

Keep incomplete proposals in draft. Ready malformed new-contract proposals may
be closed automatically with repair instructions. Passing checks does not
approve semantics, security or installation. Contributors retain maintenance.

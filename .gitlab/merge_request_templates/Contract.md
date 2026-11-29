## Contract proposal

Use `templates/contract/merge-request.md.tpl` via Plugin Toolkit, or complete
the equivalent checklist in `.github/PULL_REQUEST_TEMPLATE/contract.md`.

- Contract ID/version and reason an existing contract does not fit:
- Claimed hosts and contributor-owned implementation repositories:
- Ownership, scopes, defaults, invalid values and upstream compatibility:
- Valid/invalid fixtures and verification results:

- [ ] No TODO markers or unexpanded placeholders remain.
- [ ] Specification-only proposal, OR reviewed release evidence for each host.
- [ ] `npm ci`, `npm test`, `npm run pack:check` pass.

The canonical contracts repository accepts GitHub pull requests. This template
is portable to GitLab mirrors; no GitLab auto-close service is deployed here.

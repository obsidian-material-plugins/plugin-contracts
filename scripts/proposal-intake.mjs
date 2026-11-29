// Trusted repository maintenance only. Never import or execute submitted code.
import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const schema = JSON.parse(await fs.readFile(new URL("../templates/contract/proposal.schema.json", import.meta.url), "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
const unfinished = text => /\bTODO\b|\bREPLACE_ME\b|\{\{[^}]+\}\}/i.test(text);
const personalPath = text => /[A-Z]:[\\/](?:Users|Documents and Settings)[\\/]|\/(?:Users|home)\/[A-Za-z0-9_.-]+\//i.test(text);

export async function inspectContractProposal(changedFiles, read) {
  const errors = [];
  const specifications = changedFiles.filter(f => f.status === "added" && /^contracts\/[a-z0-9-]+\/v[1-9][0-9]*\/README\.md$/.test(f.filename));
  const packets = changedFiles.filter(f => f.status === "added" && /^proposals\/.*\.json$/.test(f.filename));
  if (!specifications.length && !packets.length) return { applicable: false, errors };
  const expectedPackets = new Set();
  async function text(relative) {
    const result = await read(relative);
    if (result === null) { errors.push(`Missing required file: ${relative}`); return null; }
    if (Buffer.byteLength(result, "utf8") > 256 * 1024) { errors.push(`File exceeds 256 KiB: ${relative}`); return null; }
    return result;
  }
  async function json(relative) {
    const value = await text(relative);
    if (value === null) return null;
    try { return JSON.parse(value); }
    catch { errors.push(`Invalid JSON: ${relative}`); return null; }
  }
  let catalog = await json("catalog.json");
  if (!catalog || catalog.catalogVersion !== 1 || !Array.isArray(catalog.contracts)) {
    errors.push("catalog.json must contain catalogVersion 1 and a contracts array.");
    catalog = null;
  }
  for (const file of specifications) {
    const [, id, number] = file.filename.match(/^contracts\/([^/]+)\/v([1-9][0-9]*)\/README\.md$/);
    const version = Number(number);
    const packetPath = `proposals/${id}-v${version}.json`;
    expectedPackets.add(packetPath);
    const packet = await json(packetPath);
    if (!packet) continue;
    if (!validate(packet)) { errors.push(`Proposal metadata does not match the template schema: ${packetPath}`); continue; }
    if (packet.contractId !== id || packet.contractVersion !== version || packet.specification !== file.filename || packet.fixtures !== `fixtures/${id}/v${version}/cases.json`) { errors.push(`Proposal identity or paths disagree: ${packetPath}`); continue; }
    if (Object.keys(packet.repositories).length !== packet.hosts.length || packet.hosts.some(h => !packet.repositories[h])) errors.push(`Supply exactly one implementation repository per claimed host: ${packetPath}`);
    if (unfinished(JSON.stringify(packet)) || personalPath(JSON.stringify(packet))) errors.push(`Remove unfinished fields or personal paths: ${packetPath}`);
    const specification = await text(packet.specification);
    if (specification !== null && (!specification.trim() || unfinished(specification) || personalPath(specification))) errors.push(`Complete the specification and remove personal paths: ${packet.specification}`);
    const corpus = await json(packet.fixtures);
    if (corpus) {
      const cases = corpus.cases;
      if (corpus.contract !== `${id}/v${version}` || !Array.isArray(cases) || !cases.some(c => c?.valid === true) || !cases.some(c => c?.valid === false)) errors.push(`Require matching identity and valid/invalid cases: ${packet.fixtures}`);
      else if (new Set(cases.map(c => c?.id)).size !== cases.length || cases.some(c => !c || typeof c.id !== "string" || !c.id || typeof c.valid !== "boolean" || !("input" in c))) errors.push(`Fixtures need unique IDs, boolean validity and input: ${packet.fixtures}`);
      if (unfinished(JSON.stringify(corpus)) || personalPath(JSON.stringify(corpus))) errors.push(`Replace fixture placeholders and personal paths: ${packet.fixtures}`);
    }
    const contract = catalog?.contracts?.find(c => c.id === id);
    const entry = contract?.versions?.find(v => v.version === version);
    if (contract?.kind !== packet.kind || entry?.status !== "draft" || entry?.specification !== packet.specification || entry?.fixtures !== packet.fixtures) errors.push(`Add the matching draft entry to catalog.json: ${id}/v${version}`);
  }
  for (const packet of packets) if (!expectedPackets.has(packet.filename)) errors.push("A new proposal metadata file must accompany its matching new version specification.");
  return { applicable: true, errors };
}

export function rejectionBody(errors) {
  return [
    "<!-- material-plugins-contract-intake -->",
    "This ready contract proposal was closed automatically because required proposal data is incomplete or invalid:",
    "", ...errors.slice(0, 20).map(e => `- ${e}`), "",
    "Use `templates/contract/` or Plugin Toolkit, replace placeholders, add meaningful fixtures and merge the matching draft catalog entry. Fix the files and reopen this pull request. Keep it in draft while working.",
    "", "This is a structural intake result, not a finding that the contribution is malicious. A passing intake still requires semantic and implementation review. Infrastructure errors do not trigger closure."
  ].join("\n");
}

export async function runIntake({ request, repository, number, expectedSha }) {
  const pull = await request(`/repos/${repository}/pulls/${number}`);
  if (pull.state !== "open" || pull.draft || (expectedSha && pull.head.sha !== expectedSha)) return "skipped";
  const changed = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await request(`/repos/${repository}/pulls/${number}/files?per_page=100&page=${page}`);
    changed.push(...batch);
    if (batch.length < 100) break;
    if (page === 10) throw new Error("Large contribution requires manual intake; no automatic closure.");
  }
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(pull.head.repo.full_name) || !/^[a-f0-9]{40}$/.test(pull.head.sha)) throw new Error("Unexpected GitHub source identity; no automatic closure.");
  const read = async filename => {
    const encoded = filename.split("/").map(encodeURIComponent).join("/");
    const data = await request(`/repos/${pull.head.repo.full_name}/contents/${encoded}?ref=${pull.head.sha}`, undefined, true);
    if (data === null) return null;
    if (data.type !== "file" || data.encoding !== "base64" || data.size > 256 * 1024) throw new Error("Unsupported file transport requires manual intake; no automatic closure.");
    return Buffer.from(data.content, "base64").toString("utf8");
  };
  const result = await inspectContractProposal(changed, read);
  if (!result.applicable || !result.errors.length) return result.applicable ? "structurally-valid" : "not-applicable";
  // A stale CI run must not close a corrected or rebased proposal.
  const fresh = await request(`/repos/${repository}/pulls/${number}`);
  if (fresh.state !== "open" || fresh.draft || fresh.head.sha !== pull.head.sha || fresh.base.sha !== pull.base.sha) return "skipped-stale";
  await request(`/repos/${repository}/issues/${number}/comments`, { method: "POST", body: { body: rejectionBody(result.errors) } });
  // Recheck once more after posting; avoid closing after a concurrent correction.
  const beforeClose = await request(`/repos/${repository}/pulls/${number}`);
  if (beforeClose.state !== "open" || beforeClose.draft || beforeClose.head.sha !== pull.head.sha || beforeClose.base.sha !== pull.base.sha) return "skipped-stale";
  await request(`/repos/${repository}/pulls/${number}`, { method: "PATCH", body: { state: "closed" } });
  return "closed-incomplete";
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN;
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository ?? "") || !token) throw new Error("Run this trusted maintenance script in GitHub Actions.");
  const event = JSON.parse(await fs.readFile(process.env.GITHUB_EVENT_PATH, "utf8"));
  const request = async (relative, options = {}, missingAllowed = false) => {
    const response = await fetch(`https://api.github.com${relative}`, {
      method: options.method ?? "GET", redirect: "error", signal: AbortSignal.timeout(30000),
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    if (missingAllowed && response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub request failed (${response.status}); no automatic closure on infrastructure failure.`);
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > 2 * 1024 * 1024) throw new Error("Oversized API response; manual intake required.");
    return JSON.parse(Buffer.from(buffer).toString("utf8"));
  };
  let candidates = [];
  if (event.workflow_run?.event === "pull_request") {
    const sha = event.workflow_run.head_sha;
    if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error("Unexpected workflow source.");
    // Server-side PR metadata only. Do not consume artifacts from the CI run.
    for (let page = 1; page <= 10; page++) {
      const batch = await request(`/repos/${repository}/pulls?state=open&per_page=100&page=${page}`);
      candidates.push(...batch.filter(p => p.head.sha === sha).map(p => ({ number: p.number, expectedSha: sha })));
      if (batch.length < 100) break;
    }
  } else if (event.inputs?.pull_request && /^[1-9][0-9]*$/.test(event.inputs.pull_request)) candidates = [{ number: Number(event.inputs.pull_request) }];
  for (const candidate of candidates) console.log(await runIntake({ request, repository, ...candidate }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

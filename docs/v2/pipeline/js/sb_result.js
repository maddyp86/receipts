// ===================================================================
// v2 PIPELINE: SPONSORSHIPS AND BILLS, the Result node. Replaces the generic
// Result that build.py's tail() gives every other workflow.
//
// History: published to n8n by hand on 17 Oct 2026 (ingest run 107) with a
// 3-day grace for bill files that 404 just after introduction, and brought into
// the repo verbatim on 4 Nov 2026. On 13 Dec 2026 that grace moved into Build
// Bills (js/sb_build.js, PENDING_DAYS, now 7 calendar days) so the run row in
// core.ingest_runs and the alert agree: before, Close Run marked a run
// 'failed' that this node then let through (runs 392, 397, 409), and a 4-day
// lag on S.Res. 986/987 failed run 402 (execution 15473). This node now only
// reports, like the generic Result, and keeps the per-bill list under
// bills_not_yet_published so it no longer overwrites the congress-level
// not_yet_published from List Bill Files.
// ===================================================================
// One summary back to the caller. A run with errors fails here, AFTER
// writing what it could, so the failure email goes out.
const r = $('Report').first().json;
let runId = null;
try { runId = $('Close Run').first().json.run_id; } catch (e) { runId = null; }
const out = Object.assign({}, r.summary, { changes: r.changes, ingest_run_id: runId });
const errs = r.summary.errors || [];
if (errs.length && !r.dry_run) throw new Error('[' + $workflow.name + '] ' + errs.join('; ') + (runId ? ' (ingest run ' + runId + ')' : ''));
return [{ json: out }];

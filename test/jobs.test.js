import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";
import { findJob, loadJobs, searchJobs } from "../lib/jobs.js";

test("loads the jobs file", async () => {
  const jobs = await loadJobs();
  assert.ok(jobs.length >= 8);
  assert.ok(jobs.every((j) => j.id && j.title));
});

test("search matches title, company and place, ignoring case", async () => {
  const jobs = await loadJobs();
  assert.deepEqual(searchJobs(jobs, "intern").length, jobs.length);
  assert.deepEqual(searchJobs(jobs, "REMOTE").map((j) => j.id), ["j1", "j3", "j6", "j8"]);
  assert.deepEqual(searchJobs(jobs, "kosha").map((j) => j.id), ["j4"]);
  assert.equal(searchJobs(jobs, "").length, jobs.length);
});

test("findJob returns null for an unknown id", async () => {
  const jobs = await loadJobs();
  assert.equal(findJob(jobs, "j2").company, "Kite Learning");
  assert.equal(findJob(jobs, "nope"), null);
});

test("saved jobs API persists, deduplicates, removes and reports unknown ids", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "job-board-"));
  const savedPath = join(dir, "saved.json");
  const previous = process.env.SAVED_JOBS_PATH;
  process.env.SAVED_JOBS_PATH = savedPath;
  const server = createApp().listen(0);
  t.after(async () => {
    server.close();
    if (previous === undefined) delete process.env.SAVED_JOBS_PATH;
    else process.env.SAVED_JOBS_PATH = previous;
    await rm(dir, { recursive: true, force: true });
  });
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const getSaved = () => fetch(`${base}/api/saved`).then((res) => res.json());

  assert.deepEqual(await getSaved(), []);
  for (let i = 0; i < 2; i++) {
    const response = await fetch(`${base}/api/saved`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "j2" }) });
    assert.equal(response.status, 200);
  }
  assert.deepEqual((await getSaved()).map((job) => job.id), ["j2"]);
  assert.deepEqual(JSON.parse(await readFile(savedPath, "utf8")), ["j2"]);

  const unknown = await fetch(`${base}/api/saved`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: "missing" }) });
  assert.equal(unknown.status, 404);
  assert.match((await unknown.json()).error, /Unknown job id/);

  const removed = await fetch(`${base}/api/saved/j2`, { method: "DELETE" });
  assert.equal(removed.status, 200);
  assert.deepEqual(await getSaved(), []);
});

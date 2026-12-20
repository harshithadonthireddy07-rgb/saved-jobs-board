// Reading and filtering the jobs. Pure functions, so they are easy to test.
import { readFile, writeFile } from "node:fs/promises";

export async function loadJobs(path = new URL("../jobs.json", import.meta.url)) {
  const raw = await readFile(path, "utf8");
  return JSON.parse(raw);
}

/** Jobs whose title, company or location contains the search words. */
export function searchJobs(jobs, query) {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return jobs;
  return jobs.filter((j) => [j.title, j.company, j.location].some((f) => String(f).toLowerCase().includes(q)));
}

export function findJob(jobs, id) {
  return jobs.find((j) => j.id === id) ?? null;
}

const SAVED_PATH = process.env.SAVED_JOBS_PATH ?? new URL("../saved.json", import.meta.url);

export async function loadSaved(path = SAVED_PATH) {
  try {
    const raw = await readFile(path, "utf8");
    const saved = JSON.parse(raw);
    return Array.isArray(saved) ? saved : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function saveJob(id, path = SAVED_PATH) {
  const jobs = await loadJobs();
  if (!findJob(jobs, id)) return false;
  const saved = await loadSaved(path);
  if (!saved.includes(id)) {
    saved.push(id);
    await writeFile(path, `${JSON.stringify(saved, null, 2)}\n`);
  }
  return true;
}

export async function removeSavedJob(id, path = SAVED_PATH) {
  const saved = await loadSaved(path);
  const next = saved.filter((savedId) => savedId !== id);
  if (next.length !== saved.length) await writeFile(path, `${JSON.stringify(next, null, 2)}\n`);
}

const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved");

async function request(path, options) {
  const res = await fetch(path, options);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || "Request failed");
  return body;
}

function renderJob(job, saved = false) {
  const li = document.createElement("li");
  const details = document.createElement("span");
  details.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month. `;
  const button = document.createElement("button");
  button.textContent = saved ? "Remove" : "Save";
  button.addEventListener("click", async () => {
    try {
      await request(saved ? `/api/saved/${encodeURIComponent(job.id)}` : "/api/saved", saved
        ? { method: "DELETE" }
        : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jobId: job.id }) });
      await Promise.all([show(search.value), showSaved()]);
    } catch (err) { alert(err.message); }
  });
  li.append(details, button);
  return li;
}

async function show(query = "") {
  const jobs = await request(`/api/jobs?q=${encodeURIComponent(query)}`);
  list.innerHTML = "";
  for (const job of jobs) list.append(renderJob(job));
}

async function showSaved() {
  const jobs = await request("/api/saved");
  savedList.innerHTML = "";
  for (const job of jobs) savedList.append(renderJob(job, true));
  if (!jobs.length) savedList.textContent = "No saved jobs yet.";
}

search.addEventListener("input", () => show(search.value));
show();
showSaved();

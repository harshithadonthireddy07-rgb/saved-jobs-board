# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Your task

See the work sample brief on insiderOne: add saved jobs (save, list, remove),
with tests, and add a short section to this README about what you built.

## Saved jobs feature

Each job has a Save button, and the Saved jobs section lists saved postings with
a Remove button. `POST /api/saved` accepts `{ "jobId": "j1" }`,
`GET /api/saved` returns the saved job objects, and
`DELETE /api/saved/:jobId` removes a saved job. The server stores job IDs in
`saved.json`, so saves persist across page reloads. Saving the same job twice
keeps one entry; saving an unknown job returns a clear 404 JSON error.

Run `npm start` and open http://localhost:3000. Run `npm test` for the built-in
Node test suite, including API coverage for persistence, duplicate saves,
removal, and unknown IDs.

I kept the saved file as a small array of IDs: it avoids duplicating job data,
and the existing jobs file remains the source of truth. With more time, I would
add accessible status messages in the page and handle simultaneous writes
explicitly.

## Tool use

An AI coding assistant helped implement the saved jobs API, page controls, and tests, and helped update this README. I reviewed the changes and ran `npm test`; all four tests passed.


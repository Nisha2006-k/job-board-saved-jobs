import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";

import { createApp } from "../server.js";

async function setup(t) {
    const dir = await mkdtemp(join(tmpdir(), "job-api-"));
    const path = join(dir, "saved.json");

    const server = createApp(path);

    server.listen(0, "127.0.0.1");
    await once(server, "listening");

    const port = server.address().port;

    t.after(async () => {
        await new Promise(resolve => server.close(resolve));
        await rm(dir, { recursive: true, force: true });
    });

    return `http://127.0.0.1:${port}`;
}

test("GET /api/saved returns an empty list", async (t) => {
    const url = await setup(t);

    const res = await fetch(`${url}/api/saved`);

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);
});

test("POST /api/saved saves a valid job", async (t) => {
    const url = await setup(t);

    const jobsRes = await fetch(`${url}/api/jobs`);
    const jobs = await jobsRes.json();
    const jobId = jobs[0].id;

    const res = await fetch(`${url}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId })
    });

    assert.equal(res.status, 200);

    const savedRes = await fetch(`${url}/api/saved`);
    const saved = await savedRes.json();

    assert.equal(saved.length, 1);
    assert.equal(saved[0].id, jobId);
});

test("POST /api/saved rejects an unknown job", async (t) => {
    const url = await setup(t);

    const res = await fetch(`${url}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: "unknown-job" })
    });

    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), {
        error: "Job not found"
    });
});

test("POST /api/saved rejects missing jobId", async (t) => {
    const url = await setup(t);

    const res = await fetch(`${url}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
    });

    assert.equal(res.status, 400);
});

test("POST /api/saved rejects invalid JSON", async (t) => {
    const url = await setup(t);

    const res = await fetch(`${url}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "invalid-json"
    });

    assert.equal(res.status, 400);
});

test("DELETE removes a saved job", async (t) => {
    const url = await setup(t);

    const jobsRes = await fetch(`${url}/api/jobs`);
    const jobs = await jobsRes.json();
    const jobId = jobs[0].id;

    await fetch(`${url}/api/saved`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId })
    });

    const res = await fetch(`${url}/api/saved/${jobId}`, {
        method: "DELETE"
    });

    assert.equal(res.status, 200);

    const savedRes = await fetch(`${url}/api/saved`);

    assert.deepEqual(await savedRes.json(), []);
});
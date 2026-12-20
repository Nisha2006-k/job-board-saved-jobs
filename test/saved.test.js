import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function createTestPath(t) {
    const dir=await mkdtemp(join(tmpdir(),"saved-jobs-"));
    t.after(async ()=>{
        await rm(dir, {recursive:true,force:true});
    });
    return join(dir, "saved.json");
}

test("returns an empty list when no jobs are saved", async (t) => {
    const path = await createTestPath(t);

    const saved = await loadSaved(path);

    assert.deepEqual(saved, []);
});

test("saves a job successfully", async (t) => {
    const path = await createTestPath(t);

    await saveJob("j1", path);

    const saved = await loadSaved(path);

    assert.deepEqual(saved, ["j1"]);
});

test("does not save the same job twice", async (t) => {
    const path = await createTestPath(t);

    await saveJob("j1", path);
    await saveJob("j1", path);

    const saved = await loadSaved(path);

    assert.deepEqual(saved, ["j1"]);
});

test("removes the selected saved job", async (t) => {
    const path = await createTestPath(t);

    await saveJob("j1", path);
    await saveJob("j2", path);

    await removeJob("j1", path);

    const saved = await loadSaved(path);

    assert.deepEqual(saved, ["j2"]);
});

test("saved jobs can be loaded again from the file", async (t) => {
    const path = await createTestPath(t);

    await saveJob("j1", path);
    await saveJob("j2", path);

    const saved = await loadSaved(path);

    assert.deepEqual(saved, ["j1", "j2"]);
});

test("preserves jobs during simultaneous saves", async (t) => {
    const path = await createTestPath(t);

    await Promise.all([
        saveJob("j1", path),
        saveJob("j2", path),
        saveJob("j3", path)
    ]);

    const saved = await loadSaved(path);

    assert.deepEqual(saved.sort(), ["j1", "j2", "j3"]);
});

import {
    loadSaved,
    saveJob,
    removeJob
} from "../lib/saved.js";
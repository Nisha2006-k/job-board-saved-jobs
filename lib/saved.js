import { readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const savedPath = new URL("../saved.json", import.meta.url);

let queue = Promise.resolve();

function runInQueue(task) {
    const result = queue.then(task);
    queue = result.catch(() => { });
    return result;
}

export async function loadSaved(path = savedPath) {
    try {
        const data = await readFile(path, "utf8");
        return JSON.parse(data);
    } catch (err) {
        if (err.code === "ENOENT") {
            return [];
        }
        throw err;
    }
}

export async function writeSaved(saved, path = savedPath) {
    const filePath = path instanceof URL
        ? fileURLToPath(path)
        : path;

    const tempPath = `${filePath}.tmp`;

    await writeFile(
        tempPath,
        JSON.stringify(saved, null, 2),
        "utf8"
    );

    await rename(tempPath, filePath);
}

export async function saveJob(jobId, path = savedPath) {
    return runInQueue(async () => {
        const saved = await loadSaved(path);

        if (!saved.includes(jobId)) {
            saved.push(jobId);
            await writeSaved(saved, path);
        }
        return saved;
    });
}

export async function removeJob(jobId, path = savedPath) {
    return runInQueue(async () => {
        const saved = await loadSaved(path);

        const updated = saved.filter(id => id != jobId);

        await writeSaved(updated, path);
        return updated;
    });

}
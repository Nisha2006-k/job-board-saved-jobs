const list = document.getElementById("jobs");
const search = document.getElementById("search");
const savedList = document.getElementById("saved-jobs");
const message = document.getElementById("message");

async function showSaved() {
  const res = await fetch("/api/saved");
  if (!res.ok) {
    message.textContent = "Unable to load saved jobs";
    return;
  }
  const jobs = await res.json();
  savedList.innerHTML = "";
  if (jobs.length === 0) {
    savedList.textContent = "No saved jobs yet.";
    return;
  }
  for (const job of jobs) {
    const li = document.createElement("li");

    li.textContent = `${job.title} at ${job.company}, ${job.location}`;
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.className = "remove-btn";
    button.addEventListener("click", () => remove(job.id));
    li.append(document.createElement("br"));
    li.append(button);
    savedList.append(li);
  }
}

async function save(jobId) {
  try {
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ jobId })
    });
    const data = await res.json();
    if (!res.ok) {
      message.textContent = data.error;
      return;
    }
    message.textContent = data.message;
    await showSaved();
  } catch (err) {
    message.textContent = "Unable to save job";
  }
}

async function remove(jobId) {
  try {
    const res = await fetch(`/api/saved/${jobId}`, {
      method: "DELETE"
    });
    const data = await res.json();
    if (!res.ok) {
      message.textContent = data.error;
      return;
    }
    message.textContent = data.message;
    await showSaved();
  } catch (err) {
    console.error(err);
    message.textContent = "Unable to remove job.";
  }
}

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  list.innerHTML = "";
  for (const job of jobs) {
    const li = document.createElement("li");
    li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;

    const button = document.createElement("button");
    button.textContent = "Save";
    button.className = "save-btn";

    button.addEventListener("click", () => save(job.id));
    li.append(document.createElement("br"));
    li.append(button);
    list.append(li);
  }
}

search.addEventListener("input", () => show(search.value));
show();
showSaved();

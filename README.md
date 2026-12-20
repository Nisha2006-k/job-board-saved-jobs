# Job Board – Saved Jobs Feature

## Overview

This project extends the existing job board application by adding a saved jobs feature. Users can save jobs they are interested in, view them in a separate section on the same page, and remove them whenever required.

The saved jobs are stored in a JSON file on the server, so they remain available even after refreshing the page or restarting the server.

## Features

- Save and remove jobs.
- View saved jobs on the same page.
- Prevent duplicate saved jobs.
- Validate job IDs and handle invalid requests.
- Persist saved jobs using JSON file storage.
- Handle simultaneous save and remove requests.
- Retain the original job search functionality.

## Tech Stack

- JavaScript
- Node.js
- HTML and CSS
- JSON file storage
- Node.js built-in test runner

No additional external packages were used.

## How to Run

Prerequisite: Node.js version 20 or above.

From the project directory, run:

```bash
npm start
```

Open http://localhost:3000 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/jobs | Retrieve and search available jobs |
| GET | /api/saved | Retrieve saved jobs |
| POST | /api/saved | Save a job using its job ID |
| DELETE | /api/saved/:jobId | Remove a saved job |

Example POST request body:

```json
{
    "jobId": "j1"
}
```

The job ID must exist in the original jobs dataset.

Invalid requests return appropriate error messages and HTTP status codes.

## Testing

Run all automated tests using:

```bash
npm test
```

The project contains 15 passing automated tests:

- 3 original job-related tests.
- 6 saved jobs storage tests.
- 6 API integration tests.

The tests cover saving, removing, duplicate prevention, persistence, concurrent saves, unknown job IDs and invalid requests.

Temporary files are used during testing to avoid modifying the actual saved jobs data.

## Technical Decision

I chose to store only job IDs in the saved jobs JSON file instead of storing complete job objects. This avoids duplicating existing job data and keeps the storage structure simple.

I also used a promise queue to process file updates sequentially and atomic file replacement to prevent incomplete JSON reads during updates.

This approach is suitable for a small application running on a single server process without requiring a database or external dependencies.

## Future Improvements

With additional time, I would:

- Add a visual saved state to the Save button.
- Introduce user authentication and individual saved job lists.
- Replace JSON storage with a database for better scalability.
- Improve the user interface and loading indicators.

## AI Usage Disclosure

I used ChatGPT as a development assistant to understand the requirements, plan the implementation, generate suggested code for the storage functions, API endpoints, frontend functionality and automated tests, and troubleshoot errors.

I implemented the changes locally, corrected errors encountered during development, ran the automated tests and manually verified the application functionality.
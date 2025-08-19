# Ocean Park Computer Service — CBT App

A simple full‑stack CBT (Computer Based Testing) web app you can open in VS Code.

## How to run

### 1) Backend (API)
1. Open a terminal in `backend/`
2. Install dependencies: `npm install`
3. Start the server: `npm start`
   - The API runs on **http://localhost:5000** by default.

### 2) Frontend
Open the `frontend/index.html` file directly in your browser (double‑click it), or use a simple static server / VS Code Live Server.

> Tip: On the landing page, set the **Server Port** if you changed it (default 5000).

### Admin Panel
- Go to `frontend/admin.html`
- Generate registration numbers, view/reset them, and upload a full question set if you like.
- A sample set of ~50 primary‑school questions is already loaded in `backend/data/questions.json`.

### Student Flow
- On the landing page, enter a valid registration number (created by admin) and click **Login to Exam**.
- Read instructions on `student.html`, press **Start Exam** to begin.
- The exam has a **30‑minute timer**, a built‑in **calculator**, randomizes questions, and accepts up to **100 questions**.
- After submit or when time ends, results are saved to `backend/data/results.json`.

Enjoy!
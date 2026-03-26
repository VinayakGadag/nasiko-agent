# FlowPilot GitHub Submission Guide

FlowPilot is now cleanly packaged and ready for hackathon submission.

Follow these exact steps in your terminal to review, commit, and push the code:

### 1. Check your Git status
First, make sure you're in the right directory and see what files have changed.

```bash
cd /Users/ajay/Desktop/nasiko
git status
```
*You should see `flowpilot/` listed as an untracked or modified directory.*

### 2. Stage the FlowPilot files
Add the newly cleaned and containerized FlowPilot directory to your staging area.

```bash
git add flowpilot/
```

### 3. Commit your changes
Write a clean, professional commit message describing the hackathon-ready state of the project.

```bash
git commit -m "feat(flowpilot): containerize A2A orchestrator for hackathon submission

- Add multi-stage Dockerfiles for backend and Next.js frontend
- Add docker-compose.yml for reliable local execution
- Update README with architecture diagram, agent roster, and eval criteria mapping
- Clean up project structure and add .gitignore"
```

### 4. Push to your repository
Push the changes to your current branch (assuming `main` or your working branch).

```bash
git push origin HEAD
```

---

### Local Testing Before Push (Optional but Recommended)
If you want to verify the Docker containers build and run correctly before pushing, run:

```bash
cd /Users/ajay/Desktop/nasiko/flowpilot
docker compose up --build -d
```
Then visit `http://localhost:3000` to confirm the UI loads and connects to the backend.
When done, you can stop it with:
```bash
docker compose down
```

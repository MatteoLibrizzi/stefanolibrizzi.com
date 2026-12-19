# Stefano Librizzi · Portfolio & Statistical Lab

Live website: **https://stefano.matteolibrizzi.com**
Interactive API docs: **https://stefano.matteolibrizzi.com/api/docs**

This repository contains your personal portfolio website, interactive statistical simulations, and a serverless Python 3.12 FastAPI backend hosted on AWS.

Every push to `main` that changes `frontend/` or `backend/` runs automated tests and updates your live website in under one minute. You never need AWS credentials on your laptop to edit your site or ship new Python APIs.

---

## Architecture at a Glance

```mermaid
flowchart LR
  Browser["Visitor Browser"] --> CF["AWS CloudFront (HTTPS)"]
  CF -->|"/* (Static UI)"| S3["Private S3 Bucket (/site)"]
  CF -->|"/api/* (JSON & Docs)"| APIGW["HTTP API Gateway"]
  APIGW --> Lambda["Python 3.12 FastAPI Lambda"]
```

- **Frontend (`frontend/`)**: React 19, TypeScript, Vite, Tailwind CSS, `motion/react` spring animations, a pointer-reactive Kernel Density hero canvas, and a two-tab Statistical Lab.
- **Content Layer (`frontend/src/content/portfolio.ts`)**: Single typed file holding your bio, projects, universities, languages, skills, and links, cleanly separated from UI and animation code.
- **Backend (`backend/`)**: Python 3.12 FastAPI service mounted under `/api/v1/*` with interactive Swagger documentation at `/api/docs`.
- **Infrastructure (`infra/`)**: AWS CDK stack (`eu-west-2` + `us-east-1` TLS certificate). Routine app pushes deploy automatically. Infrastructure edits in `infra/` pause in GitHub Actions until Matteo clicks Approve.

---

## 1. Running Locally

### Prerequisites
- **Node.js 22+** (`node -v`)
- **Python 3.12+** (`python3 --version`)

### One-Command Startup (macOS, Linux, or Windows WSL)

```bash
./scripts/dev.sh
```

On first run, `scripts/dev.sh` creates `backend/.venv`, installs your Python and Node dependencies, and starts both servers with live reload:
- **Portfolio UI**: `http://localhost:5173` (proxies `/api/*` to FastAPI automatically)
- **FastAPI Swagger UI**: `http://127.0.0.1:8000/api/docs`

Press `Ctrl + C` to stop both servers.

---

## 2. Working with AI Coding Tools

This repository includes `AGENTS.md` and `CLAUDE.md` at the root, plus per-folder `README.md` guides in `frontend/`, `backend/`, and `infra/`. Tools like **Claude Code**, **Cursor**, **Codex**, **GitHub Copilot**, and **Antigravity** read those files automatically so they understand the project layout and AWS Lambda limits.

### Example Prompts You Can Paste Into Your Coding Agent

- **Add a new project**:
  > *"Add my new R/Python project on [topic] to `frontend/src/content/portfolio.ts`, put this chart screenshot in `frontend/public/projects/`, and verify `npm run build`."*
- **Add a downloadable CV**:
  > *"I placed my resume at `frontend/public/Stefano_Librizzi_CV.pdf`. Add a Download CV button in the hero and contact sections that opens `/Stefano_Librizzi_CV.pdf` in a new tab."*
- **Build a new Python API + interactive chart**:
  > *"Create a new `POST /api/v1/stats/conformal-interval` endpoint in `backend/` with unit tests in `backend/tests/test_api.py`, verify `./scripts/build-lambda.sh`, and add a new tab in `StatisticalLab.tsx` that visualizes its output."*
- **Tweak colors, fonts, or animations**:
  > *"Update the accent palette in `frontend/src/index.css` or adjust the hero canvas wave speed in `StochasticCanvas.tsx`."*

---

## 3. Common Customizations

### Edit Your Bio, Projects, Education, or Links
Open `frontend/src/content/portfolio.ts`:
- Update `availabilityBadge`, `heroHeadline`, `heroLead`, `internshipWindow`, or `internshipBanner`.
- Append a new object to `projects` (matching `ProjectItem` in `frontend/src/content/schema.ts`).
- Drop project screenshots or PDFs into `frontend/public/projects/` and reference them as `"/projects/your-file.png"`.

### Add a New Python API Endpoint
1. Add Pydantic request/response models in `backend/app/schemas/`.
2. Write your statistical logic in `backend/app/services/`.
3. Add a route in `backend/app/routes/` and include the router under `/api/v1` in `backend/app/main.py`.
4. Add a test in `backend/tests/test_api.py` and verify:
   ```bash
   cd backend && .venv/bin/pytest -v
   ../scripts/build-lambda.sh
   ```
5. See [backend/README.md](backend/README.md) for Python package rules and AWS Lambda memory/size limits (`256 MB` RAM, `10 s` timeout, `arm64` wheels).

---

## 4. Publishing Changes (Automatic CI/CD)

Whenever you are happy with your local changes:

```bash
git add -A
git commit -m "feat: add new thesis project update"
git push origin main
```

What happens next on GitHub Actions:
1. **Pushes to `frontend/` or `backend/`**: Trigger **Deploy App** (`.github/workflows/deploy-app.yml`). It runs `pytest`, builds the React bundle and Lambda zip, uploads to S3 and AWS Lambda, invalidates CloudFront, and verifies `/api/v1/health` in ~45 seconds.
2. **Pull Requests**: Opening a branch and PR against `main` runs **CI** (`.github/workflows/ci.yml`) to verify everything compiles before merging.
3. **Pushes to `infra/`**: Trigger **Deploy Infrastructure (CDK)** (`.github/workflows/deploy-infra.yml`), which generates a CloudFormation diff and waits for Matteo's approval on GitHub before applying AWS infrastructure changes.

---

## 5. Folder Guides

- [AGENTS.md](AGENTS.md): Rules and system invariants for AI coding assistants.
- [frontend/README.md](frontend/README.md): React components, styling tokens, animations, and lab architecture.
- [backend/README.md](backend/README.md): FastAPI structure, testing, dependencies, and Lambda constraints.
- [infra/README.md](infra/README.md) & [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md): AWS CDK stacks, OIDC roles, custom domain setup, and teardown.

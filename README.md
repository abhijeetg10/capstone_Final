# Federated Multi-Source Disease Surveillance System

**Disclaimer:** *The research is a simulation-based proof-of-concept and has not been clinically validated on real-world healthcare data.*

## Project Objective
This project demonstrates a multi-source, privacy-preserving federated early warning system for localized epidemic outbreaks. It integrates heterogeneous data sources (hospitals, laboratories, pharmacies, and meteorology) to detect hidden disease outbreaks 5-7 days before peak case incidence, utilizing Federated Averaging (FedAvg) across spatially distributed regional zones.

## Project Folder Structure
```text
├── frontend/                         # React + Vite + Leaflet GIS Dashboard & Portals
├── backend/                          # Node.js / Express REST API, JWT RBAC & EHR Adapters
├── database/                         # PostgreSQL / PostGIS schemas and seed scripts
│   ├── schema/                       # Table definitions (HIS, LIMS, PMS, predictions)
│   └── seeds/                        # Initial database seed data
├── ml-models/                        # Machine Learning Models & Inference Service
│   ├── inference-service/            # FastAPI + PyTorch MLP live inference server
│   │   ├── main.py                   # FastAPI inference API (/predict-outbreak)
│   │   ├── train_and_save.py         # Model training & scaler export script
│   │   ├── models/                   # frozen_mlp.pth, scaler.pkl
│   │   └── datasets/                 # Prepared tabular & temporal datasets
│   ├── baseline-checkpoints/         # Saved centralized/temporal baseline weights (MLP, GRU, LSTM)
│   └── data-generation/              # Synthetic SEIRS epidemic generators & zone config
├── federated-learning/               # Flower (flwr) Decentralized FedAvg Pipeline
│   ├── server/                       # Central FedAvg aggregation server
│   └── clients/                      # Zone edge training clients (Zone_A .. Zone_E)
├── research/                         # Simulation Replicates, Evaluation Benchmarks & Paper
│   ├── simulation_replicates/        # Multi-seed SEIRS datasets (seed_1000..seed_1049)
│   ├── evaluation/                   # Evaluation, ablation & event-detection scripts
│   ├── results/                      # Final evaluation CSVs & protocol verification metrics
│   └── paper/                        # LaTeX source and research figures
├── docs/                             # Architecture documentation
├── docker-compose.yml                # Multi-container orchestration config
└── .env.example                      # Environment variable template
```

## How to Run the Application (Mentor PC Deployment)

### Option 1: Docker Compose
```bash
docker-compose up --build -d
```
Then open `http://localhost` (or port `80`).

### Option 2: Direct Local Execution (Node.js + Python)
Open 3 terminals inside this root directory:

1. **AI Inference Service (Port 8000):**
   ```bash
   cd ml-models/inference-service
   python -m uvicorn main:app --host 0.0.0.0 --port 8000
   ```
2. **Backend API Server (Port 5000):**
   ```bash
   cd backend
   node src/app.js
   ```
3. **Frontend GIS Dashboard (Port 5173):**
   ```bash
   cd frontend
   npm run dev -- --host
   ```
Open `http://localhost:5173` in your browser.

## Final Model Architecture
The frozen prediction engine (`ml-models/inference-service/models/frozen_mlp.pth`) is a PyTorch Multi-Layer Perceptron (MLP):
- **Inputs:** 12 normalized observational features (Hospital, Lab, Pharmacy, Weather)
- **Architecture:** `Linear(12, 64) -> ReLU -> Dropout(0.2) -> Linear(64, 32) -> ReLU -> Dropout(0.2) -> Linear(32, 1)`
- **Parameters:** 2,945
- **Optimizer:** Adam (`lr = 5e-4`) with class-weighted `BCEWithLogitsLoss`

## How to Reproduce Research Experiments
Run the scripts from inside `research/` so relative paths resolve to `simulation_replicates/` and `results/`:
1. `cd research`
2. `python evaluation/phase4_final.py`
3. `python evaluation/phase4_finalization.py`
4. `python evaluation/audit_episodes.py`
5. `python evaluation/generate_tables.py`

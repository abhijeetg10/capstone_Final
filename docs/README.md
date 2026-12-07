# Federated Learning Based Disease Surveillance System

## Architecture Overview
This is a full-stack architecture for a privacy-preserving disease surveillance platform using federated learning.

### Directory Structure
- `/frontend`: React + Vite application (GIS dashboard, EHR/LIMS/PMS portals, AI simulation UI).
- `/backend`: Node.js Express server providing REST APIs, JWT RBAC, and PostGIS integration.
- `/database`: Schema and seeding scripts for PostgreSQL / PostGIS.
- `/ml-models`: PyTorch MLP inference service (`inference-service/`), baseline checkpoints (`baseline-checkpoints/`), and SEIRS synthetic data generators (`data-generation/`).
- `/federated-learning`: Flower (`flwr`) aggregation server (`server/`) and decentralized zone edge clients (`clients/`).
- `/research`: Simulation replicates, benchmark evaluation scripts, metrics, and research manuscript sources.

## Deployment
Use Docker Compose from the root directory:
```bash
docker-compose up --build -d
```
Or run the three runtime services (`ml-models/inference-service`, `backend`, `frontend`) directly as documented in the root `README.md`.

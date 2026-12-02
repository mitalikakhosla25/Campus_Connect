# CampusConnect Placement ML Service

FastAPI microservice serving trained placement-readiness models (`v1` Logistic Regression, `v2` Random Forest) for the CampusConnect Placement Lab.

## API Endpoints

- `GET /health` — Service status and active model version
- `GET /model-info` — Active and optional shadow model metadata
- `POST /predict` — Single student prediction (`cgpa`, `internships`, `projects`, `coding_score`)
- `POST /predict/batch` — Batch predictions for up to 1,000 student profiles

## Local Setup

```bash
pip install -r requirements-dev.txt
python train.py
uvicorn main:app --reload --port 8000
```

Run tests:

```bash
pytest
```

## Environment Variables

See `.env.example`:

- `MODEL_VERSION` — Active champion model (`v1` or `v2`)
- `SHADOW_VERSION` — Optional shadow model version for silent comparison logging
- `CORS_ORIGINS` — Comma-separated list of allowed frontend origins
- `PREDICTION_LOG` — Output path for JSONL inference logs

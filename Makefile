.PHONY: dev install backend frontend test train clean

dev:
	@echo "Starting development environment..."
	@docker compose up

install:
	@echo "Installing dependencies..."
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

backend:
	@echo "Starting backend..."
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

frontend:
	@echo "Starting frontend..."
	cd frontend && npm run dev

test:
	@echo "Running tests..."
	cd backend && pytest ../tests/ -v

train:
	@echo "Training ML models..."
	cd ml && python train_forecast.py && python train_anomaly.py

clean:
	@echo "Cleaning..."
	find . -type d -name __pycache__ -exec rm -r {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	rm -rf backend/data/*.db
	rm -rf frontend/node_modules
	rm -rf frontend/dist


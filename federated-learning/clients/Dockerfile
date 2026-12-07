FROM python:3.10-slim

WORKDIR /app

COPY federated-learning/clients/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY federated-learning/clients/client.py ./federated-learning/clients/client.py
COPY ml-models/inference-service/main.py ./ml-models/inference-service/main.py
COPY ml-models/inference-service/models/scaler.pkl ./ml-models/inference-service/models/scaler.pkl
COPY research/simulation_replicates/seed_1010 ./research/simulation_replicates/seed_1010

ENV FLOWER_SERVER_HOST=flower-server
ENV FLOWER_SERVER_PORT=8080
ENV ZONE_ID=Zone_A

CMD ["sh", "-c", "python federated-learning/clients/client.py --zone $ZONE_ID"]

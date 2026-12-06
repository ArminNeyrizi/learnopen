FROM python:3.13-slim
ARG ENABLE_AI=0
WORKDIR /app
COPY requirements*.txt ./
RUN if [ "$ENABLE_AI" = 1 ]; then pip install --no-cache-dir -r requirements-ai.txt; else pip install --no-cache-dir -r requirements.txt; fi
RUN useradd --create-home --uid 10001 worker && mkdir /state && chown worker:worker /state
COPY engine.py ./
USER worker
ENTRYPOINT ["python", "/app/engine.py"]
CMD ["--root", "/state", "run", "--watch"]

FROM python:3.12-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY tts_ledger ./tts_ledger

RUN useradd --system --uid 10001 --create-home ttsledger \
    && chown -R ttsledger:ttsledger /app

USER ttsledger

ENTRYPOINT ["python", "-m", "tts_ledger"]
CMD ["stress", "--blocks", "60", "--items", "50", "--validators", "5", "--threshold", "3", "--tamper", "50"]

FROM base AS test

USER root
COPY requirements-dev.txt .
RUN pip install --no-cache-dir -r requirements-dev.txt
COPY tests ./tests
RUN chown -R ttsledger:ttsledger /app/tests
USER ttsledger
RUN python -m pytest -q tests

FROM base AS runtime

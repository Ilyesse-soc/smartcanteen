FROM python:3.12-slim

RUN groupadd -r appuser && useradd -r -g appuser -d /app -s /sbin/nologin appuser

WORKDIR /app

RUN pip install --no-cache-dir flask pymysql

COPY server.py .

USER appuser

EXPOSE 8080

CMD ["python", "server.py"]

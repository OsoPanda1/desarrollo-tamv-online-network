FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY msr ./msr
RUN useradd --system --uid 10001 msr && mkdir /data && chown msr /data
USER msr
VOLUME /data
EXPOSE 8787
HEALTHCHECK CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8787/health')"
ENTRYPOINT ["python", "-m", "msr"]
CMD ["serve", "--data", "/data", "--host", "0.0.0.0"]

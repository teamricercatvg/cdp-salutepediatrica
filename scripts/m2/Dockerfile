FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends clamav clamav-freshclam qpdf python3-defusedxml ca-certificates && rm -rf /var/lib/apt/lists/*
COPY scan.py /opt/scan.py
USER clamav
CMD ["sh","-ec","python3 /opt/scan.py"]

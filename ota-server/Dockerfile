FROM rust:1-bookworm AS builder
WORKDIR /app

COPY Cargo.toml ./
COPY src ./src
RUN cargo build --release --bin lumiflix-ota-server

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY --from=builder /app/target/release/lumiflix-ota-server /usr/local/bin/lumiflix-ota-server
COPY data ./data

ENV PORT=8787
ENV OTA_DATA_DIR=/app/data
EXPOSE 8787

CMD ["lumiflix-ota-server"]

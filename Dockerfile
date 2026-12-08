# syntax=docker/dockerfile:1
# 빌드 예시: EKS 노드(linux/amd64)와 로컬 Mac(linux/arm64)에서 모두 실행되도록 두 플랫폼을 함께 빌드
#   docker buildx build --platform linux/amd64,linux/arm64 --build-arg VERSION=0.0.3 -t <image>:0.0.3 --push .
ARG VERSION=0.0.3

# Stage 1: 빌드
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts
COPY index.html vite.config.js ./
COPY public/ public/
COPY src/ src/
RUN npm run build

# Stage 2: 서빙
# non-root(UID 101) + 8080 포트로 동작하는 공식 nginx 이미지
# stable-alpine(1.30.6)은 CRITICAL CVE 수정판(1.30.7)이 아직 없어 mainline 1.31.7 로 고정
FROM nginxinc/nginx-unprivileged:1.31.7-alpine
ARG VERSION

LABEL org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.title="aws-3-web"

# apk upgrade: 베이스 이미지 갱신 전에도 Alpine 패키지(nginx, brotli 등) 보안 패치 반영 (Trivy CRITICAL 차단 방지)
# 패키지 설치에만 root 를 쓰고 아래에서 USER 101 로 돌아간다
USER root
RUN apk upgrade --no-cache

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/templates/default.conf.template

# 이미지 기본 USER(101)를 숫자로 명시 → runAsNonRoot 검증 통과
USER 101
EXPOSE 8080

ENV WAS_HOST=was \
    WAS_PORT=8080

# 로컬 docker / compose용. K8s에서는 무시되므로 Deployment의 probe 사용
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
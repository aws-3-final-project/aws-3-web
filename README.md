# VitaPet React WEB

Apache가 React 화면을 제공하고, 브라우저의 `/api/*` 요청만 내부 ALB를 통해 WAS(Spring Boot)로 전달합니다. API 요청 형식은 팀의 최신 API 명세를 따릅니다.

## 로컬 실행

```powershell
npm install
npm run dev
```

화면: `http://localhost:5173/`

개발 서버는 `/api/*`를 환경 변수 `VITE_API_TARGET`(기본값 `http://localhost:8080`)으로 프록시합니다. 다른 WAS를 쓰려면 실행할 때 주소를 넘깁니다. 예: `VITE_API_TARGET=http://<WAS 주소>:8080 npm run dev` (PowerShell은 `$env:VITE_API_TARGET="http://<WAS 주소>:8080"; npm run dev`). 팀 WAS가 실행 중이어야 보호자·반려동물·방문 기록·수의사 데이터가 표시됩니다. 예시 데이터나 브라우저 저장 모드는 없습니다. WAS가 준비되지 않았다면 API 화면에 연결 오류가 표시됩니다.

## Apache 배포

```powershell
npm run build
```

`dist` **안의 파일**을 Apache의 `/var/www/html/`에 배치합니다. Apache의 `/api/` 프록시 대상은 내부 ALB DNS와 실제 리스너 포트로 지정합니다.

```apache
ProxyPass        "/api/" "http://INTERNAL-ALB-DNS:8080/api/"
ProxyPassReverse "/api/" "http://INTERNAL-ALB-DNS:8080/api/"
```

기존 `/petclinic/` 전체를 WAS로 보내는 ProxyPass 규칙은 현재 React 화면과 맞지 않으므로 제거해야 합니다. 내부 ALB는 WAS의 `/actuator/health`를 대상 그룹 헬스 체크 경로로 사용할 수 있습니다.

## Docker 이미지로 실행 (ECR)

Apache 대신 nginx로 React 빌드 결과를 제공하는 이미지입니다. `/api/*`는 nginx가 WAS로 전달합니다. CI가 GHCR에 올린 이미지를 Amazon ECR(EKS용)과 Azure ACR(AKS용)에 복사하며, EKS 노드에 맞춰 `linux/amd64`만 빌드합니다. Apple Silicon Mac에서는 `--platform linux/amd64`로 에뮬레이션 실행됩니다.

| 항목 | 값 |
| --- | --- |
| 이미지 | `852138520988.dkr.ecr.ap-northeast-2.amazonaws.com/aws-3-web:<태그>` |
| 태그 | 커밋 short SHA 7자리 (예: `a1b2c3d`). 현재 배포 중인 태그는 `aws-3-deploy`의 `values-eks.yaml`의 `image.tag` |
| 컨테이너 포트 | 8080 (non-root nginx, 헬스 체크 `/healthz`) |
| 환경 변수 | `WAS_HOST`(기본값 `was`), `WAS_PORT`(기본값 `8080`) — 기동할 때 nginx 설정에 들어갑니다 |

아래 예시는 셸 변수로 레지스트리와 이미지를 지정해 둡니다.

```bash
export WEB_IMAGE=852138520988.dkr.ecr.ap-northeast-2.amazonaws.com/aws-3-web:<태그>
export WAS_IMAGE=852138520988.dkr.ecr.ap-northeast-2.amazonaws.com/aws-3-was:<태그>
```

### 받기와 실행

이미지는 팀 AWS 계정의 ECR(비공개)에 있습니다. 팀 계정에서 ECR을 읽을 수 있는 권한이 필요하고, 로그인은 12시간 동안 유지됩니다.

```bash
aws login
aws ecr get-login-password --region ap-northeast-2 | docker login --username AWS --password-stdin 852138520988.dkr.ecr.ap-northeast-2.amazonaws.com
```

권한이 없으면 이 저장소에서 직접 빌드합니다: `docker build -t vitapet-web .`

```bash
docker pull --platform linux/amd64 $WEB_IMAGE
docker run -d --name vitapet-web --platform linux/amd64 -p 8090:8080 \
  -e WAS_HOST=<WAS 주소 또는 내부 ALB DNS> -e WAS_PORT=8080 \
  $WEB_IMAGE
```

화면: `http://localhost:8090/`

- 같은 PC에서 WAS를 Docker로 띄웠다면 두 컨테이너를 같은 네트워크에 두고 `WAS_HOST`에 WAS 컨테이너 이름을 넣습니다.

  ```bash
  docker network create vitapet
  docker run -d --name was --network vitapet --platform linux/amd64 -e SPRING_PROFILES_ACTIVE=default $WAS_IMAGE
  docker run -d --name web --network vitapet --platform linux/amd64 -p 8090:8080 -e WAS_HOST=was $WEB_IMAGE
  ```

- WAS를 컨테이너 밖(호스트)에서 실행 중이면 `-e WAS_HOST=host.docker.internal`을 씁니다(Docker Desktop 기준).
- `/api/`에는 IP당 초당 30건(순간 50건)의 요청 제한이 걸려 있습니다.

### 확인

```bash
docker ps --filter name=vitapet-web   # STATUS에 (healthy)가 보이면 정상
curl -i http://localhost:8090/healthz
curl -i http://localhost:8090/api/owners
```

응답 헤더의 `X-Trace-Id`로 같은 요청의 WAS 로그를 찾을 수 있습니다. 로그인한 사용자의 화면에서 난 오류는 `/api/client-errors`로 WAS에 보고되어 WAS 로그에 남습니다. 비로그인 상태에서는 Redis 세션이 생기지 않도록 보고하지 않습니다.

### 새 버전 올리기 (CI/CD)

이미지는 GitHub Actions(`.github/workflows/ci.yaml`)가 올립니다. 직접 push하지 않습니다.

1. `dev`/`main` 대상 PR: lint → 이미지 빌드 → Trivy 검사(CRITICAL 취약점이 있으면 실패)만 하고 push하지 않습니다.
2. `main`에 push(머지): 같은 검사를 통과하면 GHCR(`ghcr.io/aws-3-final-project/aws-3-web`)에 `<커밋 short SHA>` 태그로 push하고, 이 원본을 ECR과 ACR에 각각 복사합니다. 같은 태그가 GHCR에 이미 있으면 push를 건너뜁니다.
3. ECR 복사가 끝나면 CI가 `aws-3-deploy`의 `values-eks.yaml`의 `image.repository`·`image.tag`를 새 값으로 커밋합니다.
4. ArgoCD가 배포 저장소 변경을 감지해 EKS에 rolling update합니다.

ECR과 ACR(`kdt6aws3finalprodacr.azurecr.io/aws-3-web:<태그>`) 복사는 서로 기다리지 않습니다. ECR이 멈춰도 ACR에는 새 이미지가 올라가고, ACR이 멈춰도 EKS 배포는 진행됩니다. 실패한 복사는 복구된 뒤 GitHub Actions의 **Re-run failed jobs**로 다시 실행합니다. 다시 빌드하지 않고 복사하므로 세 곳의 digest가 같습니다. 복사할 곳에 같은 태그가 이미 있으면 digest가 같을 때만 건너뛰고, 다르면 덮어쓰지 않고 실패합니다.

같은 커밋 SHA 태그는 다시 만들어지지 않으므로 태그를 덮어쓰지 않습니다. `.md` 파일만 바뀐 커밋은 CI가 실행되지 않습니다.

## WEB 가용 영역과 인스턴스 ID 표시

React 화면 하단에는 현재 HTML을 제공한 WEB EC2의 가용 영역과 인스턴스 ID를 표시할 수 있습니다. 빌드된 `index.html`에는 빈 `web-availability-zone`, `web-instance-id` 메타 태그가 들어 있습니다. EC2에서 배포 파일을 복사한 뒤 다음 스크립트로 해당 인스턴스의 값을 넣습니다. 스크립트는 IMDSv2를 사용하며 인터넷이나 AWS CLI가 필요하지 않습니다.

```bash
sudo install -m 755 scripts/set-web-az.sh /usr/local/bin/set-web-az
sudo /usr/local/bin/set-web-az /var/www/html/index.html
```

ASG용 AMI를 만들 때는 작업용 EC2에서 시험한 다음 `sudo cp dist/index.html /var/www/html/index.html`로 메타 태그 값을 다시 비워 둡니다. 설치한 스크립트와 새 React 빌드 파일을 AMI에 포함하고, 시작 템플릿의 **기존 사용자 데이터**에 `sudo /usr/local/bin/set-web-az /var/www/html/index.html` 명령을 추가합니다. 기존 사용자 데이터에 이 명령이 이미 있다면 변경할 필요가 없습니다. 새로운 인스턴스마다 실행해야 하며, React 파일을 다시 배포해 `index.html`이 덮어써졌을 때도 재실행합니다. 작업용 퍼블릭 EC2에서 넣은 값을 AMI에 그대로 저장하면 프라이빗 WEB 인스턴스의 가용 영역과 ID가 다를 수 있습니다.

## 지원 화면

- 보호자 검색·페이지 이동·등록·수정·삭제·상세 조회
- 반려동물 등록·수정·삭제 및 방문 기록 등록·수정·삭제
- 병원별 수의사 목록과 전문 분야
- 진료 예약 목록·상세·등록·변경·상태 변경·삭제 (병원·수의사·반려동물·상태별 조회)

보호자 등록·수정은 새 명세의 `name`, `address`, `phone` 필드를 전송합니다. 전화번호는 `010-1234-5678`처럼 하이픈을 포함해 입력합니다. 서버의 검증 오류는 Problem Details의 메시지로 표시합니다.

반려동물 이름은 같은 보호자 안에서도 중복할 수 있습니다. 화면은 이름이 아닌 반려동물 ID로 상세 조회와 수정을 구분합니다.

예약 일시는 서울 시간 기준 `yyyy-MM-ddTHH:mm:ss` 형식으로 API에 전송합니다. 새 예약은 요청 상태로 생성됩니다. 취소·완료된 예약은 변경할 수 없으며, 보호자나 반려동물을 삭제하면 연결된 예약도 함께 삭제됩니다.

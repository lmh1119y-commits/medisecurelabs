# 메디시큐어랩스 배포 및 도메인(A·B·C) 통합 설정 가이드

이 문서는 메디시큐어랩스(MediSecureLabs)의 공식 웹 포털과 에이전트 검색 파일(`llms.txt`, `/.well-known/agent.json`, `/.well-known/security.txt`)을 외부에 즉시 공개하고, 커스텀 도메인 및 기존 `medicalbio.org`와 연동하는 절차입니다.

---

## 방법 B: 무료 HTTPS 공식 포털 즉시 활성화 (GitHub Pages)

본 저장소에는 `.github/workflows/pages.yml`이 이미 포함되어 있어 푸시마다 `dist-site/`가 자동 빌드됩니다.

1. GitHub 저장소 접속: `https://github.com/lmh1119y-commits/medisecurelabs/settings/pages`
2. **Build and deployment → Source**를 **`GitHub Actions`**로 선택합니다.
3. 저장소 상단 **Actions → Deploy Static Portal to GitHub Pages → Run workflow** 실행 (또는 다음 푸시 시 자동 실행).
4. 1~2분 후 아래 무료 HTTPS 주소로 즉시 접속됩니다:
   - 메인 포털: `https://lmh1119y-commits.github.io/medisecurelabs/`
   - A2A Agent Card: `https://lmh1119y-commits.github.io/medisecurelabs/.well-known/agent.json`
   - AI 인덱스: `https://lmh1119y-commits.github.io/medisecurelabs/llms.txt`

---

## 방법 A: `medisecurelabs.org` 도메인 구입 및 DNS · 이메일 연동

1. **도메인 구입**: Cloudflare Registrar, 가비아, Namecheap 등에서 `medisecurelabs.org` 등록.
2. **GitHub Pages 커스텀 도메인 연결 (권장 — 무료 HTTPS 자동 발급)**:
   - 도메인 DNS 관리 화면에 아래 레코드 추가:

| Type | Host | Value |
|---|---|---|
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `lmh1119y-commits.github.io` |

   - GitHub 저장소 **Settings → Pages → Custom domain**에 `medisecurelabs.org` 입력 후 **Enforce HTTPS** 체크.
3. **공식 이메일(`lmh1119y@medisecurelabs.org`) 무료 수신 설정**:
   - Cloudflare DNS 연결 후 **Email → Email Routing** 활성화 → `lmh1119y@medisecurelabs.org`를 기존 개인 이메일로 포워딩 설정 (무료).

---

## 방법 C: 기존 운영 도메인 `www.medicalbio.org` (Squarespace) 공식 연결

이미 정상 운영 중인 `www.medicalbio.org`를 메디시큐어랩스의 독립 검증 출처로 활용하는 2가지 방법입니다.

### C-1. 메인 사이트(`www.medicalbio.org`) 리브랜딩 배너 & JSON-LD 삽입
1. Squarespace 관리자 → **Website → Website Tools → Code Injection → Header** 열기.
2. [`docs/squarespace-medicalbio-snippet.html`](squarespace-medicalbio-snippet.html) 내용을 그대로 복사·붙여넣기 후 저장.
3. 저장 즉시 `www.medicalbio.org` 방문자와 검색 AI가 `medicalbio.org` ↔ `MediSecureLabs`의 공식 승계 관계를 교차 확인할 수 있습니다.

### C-2. 서브도메인 `labs.medicalbio.org` 연결 (선택)
- `medicalbio.org` 도메인 DNS 관리 화면에 아래 레코드 1줄만 추가:

| Type | Host | Value |
|---|---|---|
| `CNAME` | `labs` | `lmh1119y-commits.github.io` |

- 이후 GitHub **Settings → Pages → Custom domain**에 `labs.medicalbio.org`를 입력하면 별도 도메인 구입 없이 즉시 `https://labs.medicalbio.org`로 서비스할 수 있습니다.

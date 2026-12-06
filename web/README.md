# 오늘의 어휘력 v1 개발 기반

기존 루트 index.html 및 worker.js는 운영 프로토타입이며 수정하지 않는다. 이 디렉터리가 Vercel용 프런트엔드이다. CSS, JSON, 진입 JS 및 십자말 입력 계산을 분리했으며 게임 UI/기록 코드는 호환성을 위해 아직 기존 JS를 유지한다.

## 개발
Node 24. web에서 npm install, npm run dev. npm run test, npm run build, npx playwright install chromium, npm run test:e2e 순으로 확인. 최초 검증 뒤 package-lock.json을 생성하여 검토·커밋하고 npm ci로 전환한다.

## 배포
Vercel 프로젝트의 Root Directory: web, Framework: Vite, Output: dist. Git 자동 배포는 비활성화 설정. 검증 완료 전 기존 Cloudflare 운영 URL과 DB는 변경하지 않는다. 끝말잇기를 제외하면서 외부 사전 API 프록시를 제거했다. 새 프런트엔드는 정적 어휘 자료를 사용한다. 기존 Cloudflare 운영 프로토타입은 변경하지 않는다.

## 게임
십자말 풀이, 속담, 한자성어, 문맥의 달인 4종을 제공한다. 관용 표현은 게임 출제 대상에서 제외한다. 기존 게임 데이터는 교재 데이터 연동이 완료될 때까지 유지한다.

## 데이터 및 개인정보
사전 원본/교육용 어휘 등급은 버전·출처·동형어번호·의미를 보존하고, 학습 데이터는 별도로 관리한다. 기존 localStorage 키 유지. 단, 브라우저 저장소는 도메인별로 격리되므로 Vercel 전환 전 내보내기/가져오기 또는 별도 이전 절차가 필요하다. 이번 단계에서 회원가입, 학생 정보 수집, 데이터 업로드 및 운영 배포는 하지 않는다.

## 공식 등급 자료
국립국어원 공식 XLSX 해시를 고정하고 Python 표준 라이브러리로 40,000행을 추출한다. `python3 scripts/generate-grades.py <원본.xlsx> public/grades`로 재현 가능. 공식 목록만 공개 정적 자산에 포함하고 사전 예문 및 학생 기록은 포함하지 않는다. 전용 가져오기 워크플로는 검증 성공 후에만 브랜치에 자산과 lockfile을 커밋하며 운영 배포는 하지 않는다.

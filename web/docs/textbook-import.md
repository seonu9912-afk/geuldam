# 교재 엑셀 이식 준비 (v1)
 
- 원본은 교재 통합 엑셀. 5단계·회차·순서와 가변 분량을 직접 읽는다. 종전 4만 원본 및 editorial.mjs의 280회차/3360개 기준은 수정하지 않는다.
- 읽는 시트: 회차별 목차, 어휘 원고. 제목행 위치가 바뀌어도 헤더 이름으로 탐색. 빈 예비 슬롯은 제외한다.
- 출력은 schemaVersion 1, mode, lessons 배열. 각 회차는 id, stage, number, area, title, target, status, words; 각 어휘는 id, order, word, pos, hanja, definition, examples, meaningNote, status, source, synonyms, antonyms, related. 학습 단계와 공식 등급은 혼동하지 않는다.
- 초기 원고에는 영구 ID가 없으므로 draft 모드에서 임시 UUID를 산출한다. 이동 또는 교체 후 임시 ID는 달라질 수 있다. 출판 전에 어휘 원고에 '어휘 ID' 열을 추가해 초기 ID를 값으로 고정할 것. 이후 의미가 같은 항목은 위치와 뜻풀이가 변해도 ID 보존; 다른 학습 의미로 교체할 때는 신규 ID 부여. 삭제된 ID 재사용 금지. 영구 ID가 없으면 release 변환 실패.
- 핵심 콘텐츠(품사·뜻풀이·예문 2개), 회차/어휘 확정 상태, ID 중복, 회차 참조, 순번 중복을 검사. 목표 수 불일치와 동일 표기는 편집 경고로 기록한다. 출처를 검증했다는 의미는 아니며, 의미와 예문의 교육적 검토는 사람이 수행한다.
- 원고와 서비스 데이터는 자동 변경하지 않는다. 출력 경로를 명시해야 JSON 생성; 기존 파일 덮어쓰기 방지.
 
## 실행 (저장소 루트)
 
```sh
python -m pip install -r web/scripts/textbook-requirements.txt
python web/scripts/import-textbook.py /path/to/manuscript.xlsx --draft
python web/scripts/import-textbook.py /path/to/manuscript.xlsx --draft --output /tmp/textbook-draft.json
python -m unittest discover -s web/tests/python -p 'test_*.py'
# 교사 확정 + 영구 ID 고정 이후에만:
python web/scripts/import-textbook.py /path/to/manuscript.xlsx --output /tmp/textbook-release.json
```
 
## 다음 단계
- JSON 전용 로더 및 회차별 학습 UI, 가변 회차 전체 학습, ID 기반 복습 기록, 예문 강조 및 게임 출제 자격 필터를 연결.
- 교재 초안은 운영 경로에 배치하지 않고 합성 fixture로 테스트.
- 최종 원고 반영은 변경 내역 및 테스트 확인 후 별도 승인. 사전 DB는 참조용으로 보존.

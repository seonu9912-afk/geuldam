# 「오늘의 어휘력」 편찬 작업 지침

[진행 현황](../data/editorial/PROGRESS.md) · [교육과정](../data/editorial/curriculum.json) · [원 제안서](five-stage-editorial-proposal.md)

## 기준 자료

작업 브랜치는 `editorial/five-stage-curriculum`이다. 제안서의 단계별 어휘 수과 같은 분포를 가진 `7e3bda3`의 v1.5.0 분류를 잠정 기준으로 쓴다. 국립국어원 2023년 「국어 기초 어휘 선정 및 어휘 등급화 목록 전체」(공공누리 제1유형)의 원본 등급과 학습 단계는 별도 필드다. 출처 링크와 이용 조건은 [원본 메타데이터](../public/grades/source.json)에 있다.

| 대조 항목 | 제안서 기록 | 작업 브랜치 실측 |
|---|---:|---:|
| 원본 표제어 행 | 40,000 | 40,000 |
| 뜻 단위 | 64,740 | 64,740 |
| 주제 연결 어휘 | 11,542 | 11,544 |
| 뜻·주제 연결 | 15,579 | 15,586 |
| 연결에 사용된 분류 주제 | 345 | 347 |

전체 분류 링크에는 원본의 뜻 번호와 기존 교과 분류가 들어 있다. 120개 교재 주제는 수업을 설계하기 위한 목차다. 총 280회·3,360개를 목표로 하고, 고등학교 80회·1,200개는 잠정이다. 기존 브랜치에서 1·2·3·5단계의 별도 확정 교재 목차는 발견되지 않았다. 중학교의 6개 영역별 회차는 제안서를 따랐다. 제안서에 세부 회차 수가 없는 부분은 각 주제 정의의 폭을 고려해 나눈 편집안이며, 실제 선정이 부족하면 빈 회차를 남긴다.

`review/upper-secondary-v1.5`의 `ffa284c`는 다른 계열의 분류다. 동일 원본 ID에서 판정 단계가 다른 4,045개를 [대조표](../data/editorial/alternate-stages.tsv)에 보관했다. 같은 ID에 대한 두 판정은 후보 패킷에서 함께 확인한다. `a9dfe4d`의 [중학교 초안](../data/curriculum/stage4-core-draft.json)은 그대로 보존했다. 6회차 90개 중 82개가 원본 ID가 있고 8개는 미확인 보충 후보다. 실제 편성 여부는 [승계 기록](../data/editorial/legacy-reconciliation.json)에서 항목별로 확인한다.

[교사 기준표](../data/editorial/teacher-references.json)는 원래의 단계 평정과 4단계 선정·제외·보류를 출처·차수별로 유지한다. 표제어 일치 ID는 조회 후보이며 뜻은 개별 대조한다. 교사가 선정한 '경과하다'처럼 원본에 없는 표제어도 판단 사례로 보존한다. 비슷한 표제어를 대신 연결하려면 새 행의 독립적인 검토가 필요하다.

## 한 단어를 검토하는 방법

1. 원본 ID, 표제어, 한자, 품사와 뜻의 전체 목록을 읽는다. 사전 뜻을 인용할 때는 저장소의 `sensesOf(row)`가 돌려주는 0부터 시작하는 뜻 번호를 사용한다. 기존 교과 링크가 없는 뜻도 검토한다.
2. 후보가 되는 단계의 학습 목표, 앞뒤 단계의 유사 주제 범위, 실제 사용 장면, 배경지식과 표현의 추상성을 비교한다. 기존 분류가 타당하면 유지한다. 1단계는 경험 표현, 2단계는 관찰 가능한 관계 설명, 3단계는 교과 글의 정보·근거 연결, 4단계는 추상 개념의 적용, 5단계는 설명 모형·논증의 전제와 한계 평가에 초점을 둔다. [교육과정](../data/editorial/curriculum.json)의 단계별 원본 연결 기준어와 주제별 경계를 함께 읽는다.
3. 단계 결정과 별도로 학습 필요성, 실제 활용도, 사고·표현력 확장, 교과 중요성, 여러 맥락으로의 전이, 주제 적합성, 현대적 쓰임, 다른 선정어와의 중복을 평가한다. 판단에 영향을 준 구체적 차이나 학습 장면을 `reason`에 기록한다. 검색 점수는 검토 순서를 정하는 용도로만 쓴다.
4. 충분한 가치가 있으면 선정하고, 다른 단계까지 고려해 핵심 학습 필요가 낮으면 제외한다. 의미·단계·교육 가치가 의문이면 보류한다. 특정 단계에서의 교사 제외 판정은 다른 단계에서도 다시 검토한다. 대표 주제 하나와 필요한 경우 추가 주제 ID를 기록한다.
5. 최근 선정한 유의어·파생어, 해당 단계의 앞뒤 주제, 같은 표제어의 다른 뜻을 대조한다. 용례의 차이를 설명할 수 있을 때만 반복을 허용한다. 같은 표제어를 두 번 선정하면 양쪽 판정에 `repeatReason`이 있어야 한다. 같은 원본·의미·단계는 한 번만 편성한다. 다른 단계에서 같은 뜻을 심화할 때는 이전 회차와 달라지는 학습 활동을 명시한다.
6. 학습 목표를 한 문장으로 설명할 수 있는 어휘끼리 고른다. 학습 흐름에 따라 수업 안 순서를 정하고, 부족한 회차는 후보를 더 모은다. 선정과 편성은 따로 저장하므로 다음 묶음에서 이전 선정어를 편성할 수 있다. 필요하면 독립 모델로 판정과 단계를 교차 검토하고 결과를 작업 이력에 남긴다.

## 다음 묶음 이어서 편집하기

Node 24와 Git, Linux의 flock을 사용한다. 작업 디렉터리는 저장소 최상위다. 외부 API나 별도 npm 패키지 없이 아래 명령을 실행할 수 있다.

```sh
git switch editorial/five-stage-curriculum
git pull --ff-only
node web/scripts/editorial.mjs status
node web/scripts/editorial.mjs next all 150
node web/scripts/editorial.mjs next S2-T06 150
node web/scripts/editorial.mjs lookup 채권
node web/scripts/editorial.mjs pool S4-T31
node web/scripts/editorial.mjs audit
```

`next all`은 기존 교사·초안 및 브랜치 경계 어휘를 우선 제시하고, 이들이 소진되면 나머지 원본 전체를 ID 순으로 포함한다. 주제 조회는 표제어, 원본 뜻, 기존 주제명을 검색하며 기존 링크 유무로 대상을 제한하지 않는다. 짧거나 일반적인 검색어에는 동음어와 비관련 뜻도 섞인다. `next all 150 검색어`로 주제 밖에서도 탐색할 수 있다. `curriculum.json`의 `searchSeeds`는 탐색 표현이다. 원본에 실제 연결한 단계 기준어는 `anchors`에 있다.

같은 원격 작업 브랜치가 선점의 기준이다. 이전 작업자가 남긴 `in-review` 묶음이 있으면 담당자와 작업 이력을 확인하고 그 묶음을 이어 간다. 다른 담당자가 진행 중이면 새 묶음을 선점한다. 신규 묶음 이름과 담당자 이름은 아래 예의 이름을 해당 작업에 맞춰 지정한다.

```sh
node web/scripts/editorial.mjs claim review-002 editor-02 all 150
node web/scripts/editorial.mjs build
node web/scripts/editorial.mjs check
git add web/data/editorial
git commit -m "Claim review-002 vocabulary batch"
git push
node web/scripts/editorial.mjs packet review-002 > /tmp/review-002.json
```

같은 체크아웃에서는 파일 잠금으로 선점을 직렬화한다. 다른 체크아웃에서는 선점 커밋의 일반 push 성공 후 의미 편집을 시작한다. 동시 push가 거절되면 원격 변경을 받아 겹친 선점 ID를 대조하고 새 후보로 대체한 후 검증·push한다. 공개된 선점을 임의로 빼앗거나 강제 push하지 않는다. 중단된 묶음은 같은 ID를 유지하고 담당자 인수 및 이미 검토한 항목을 기록한다.

미편성 선정어는 `pool`로 조회한다. `audit`은 기존 분류와 두 단계 이상 차이 나는 선정어, 같은 표제어·관련 파생형, 교사 기록과 대조할 항목, 빈 회차를 제시한다. 판정자는 서로 다른 개념이나 의도적인 심화인지 원본 뜻과 맥락으로 확인한다.

편집 대상은 `web/data/editorial/batches/<묶음>.json`이다. `sourceIds`는 작업 범위, `reviews`는 판정, `lessons`는 회차다. 초기 단위는 100~200개 또는 한 세부 주제다. 한 어휘의 서로 다른 뜻은 같은 원본 담당 묶음에 추가한다. 선정·제외·보류를 입력한 뒤 모든 선점 ID가 검토되고 의미 대조가 끝나면 상태를 `verified`로 바꾼다. 초안 상태에서 기록한 판정은 완료율에 더해지지 않는다.

```json
{"sourceId":39476,"senseIndex":0,"stage":4,"decision":"선정","topic":"S4-T20","reason":"단어를 의미 있는 가장 작은 단위로 나누게 한다."}
```

회차에는 `topic`, 주제 안에서 1부터 세는 `slot`, 제목, 학습 순으로 정렬한 `items`를 넣는다. 각 항목은 `[sourceId, senseIndex]`다. 프로그램이 교재 전체의 단계별 회차 번호를 계산한다. 제외·보류도 판단의 기준이 된 단계와 대상 뜻을 기록한다. 대표 주제를 확정하기 어려우면 이 두 판정에서 `topic`을 null로 둘 수 있다.

```sh
node web/scripts/editorial.mjs build
node web/scripts/editorial.mjs check
git add web/data/editorial
git commit -m "Verify review-002 vocabulary decisions and update lessons"
git push
```

발간용 데이터는 [교재](../data/editorial/textbook.json), 상세 근거는 묶음별 편집 기록, 보류와 진행률은 별도 파일이다. 생성물을 직접 고쳤을 때 검증 명령이 이를 감지한다. 구조 검증은 원본·기존 분류 파일 해시, ID와 뜻 범위, 주제·단계, 선점·선정·배치 중복, 회차별 분량 및 파생 파일을 검사한다. 오류가 발생하면 마지막 검증 완료 커밋이 기준이다. GitHub Actions는 편집 브랜치 push와 관련 PR에 같은 검사를 실행한다. 통합 전 검사 결과를 확인한다.

검토 묶음이 소진되어도 선정어의 통합 검토와 회차 편집이 남으면 계속한다. 주제 편중·누락·난도 역전을 검토하고, 교육적 가치로 채우기 어려운 수량은 근거와 부족분을 기록한다. 취합된 동일 쟁점이 교육과정이나 교사 기준 변경을 요구할 때, 원본의 대규모 오류·손실 위험, 유료 API 또는 운영 반영이 필요할 때 제안서의 중단 기준을 적용한다. 운영 배포는 사용자 승인 대상이다.

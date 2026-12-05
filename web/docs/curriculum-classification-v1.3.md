# 어휘 분류 v1.3 — 교육적 주제 목록 및 생활 표현 보완

원본 40,000개, 원본 등급과 ID 유지. 기존 534개 세부 주제에 공통 생활 속 표현(행동, 모습·성질, 시간·정도, 위치·방향, 소리·모양) 25개 추가. AI가 작성한 주제별 어휘 목록을 원본 표제어와 대조해 유일하고 단일 의미 또는 가까운 문법적 변이일 때만 연결했다. 다의어는 일부 실제 뜻풀이 문자열을 이용한 명시적 연결을 추가했다. 고등 어휘는 독해 제재별 개념어 목록을 직접 확장했으며, 전문 분야와 의미에서 추정한 나머지는 검토 후보로 남긴다. 자동 분류의 정확도는 평가되지 않았다. 교육과정 성취기준 및 빈도 검증, 실제 학생 학습 데이터, 수능 기출 추가 어휘 수집은 미완료. 원본에 없는 선정 단어는 이번 작업에서 임의로 추가하지 않았다. 기존 학습 기록 키와 원본은 그대로 유지. 단계별 권장 배치와 해당 단계에서 학습할 수 있는 주제의 개수는 다대다 때문에 서로 다를 수 있다.

## 결과
{
  "rows": 40000,
  "senses": 64740,
  "linkedRows": 11552,
  "linkedSenses": 14110,
  "links": 15601,
  "unlinkedRows": 28447,
  "referenceRows": 1,
  "ambiguousFieldSenses": 1257,
  "stages": [
    7410,
    5531,
    9994,
    16910,
    155
  ],
  "linkedStages": [
    2273,
    1621,
    2951,
    4557,
    150
  ],
  "topicsCovered": 324,
  "teacherAgreement": 25,
  "teacherDisagreement": 4,
  "teacherHold": 3,
  "examples": {
    "넘어지다": {
      "grade": 1,
      "stage": 1,
      "status": "candidate",
      "topics": [
        [
          1,
          "1/공통/생활 속 표현/움직임과 행동"
        ],
        [
          3,
          "1/공통/생활 속 표현/움직임과 행동"
        ]
      ]
    },
    "잠깐": {
      "grade": 1,
      "stage": 1,
      "status": "candidate",
      "topics": [
        [
          1,
          "1/공통/생활 속 표현/시간과 정도"
        ]
      ]
    },
    "컴컴하다": {
      "grade": 1,
      "stage": 1,
      "status": "review",
      "topics": []
    },
    "반응": {
      "grade": 2,
      "stage": 3,
      "status": "candidate",
      "topics": [
        [
          1,
          "3/공통/사고와 판단/개념과 관계"
        ],
        [
          3,
          "4/과학/생명과 환경/자극과 반응"
        ],
        [
          4,
          "4/과학/물질과 변화/화학 반응"
        ]
      ]
    },
    "비례 1": {
      "grade": 4,
      "stage": 3,
      "status": "candidate",
      "topics": [
        [
          1,
          "3/수학/관계와 변화/비와 비율"
        ],
        [
          3,
          "4/미술/색과 형태/조형 요소와 원리"
        ],
        [
          4,
          "4/수학/관계와 변화/비례 관계"
        ]
      ]
    },
    "잠재력": {
      "grade": 4,
      "stage": 3,
      "status": "candidate",
      "topics": [
        [
          1,
          "3/도덕/자아와 성장/목표와 실천"
        ]
      ]
    },
    "가공인물": {
      "grade": 5,
      "stage": 5,
      "status": "reference",
      "topics": []
    },
    "가성비": {
      "grade": 5,
      "stage": 3,
      "status": "candidate",
      "topics": [
        [
          1,
          "3/사회/경제와 교류/경제생활"
        ]
      ]
    },
    "간결체": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/문학/문학과 미학/문학 비평"
        ]
      ]
    },
    "감마선": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/과학/힘과 파동/파동과 빛"
        ]
      ]
    },
    "감복하다": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/문학/시와 정서/정서와 태도"
        ]
      ]
    },
    "과점 2": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/경제/시장과 가격/시장 구조"
        ]
      ]
    },
    "관성 2": {
      "grade": 5,
      "stage": 4,
      "status": "candidate",
      "topics": [
        [
          1,
          "4/과학/힘과 운동/운동"
        ]
      ]
    },
    "귀납적": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/공통/사고와 논리/추론과 논증"
        ],
        [
          2,
          "5/공통/사고와 논리/추론과 논증"
        ]
      ]
    },
    "다뉴세문경": {
      "grade": 5,
      "stage": 4,
      "status": "candidate",
      "topics": [
        [
          1,
          "4/역사/인류와 문명/선사 시대"
        ]
      ]
    },
    "당리당략": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/법·정치/민주주의와 시민/선거와 정당"
        ]
      ]
    },
    "연역 2": {
      "grade": 5,
      "stage": 5,
      "status": "candidate",
      "topics": [
        [
          1,
          "5/공통/사고와 논리/추론과 논증"
        ]
      ]
    },
    "특수성": {
      "grade": 5,
      "stage": 3,
      "status": "candidate",
      "topics": [
        [
          1,
          "3/공통/사고와 판단/개념과 관계"
        ]
      ]
    }
  },
  "broadRows": 4784,
  "stageOnlyRows": 23663,
  "strongLinks": 8878,
  "mediumLinks": 6103,
  "reviewLinks": 7770,
  "curatedRows": 568,
  "manualSenseRows": 11,
  "commonRows": 4166,
  "advancedFieldRows": 67,
  "highCuratedRows": 114,
  "matchedCuratedHeadwords": 1213,
  "curatedHeadwords": 2317,
  "version": "1.3-curated",
  "topicStageRows": [
    2029,
    1476,
    3387,
    4787,
    150
  ],
  "curatedLinks": 620
}

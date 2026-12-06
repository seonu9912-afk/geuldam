# 권장 학습 단계 재분류 v1.4.1

기존 v1.3 주제 개선을 보존하고 공식 5등급 17,000행의 권장 학습 단계를 집중 재검토했다. 기초 교과 개념을 보호하고 수능 학술·문학 개념, 뜻풀이의 학술성·추상성·구체성, 이전 등급 어근을 함께 활용했다. 기존 교과/의미 수동 연결을 우선한다. 고등 단계 목표 비율을 강제하지 않았다. 분류별 이유 코드가 여섯 번째 필드에 기록된다. middle-default-review는 확정 중등이 아니라 기존 등급에서 파생된 잠정 단계이다. advanced-candidate-review는 고등 확장 후보이며 실제 학생 수준 검증 전이다. 원본 등급·원본 ID·학습 기록 유지. 말뭉치/교과서/학생 실증 검증 미완료. 주제 연결 여부는 단계 판정과 별개이다.

{
  "rows": 40000,
  "senses": 64740,
  "linkedRows": 11542,
  "linkedSenses": 14092,
  "links": 15579,
  "unlinkedRows": 28457,
  "referenceRows": 1,
  "ambiguousFieldSenses": 1257,
  "stages": [
    7410,
    5531,
    10358,
    15516,
    1185
  ],
  "linkedStages": [
    2273,
    1621,
    3025,
    3839,
    784
  ],
  "topicsCovered": 345,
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
  "broadRows": 4792,
  "stageOnlyRows": 23665,
  "strongLinks": 8858,
  "mediumLinks": 6101,
  "reviewLinks": 7734,
  "curatedRows": 568,
  "manualSenseRows": 11,
  "commonRows": 4166,
  "advancedFieldRows": 41,
  "highCuratedRows": 114,
  "matchedCuratedHeadwords": 1213,
  "curatedHeadwords": 2317,
  "version": "1.4.1-stage-review",
  "topicStageRows": [
    2029,
    1476,
    3461,
    4114,
    752
  ],
  "curatedLinks": 620,
  "stageReasons": {
    "official-base": 22609,
    "curated-topic": 568,
    "manual-sense": 11,
    "middle-default-review": 15265,
    "concrete-familiar": 326,
    "reference": 1,
    "academic-semantic": 715,
    "elementary-anchor": 27,
    "middle-curriculum-anchor": 70,
    "explicit-semantic": 8,
    "middle-anchor": 34,
    "advanced-candidate-review": 136,
    "advanced-anchor": 132,
    "literary-expression": 9,
    "literary-idiom": 74,
    "elementary-curriculum-anchor": 11,
    "advanced-field-anchor": 4
  },
  "grade5Stages": [
    0,
    3,
    393,
    15449,
    1155
  ]
}

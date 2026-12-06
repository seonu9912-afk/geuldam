# 1차 전수 자동 분류 v1.2

40,000 원본 행 전수 처리. v1.1의 과도한 미분류를 완화하기 위해 의미·분야 규칙과 교과 후보를 확대했다. 원본 등급은 권장 단계의 초기값으로만 사용한다. 5등급 중 일부 고급 학술 제재 후보를 5단계로 분리한다. 원본 필드의 전문어 표시는 학교 교육과정상 등재를 보장하지 않는다. 다의어는 의미별 별도 주제/학습 단계에 연결 가능하다. 교사 평정은 참고값이며 예비 연구 데이터이다.

세부 주제 연결은 자동 후보로 표시하고, 교과만 추정된 경우와 단계만 추정된 경우는 검토 목록으로 분리한다. 기존 게임/공식 원본 기록은 변경하지 않는다. 실제 말뭉치 빈도, 전 교과 성취기준 대조, 학생 이해도 검증 전이며 학습 우선순위 확정 및 수능 추가 어휘 수집은 후속 작업이다. 검토 화면에서 대주제·세부 주제 미확정 항목은 학습 기능을 비활성화한다.

{
  "rows": 40000,
  "senses": 64740,
  "linkedRows": 7170,
  "linkedSenses": 8358,
  "links": 9868,
  "unlinkedRows": 32829,
  "referenceRows": 1,
  "ambiguousFieldSenses": 1257,
  "stages": [
    7500,
    5500,
    10007,
    16916,
    77
  ],
  "linkedStages": [
    1119,
    950,
    1978,
    3057,
    66
  ],
  "topicsCovered": 266,
  "teacherAgreement": 26,
  "teacherDisagreement": 3,
  "teacherHold": 3,
  "examples": {
    "반응": {
      "grade": 2,
      "stage": 1,
      "status": "candidate",
      "topics": [
        [
          3,
          "3/과학/생명과 환경/우리 몸"
        ],
        [
          4,
          "3/과학/물질과 변화/용해와 용액"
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
          "3/미술/조형과 표현/표현 방법"
        ],
        [
          4,
          "3/수학/관계와 변화/비와 비율"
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
        ],
        [
          1,
          "5/언어·매체/독서와 작문/글의 구성"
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
          "5/문학/서사와 인간/인물과 심리"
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
  "broadRows": 5101,
  "stageOnlyRows": 27728,
  "strongLinks": 9040,
  "mediumLinks": 828,
  "reviewLinks": 7703
}

# 1차 전수 자동 분류 (v1.1)
원본 40,000개 ID·표제어·뜻·등급 보존. 자동 규칙 107개와 소규모 명시적 배치, 교사 예비 평정은 독립 참고값. 규칙은 분야·표제어·뜻을 결합하고, 분야 배열이 뜻과 불일치하면 임의 매칭하지 않는다. 다의어는 뜻별 링크를 생성하고 학습 기록 키를 분리한다. 한 어휘의 여러 주제 연결을 허용한다. 원본 등급은 초기 단계 기준일 뿐이며 고등은 심화 어휘 후보로 분리한다. 정확한 교과서 출현 빈도, 성취기준 대조, 실제 난도는 아직 검증하지 않았다. 주제 연결이 없으면 검토 대상으로 유지한다. 고유명사·고어 등도 검토 없이 일괄 삭제하지 않는다.

## 결과
{
  "rows": 40000,
  "senses": 64740,
  "linkedRows": 3370,
  "linkedSenses": 3671,
  "links": 3801,
  "unlinkedRows": 36629,
  "referenceRows": 1,
  "ambiguousFieldSenses": 1257,
  "stages": [
    7500,
    5500,
    10007,
    16979,
    14
  ],
  "linkedStages": [
    524,
    440,
    1024,
    1374,
    8
  ],
  "topicsCovered": 244,
  "teacherAgreement": 26,
  "teacherDisagreement": 3,
  "teacherHold": 3,
  "examples": {
    "반응": {
      "grade": 2,
      "stage": 1,
      "status": "review",
      "topics": []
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
  }
}

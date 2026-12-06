"""Convert the editorial workbook into a versioned textbook JSON (no deployment).
Requires Python 3.10+ and openpyxl. Run with --draft for unfinished manuscripts.
"""
import argparse
import json
import sys
import unicodedata
import uuid
from collections import Counter, defaultdict
from pathlib import Path
from openpyxl import load_workbook

LESSONS = ("회차 ID", "단계", "회차", "영역", "학습 주제", "목표 어휘", "편집 상태")
WORDS = ("회차 ID", "단계", "회차", "순번", "학습 어휘", "의미 지정·편집 메모", "품사", "한자", "학습자용 뜻풀이", "예문 1", "예문 2", "유의어", "반의어", "관련 어휘", "사전 출처", "사전 항목 ID·URL", "원고 작성 상태")
NS = uuid.UUID("88b36d93-ec9a-45b7-84a9-07fd76175c61")

def clean(v):
    return unicodedata.normalize("NFC", str(v)).strip() if v is not None else ""

def integer(v):
    if isinstance(v, bool):
        raise ValueError("boolean is not an integer")
    n = int(v)
    if n < 1 or float(v) != n:
        raise ValueError("expected positive integer")
    return n

def read_rows(book, sheet, required):
    rows = book[sheet].iter_rows(values_only=True)
    for row in rows:
        names = [clean(x) for x in row]
        if "회차 ID" in names:
            if len([n for n in names if n]) != len(set(n for n in names if n)):
                raise ValueError(f"{sheet}: duplicate column")
            missing = set(required) - set(names)
            if missing:
                raise ValueError(f"{sheet}: missing columns {sorted(missing)}")
            break
    else:
        raise ValueError(f"{sheet}: header not found")
    for row in rows:
        data = dict(zip(names, row))
        if any(clean(data.get(k)) for k in required):
            yield data

def convert(book, draft=False):
    errors, warnings = [], []
    lessons, positions, ids = {}, set(), set()
    by_word = defaultdict(list)
    incomplete = unconfirmed = generated = 0
    for row in read_rows(book, "회차별 목차", LESSONS):
        lid = clean(row["회차 ID"])
        try:
            stage, number, target = (integer(row[k]) for k in ("단계","회차","목표 어휘"))
            if stage > 5 or not lid or not clean(row["영역"]) or not clean(row["학습 주제"]):
                raise ValueError("invalid lesson fields")
            if lid in lessons or (stage, number) in positions:
                raise ValueError("duplicate lesson")
            positions.add((stage, number))
            lessons[lid] = dict(id=lid, stage=stage, number=number, area=clean(row["영역"]),
                title=clean(row["학습 주제"]), target=target, status=clean(row["편집 상태"]), words=[])
        except (ValueError, TypeError) as exc:
            errors.append(f"lesson {lid}: {exc}")
    if not lessons:
        errors.append("no lessons")
    if set(x["stage"] for x in lessons.values()) != set(range(1,6)):
        warnings.append("not all five stages are represented")
    slots = set()
    for row in read_rows(book, "어휘 원고", WORDS):
        word, lid = clean(row["학습 어휘"]), clean(row["회차 ID"])
        if not word:
            if any(clean(row.get(k)) for k in ("어휘 ID","품사","학습자용 뜻풀이","예문 1","예문 2")):
                errors.append(f"orphan content in empty slot: {lid}/{row['순번']}")
            continue
        try:
            lesson = lessons[lid]
            stage, number, order = (integer(row[k]) for k in ("단계","회차","순번"))
            if (stage,number) != (lesson["stage"],lesson["number"]):
                raise ValueError("lesson stage/number mismatch")
            if (lid,order) in slots:
                raise ValueError("duplicate slot")
            slots.add((lid,order))
            wid = clean(row.get("어휘 ID"))
            if not wid:
                generated += 1
                wid = "tb-"+str(uuid.uuid5(NS, f"{lid}/{order}/{word}"))
            if wid in ids:
                raise ValueError("duplicate word ID")
            ids.add(wid)
            entry = dict(id=wid, order=order, word=word, pos=clean(row["품사"]),
                hanja=clean(row["한자"]), definition=clean(row["학습자용 뜻풀이"]),
                examples=[clean(row[k]) for k in ("예문 1","예문 2")],
                meaningNote=clean(row["의미 지정·편집 메모"]), status=clean(row["원고 작성 상태"]),
                explanation=clean(row.get("어휘 해설 (추가 집필용)")),
                source=dict(name=clean(row["사전 출처"]), ref=clean(row["사전 항목 ID·URL"])))
            for key, col in (("synonyms","유의어"),("antonyms","반의어"),("related","관련 어휘")):
                entry[key] = list(dict.fromkeys(x.strip() for x in clean(row[col]).replace("，",",").split(",") if x.strip()))
            if not all([entry["pos"],entry["definition"],*entry["examples"]]):
                incomplete += 1
            if entry["status"] != "확정":
                unconfirmed += 1
            if bool(entry["source"]["name"]) != bool(entry["source"]["ref"]):
                warnings.append(f"partial source: {lid}/{order} {word}")
            if entry["examples"][0] and entry["examples"][0] == entry["examples"][1]:
                warnings.append(f"identical examples: {lid}/{order} {word}")
            lesson["words"].append(entry)
            by_word[word].append((lid,order,entry["meaningNote"]))
        except (KeyError, ValueError, TypeError) as exc:
            errors.append(f"word {lid}/{row['순번']} {word}: {exc}")
    for lid, lesson in lessons.items():
        lesson["words"].sort(key=lambda w:w["order"])
        if len(lesson["words"]) != lesson["target"]:
            warnings.append(f"target mismatch: {lid} {len(lesson['words'])}/{lesson['target']}")
        if not lesson["words"]:
            (warnings if draft else errors).append(f"empty lesson: {lid}")
        if not draft and lesson["status"] != "확정":
            errors.append(f"unconfirmed lesson: {lid}")
    for word, locations in by_word.items():
        if len(locations)>1:
            warnings.append(f"repeated headword {word}: {locations}")
    for count, label in ((incomplete,"incomplete core content"),(unconfirmed,"unconfirmed words"),(generated,"missing persistent word ID")):
        if count:
            (warnings if draft else errors).append(f"{label}: {count}")
    sorted_lessons = sorted(lessons.values(),key=lambda x:(x["stage"],x["number"]))
    counts = Counter(w["stage"] for w in sorted_lessons for _ in w["words"])
    report = dict(lessons=len(lessons), words=sum(counts.values()), stages=dict(sorted(counts.items())),
        incomplete=incomplete, unconfirmed=unconfirmed, generatedIds=generated, errors=errors, warnings=warnings)
    return dict(schemaVersion=1, mode="draft" if draft else "release", lessons=sorted_lessons), report

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--output", type=Path, help="Optional JSON destination (never writes into public automatically)")
    args=parser.parse_args()
    try:
        book=load_workbook(args.workbook,read_only=True,data_only=True)
        try:
            data,report=convert(book,args.draft)
        finally:
            book.close()
    except (ValueError,KeyError,OSError) as exc:
        print(json.dumps({"errors":[str(exc)]},ensure_ascii=False),file=sys.stderr)
        return 2
    print(json.dumps(report,ensure_ascii=False,indent=2))
    if report["errors"]:
        return 2
    if args.output:
        # Never overwrite an earlier export implicitly.
        with args.output.open("x",encoding="utf-8") as f:
            json.dump(data,f,ensure_ascii=False,indent=2)
            f.write("\n")
    return 0

if __name__=="__main__":
    sys.exit(main())

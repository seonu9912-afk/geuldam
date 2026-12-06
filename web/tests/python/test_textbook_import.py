import importlib.util
import unittest
from pathlib import Path
from openpyxl import Workbook

spec = importlib.util.spec_from_file_location("import_textbook", Path(__file__).parents[2] / "scripts/import-textbook.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

def fixture():
    w=Workbook()
    l=w.active
    l.title="회차별 목차"
    l.append(["교재 원고"])
    l.append(list(m.LESSONS))
    l.append(["1-001",1,1,"생활","몸",2,"확정"])
    l.append(["1-002",1,2,"생활","시간",1,"확정"])
    s=w.create_sheet("어휘 원고")
    s.append(list(m.WORDS)+["어휘 ID"])
    def row(lid,n,order,word,wid):
        return [lid,1,n,order,word,"","명사","","쉬운 뜻",word+"을 읽었다.",word+"을 말했다.","","","","","","확정",wid]
    s.append(row("1-001",1,1,"정수리","tb-a"))
    s.append(row("1-001",1,2,"눈시울","tb-b"))
    s.append(row("1-002",2,1,"이튿날","tb-c"))
    s.append(["1-002",1,2,2,None])
    return w

class ImportTests(unittest.TestCase):
    def test_release_and_variable_lesson_sizes(self):
        data,report=m.convert(fixture())
        self.assertEqual(report["errors"],[])
        self.assertEqual(report["words"],3)
        self.assertEqual([len(x["words"]) for x in data["lessons"]],[2,1])
        self.assertEqual(data["mode"],"release")
    def test_draft_only_missing_content_and_id(self):
        w=fixture()
        s=w["어휘 원고"]
        s.cell(2,9).value=None
        s.cell(2,18).value=None
        a,r=m.convert(w,True)
        b,_=m.convert(w,True)
        self.assertEqual(r["errors"],[])
        self.assertEqual(r["incomplete"],1)
        self.assertEqual(r["generatedIds"],1)
        self.assertEqual(a,b)
        self.assertTrue(m.convert(w)[1]["errors"])
    def test_duplicate_slot_and_id(self):
        w=fixture()
        s=w["어휘 원고"]
        s.cell(3,4).value=1
        self.assertTrue(m.convert(w,True)[1]["errors"])
        s.cell(3,4).value=2
        s.cell(3,18).value="tb-a"
        self.assertTrue(m.convert(w,True)[1]["errors"])
    def test_lesson_mismatch(self):
        w=fixture()
        w["어휘 원고"].cell(2,2).value=2
        self.assertTrue(m.convert(w,True)[1]["errors"])
    def test_stable_explicit_id_after_move_and_edit(self):
        w=fixture()
        s=w["어휘 원고"]
        s.cell(2,1).value="1-002"
        s.cell(2,3).value=2
        s.cell(2,4).value=3
        s.cell(2,9).value="수정된 뜻"
        data,r=m.convert(w,True)
        self.assertEqual(r["errors"],[])
        self.assertEqual(data["lessons"][1]["words"][-1]["id"],"tb-a")
    def test_duplicate_headword_is_warning(self):
        w=fixture()
        w["어휘 원고"].cell(3,5).value="정수리"
        _,r=m.convert(w)
        self.assertEqual(r["errors"],[])
        self.assertTrue(any("repeated headword" in a for a in r["warnings"]))
    def test_empty_slot_with_content_is_error(self):
        w=fixture()
        w["어휘 원고"].cell(5,9).value="남겨진 뜻"
        self.assertTrue(m.convert(w,True)[1]["errors"])

if __name__=="__main__":
    unittest.main()

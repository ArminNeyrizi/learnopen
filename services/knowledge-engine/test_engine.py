import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from pypdf import PdfWriter
from engine import Engine, PDFLinks, canonical, validate_candidates

PAGE='https://www.sanjesh.org/archive'
PDF='https://www.sanjesh.org/example.pdf'
PDF2='https://www.sanjesh.org/mirror.pdf'

class EngineTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.e=Engine(self.temp.name)
    def tearDown(self):
        self.e.db.close();self.temp.cleanup()
    def add(self,url=PDF):
        with self.e.db:
            self.e.register(url,PAGE,'konkur',1405,'synthetic')
    def test_url_policy(self):
        for url in ('http://www.sanjesh.org/a','https://sanjesh.org.evil.test/a',
                    'https://x@sanjesh.org/a','https://sanjesh.org:123/a','https://127.0.0.1/a'):
            with self.assertRaises(ValueError): canonical(url)
        self.assertEqual(canonical(PDF+'#page=1'),PDF)
        self.assertEqual(canonical('https://www8.sanjesh.org/example.pdf'), 'https://www8.sanjesh.org/example.pdf')
        with self.assertRaises(ValueError): canonical('https://www8.sanjesh.org.evil.test/example.pdf')
    def test_queue_indexes(self):
        for extra, expected in (('', 'jobs_ready_queue'), (" AND kind!='analyze'", 'jobs_ready_no_model')):
            plan = self.e.db.execute("EXPLAIN QUERY PLAN SELECT * FROM jobs WHERE state='queued' AND due<=?" + extra + " ORDER BY due,kind,url,page LIMIT 1", (1,)).fetchall()
            self.assertTrue(any(expected in row[3] for row in plan), str([tuple(row) for row in plan]))
    def test_links_and_no_download_without_rights(self):
        self.e.source(PAGE,'konkur',1405)
        html=b'<a href="/example.pdf">book</a><a href="https://evil.test/a.pdf">bad</a>'
        with patch.object(self.e.net,'get',return_value=html) as fetch:
            self.e.tick(10);self.e.tick(10)
        self.assertEqual(fetch.call_count,1)
        self.assertEqual(self.e.report()['rights_pending'],1)
        self.assertEqual(self.e.report()['archived_urls'],0)
        self.assertEqual(self.e.db.execute('SELECT url FROM documents').fetchone()[0],PDF)
    def test_archive_dedup_and_scanned_review(self):
        writer=PdfWriter();writer.add_blank_page(width=100,height=100)
        stream=io.BytesIO();writer.write(stream)
        for url in (PDF,PDF2):
            self.add(url);self.e.authorize(url,'questions','synthetic fixture only',True)
        with patch.object(self.e.net,'get',return_value=stream.getvalue()): self.e.tick(10)
        r=self.e.report();self.assertEqual(r['archived_urls'],2);self.assertEqual(r['unique_pdfs'],1)
        self.assertEqual(r['pages'],[{'status':'needs_ocr_or_review','count':2}])
        self.assertEqual(len(list((Path(self.temp.name)/'objects').glob('*.pdf'))),1)
        self.assertEqual(r['published'],0)
    def test_retry_and_failure(self):
        self.add();self.e.authorize(PDF,'key','synthetic fixture')
        for attempt in range(3):
            with patch.object(self.e.net,'get',return_value=b'not pdf'): self.e.tick(1)
            with self.e.db: self.e.db.execute('UPDATE jobs SET due=0')
        row=self.e.db.execute('SELECT state,attempts FROM jobs').fetchone()
        self.assertEqual(tuple(row),('failed',3))
        self.assertEqual(self.e.report()['archived_urls'],0)
    def test_candidates_require_evidence(self):
        text='1. Synthetic question? Red Blue Green White'
        item={'number':1,'stem':'Synthetic question?','options':['Red','Blue','Green','White'],'needs_figure':False}
        result=validate_candidates([item],text)
        self.assertIsNone(result[0][0]['correct'])
        self.assertEqual(result[0][0]['status'],'needs_human_review')
        with self.assertRaises(ValueError):validate_candidates([{**item,'stem':'Invented question'}],text)
        with self.assertRaises(ValueError):validate_candidates([item,item],text)
    def test_model_opt_in_and_draft_export(self):
        self.add();self.e.authorize(PDF,'questions','synthetic fixture',True)
        text='1. Synthetic question? Red Blue Green White'
        with self.e.db:
            self.e.db.execute("UPDATE jobs SET state='done'")
            self.e.db.execute('INSERT INTO page_text VALUES(?,?,?,?)',(PDF,1,text,'text_ready'))
            self.e.enqueue('analyze',PDF,1)
        item={'number':1,'stem':'Synthetic question?','options':['Red','Blue','Green','White'],'needs_figure':False}
        with patch('engine.analyze',return_value=[item]) as model:
            self.e.tick(2);model.assert_not_called()
            self.e.tick(2,'mock-model');model.assert_called_once()
        out=Path(self.temp.name)/'drafts.jsonl';self.e.export(out)
        result=json.loads(out.read_text());self.assertEqual(result['url'],PDF)
        self.assertIsNone(result['body']['correct']);self.assertEqual(result['body']['status'],'needs_human_review')
    def test_correct_discovery_metadata(self):
        self.add();self.e.authorize(PDF,'questions','synthetic fixture',False,'sampad-7',1404,'booklet 1')
        self.assertEqual(tuple(self.e.db.execute('SELECT category,year,label FROM documents').fetchone()),('sampad-7',1404,'booklet 1'))

if __name__=='__main__': unittest.main()

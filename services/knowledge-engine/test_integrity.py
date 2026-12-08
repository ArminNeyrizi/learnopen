import copy
import unittest
from integrity import digest, evaluate, revision_digest


class IntegrityTests(unittest.TestCase):
    def setUp(self):
        text = 'Synthetic fact for policy testing.'
        self.c = {'content_id': 'fixture', 'revision_id': 'r1', 'domain': 'fixture', 'text': text,
                  'claims': [{'id': 'c1', 'kind': 'fact', 'start': 0, 'end': len(text), 'text': text,
                              'evidence': [{'source_id': 's1', 'source_sha256': digest(text),
                                            'start': 0, 'end': len(text), 'quote': text}]}]}
        self.ctx = {'author_id': 'author', 'sources': {'s1': {'text': text, 'url': 'https://example.invalid/s1',
                    'grounding_allowed': True}}, 'reviewers': {'reviewer': {'fixture'}}}
        self.review = {'reviewer_id': 'reviewer', 'coverage_confirmed': True, 'rights_confirmed': True,
                       'claim_decisions': {'c1': 'supported'}}
        self.bind()

    def bind(self):
        self.review['manifest_sha256'] = revision_digest(self.c, self.ctx['author_id'])

    def check(self, reason=None, **extra):
        decision = evaluate(self.c, **(self.ctx | {'review': self.review} | extra))
        self.assertFalse(decision['publish'])
        self.assertEqual(decision['status'], 'blocked' if reason else 'eligible_for_reviewed_import')
        self.assertEqual(decision['reason'], reason)

    def test_complete(self): self.check()
    def test_no_review(self): self.check('missing_independent_review', review=None)
    def test_empty_claims(self):
        self.c['claims'] = []; self.check('missing_or_excessive_claims')
    def test_fake_source(self):
        self.c['claims'][0]['evidence'][0]['source_id'] = 'fake'; self.check('unapproved_source')
    def test_fake_quote(self):
        self.c['claims'][0]['evidence'][0]['quote'] = 'invented'; self.check('evidence_quote_mismatch')
    def test_source_update(self):
        self.ctx['sources']['s1']['text'] += '!'; self.check('source_version_mismatch')
    def test_modified_revision(self):
        self.c['text'] += ' New unreviewed content.'; self.check('stale_review')
    def test_self_review(self):
        self.review['reviewer_id'] = 'author'; self.ctx['reviewers']['author'] = {'fixture'}
        self.check('unauthorized_reviewer')
    def test_wrong_specialty(self):
        self.ctx['reviewers']['reviewer'] = {'other'}; self.check('unauthorized_reviewer')
    def test_missing_rights(self):
        self.review['rights_confirmed'] = False; self.check('coverage_or_rights_unconfirmed')
    def test_incomplete_coverage(self):
        self.review['coverage_confirmed'] = False; self.check('coverage_or_rights_unconfirmed')
    def test_contradiction(self):
        self.review['claim_decisions']['c1'] = 'contradicted'; self.check('unsupported_claim')
    def test_duplicate_claim(self):
        self.c['claims'].append(copy.deepcopy(self.c['claims'][0])); self.check('invalid_claim')
    def test_model_self_attestation(self):
        self.c['review'] = self.review; self.check('missing_independent_review', review=None)
    def test_tool_receipts(self):
        for kind, tool in [('calculation', 'math'), ('code', 'code'), ('diagram', 'diagram')]:
            with self.subTest(kind=kind):
                self.c['claims'][0]['kind'] = kind; self.bind()
                self.check('missing_or_conflicting_validator_receipt')
                r = {'manifest_sha256': self.review['manifest_sha256'], 'claim_id': 'c1',
                     'validator': tool, 'status': 'passed', 'artifact_sha256': digest('test receipt')}
                self.check(receipts=[r])
                self.check('invalid_validator_receipt', receipts=[r | {'status': 'failed'}])
                self.check('missing_or_conflicting_validator_receipt', receipts=[r, r | {'status': 'failed'}])
                self.check('missing_or_conflicting_validator_receipt', receipts=[r | {'manifest_sha256': 'stale'}])
    def test_persian_exact_span(self):
        text = '\u0645\u062a\u0646 \u0641\u0627\u0631\u0633\u06cc'
        self.c['text'] = text
        self.c['claims'][0].update(text=text, start=0, end=len(text))
        self.ctx['sources']['s1']['text'] = text
        self.c['claims'][0]['evidence'][0].update(quote=text, end=len(text), source_sha256=digest(text))
        self.bind(); self.check()


if __name__ == '__main__': unittest.main()

"""Fail-closed integrity preflight. Trusted inputs must come from the server, not a model."""
import hashlib
import json
from urllib.parse import urlsplit

POLICY_VERSION = 'kie-0.1'
VALIDATORS = {'calculation': 'math', 'code': 'code', 'diagram': 'diagram'}
KINDS = {'fact', *VALIDATORS}


def digest(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def revision_digest(candidate, author_id):
    return digest(json.dumps({'policy': POLICY_VERSION, 'author_id': author_id,
                              'candidate': candidate}, ensure_ascii=False,
                             sort_keys=True, separators=(',', ':'), allow_nan=False))


def need(condition, reason):
    if not condition:
        raise ValueError(reason)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def span(text, start, end):
    need(type(start) is int and type(end) is int and 0 <= start < end <= len(text),
         'invalid_span')
    return text[start:end]


def evaluate(candidate, *, author_id, sources, reviewers, review=None, receipts=()):
    """Return a preflight decision only; no authorization, I/O or publication occurs.

    sources, reviewers, review, receipts and author_id are trusted server records.
    candidate (including claim boundaries and types) is untrusted model output.
    """
    manifest = None
    try:
        need(nonempty(author_id), 'missing_author')
        need(all(nonempty(candidate[k]) for k in ('content_id', 'revision_id', 'domain', 'text')),
             'invalid_revision')
        text, claims = candidate['text'], candidate['claims']
        need(len(text) <= 1_000_000 and isinstance(claims, list) and 0 < len(claims) <= 500,
             'missing_or_excessive_claims')
        manifest = revision_digest(candidate, author_id)
        seen = set()
        for claim in claims:
            cid, kind = claim['id'], claim['kind']
            need(nonempty(cid) and cid not in seen and kind in KINDS, 'invalid_claim')
            seen.add(cid)
            need(span(text, claim['start'], claim['end']) == claim['text'] and nonempty(claim['text']),
                 'claim_text_mismatch')
            evidence = claim['evidence']
            need(isinstance(evidence, list) and 0 < len(evidence) <= 20, 'missing_evidence')
            for ref in evidence:
                src = sources.get(ref['source_id'])
                need(src is not None and src.get('grounding_allowed') is True, 'unapproved_source')
                url = urlsplit(src['url'])
                need(url.scheme == 'https' and url.hostname and not url.username and not url.password,
                     'invalid_source_url')
                need(digest(src['text']) == ref['source_sha256'], 'source_version_mismatch')
                need(nonempty(ref['quote']) and span(src['text'], ref['start'], ref['end']) == ref['quote'],
                     'evidence_quote_mismatch')
            if kind in VALIDATORS:
                matches = [r for r in receipts if r.get('manifest_sha256') == manifest
                           and r.get('claim_id') == cid and r.get('validator') == VALIDATORS[kind]]
                need(len(matches) == 1, 'missing_or_conflicting_validator_receipt')
                r = matches[0]
                need(r.get('status') == 'passed' and nonempty(r.get('artifact_sha256'))
                     and len(r['artifact_sha256']) == 64
                     and all(c in '0123456789abcdef' for c in r['artifact_sha256']),
                     'invalid_validator_receipt')
        need(review is not None, 'missing_independent_review')
        rid = review['reviewer_id']
        need(rid != author_id and candidate['domain'] in reviewers.get(rid, ()), 'unauthorized_reviewer')
        need(review.get('manifest_sha256') == manifest, 'stale_review')
        need(review.get('coverage_confirmed') is True and review.get('rights_confirmed') is True,
             'coverage_or_rights_unconfirmed')
        need(review.get('claim_decisions') == {cid: 'supported' for cid in seen}, 'unsupported_claim')
        return {'status': 'eligible_for_reviewed_import', 'publish': False,
                'policy': POLICY_VERSION, 'manifest_sha256': manifest, 'reason': None}
    except (ValueError, KeyError, TypeError, AttributeError, OverflowError, RecursionError) as exc:
        return {'status': 'blocked', 'publish': False, 'policy': POLICY_VERSION,
                'manifest_sha256': manifest,
                'reason': str(exc) if type(exc) is ValueError else 'invalid_record'}

#!/usr/bin/env python3
"""R9 — independent contract-digest derivation (Need identity proposal §§2.1-2.4). EXPERIMENTAL, NONCLINICAL.

Builds each query's digest projection from the authored program JSON, serializes it canonically
(sorted members, no whitespace; the projection holds only ASCII strings, arrays and objects, so this
equals RFC 8785 here) and hashes it with SHA-256. It never loads libs/pathway-language.

Self-check: the two GERD values must equal R7 case 159's independently derived digests.
Usage: python3 -I digest.py   (prints JSON; exit 1 if a self-check fails)
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
R6 = os.path.join(HERE, '..', 'R6')
R7_GERD = {
    'same': 'b42fb95e42eae70794cc5a0550d0b899a3c9f4aa49c06996b860f4c512869fd0',
    'eo': '8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817',
}


def criterion(expr):
    field, value = expr['eq']
    enum_type, enum_value = value['enum'].split('.', 1)
    return {'field': field['field'][1], 'enumType': enum_type, 'value': enum_value}


def projection(program):
    q = program['nodes'][0]
    c = q['contract']
    vs = program['valueSets'][c['retrieve']['valueSet']]
    expansion = sorted({(e['system'], e['code']) for e in vs['expansion']})
    return {
        'scheme': 'ppl-query-contract-digest/0',
        'languageVersion': program['ppl']['languageVersion'],
        'capabilityProfileVersion': program['ppl']['capabilityProfileVersion'],
        'declaration': {'kind': q['kind'], 'subject': q['subject'], 'output': q['output']},
        'policy': c['policy'],
        'retrieve': {
            'recordType': c['retrieve']['type'],
            'sources': sorted(c['retrieve']['sources']),
            'valueSet': {
                'id': c['retrieve']['valueSet'],
                'expansion': [{'system': s, 'code': k} for s, k in expansion],
                'coveredSystems': sorted(set(vs['coveredSystems'])),
            },
        },
        'corrections': {'authority': c['corrections']['authority']},
        'admissible': {
            'episode': c['admissible']['episode'],
            'encounter': c['admissible']['encounter'],
            'assertionKind': sorted(set(c['admissible']['assertionKind']['in'])),
        },
        'establishes': criterion(c['establishes']),
        'refutes': criterion(c['refutes']),
    }


def digest(path):
    with open(path, encoding='utf-8') as f:
        program = json.load(f)
    canonical = json.dumps(projection(program), sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    assert canonical.isascii()
    return hashlib.sha256(canonical.encode('utf-8')).hexdigest()


out = {}
for x in ('gerd', 'uti'):
    out[x] = {
        'same': digest(os.path.join(R6, f'{x}-education.companion.ppl.json')),
        'eo': digest(os.path.join(HERE, f'{x}-education.episode-only.ppl.json')),
    }
ok = out['gerd'] == R7_GERD
print(json.dumps({'digests': out, 'gerdMatchesR7Case159': ok}, indent=2))
sys.exit(0 if ok else 1)

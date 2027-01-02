/**
 * Test data copied once from the historical JSON under docs/superpowers/records/pathway-language, so that no test
 * reads that JSON (R-EDGE-4, card P5.11). The files under docs/ stay as they are, as history. Every value here is a
 * copy: nothing was changed, and members no test reads were left out.
 *
 *   PROGRAM_EXAMPLES  programs/examples/PPL-*.json: id, entryPoints, input and expected of each of the 16 examples
 *   UTI_PATIENTS      gap-analysis/uti-treatment/expected.json: its 16 patients, with the expected drug results
 *   UTI_SCENARIOS     the records that gap-analysis/uti-treatment/run.js (its `scen`) builds for each patient
 *   R1_SKETCHES       provider-assessment-loop/artifacts/R1/*.sketch.ppl.json: the package id and the one action read
 */
/* eslint-disable */
// prettier-ignore
type Plain = any;

export const PROGRAM_EXAMPLES: readonly Plain[] = [
  {
    "id": "PPL-01",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r1"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r1:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "EstablishedTrue",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": true,
            "supportingEvidenceIds": [
              "s1/r1@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        }
      },
      "causeAttribution": [],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True: the schematic scope is unconditional, and says so explicitly"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(true, [s1/r1@1])",
          "because": "S1 Current(s1/r1@1); S2 InDomain (demo-cs#item-x); S3 Admissible (E1, N1, ClinicianDocumented); S5 establishes True, refutes False, so Supporting; S6 cells s1 and s2 Complete, no gap: rule 2"
        },
        {
          "output": "p.demo",
          "source": "/nodes/1/expr",
          "result": "True",
          "because": "evidenceValue: Known(true) projects to True with the same supporting IDs (contract 5.2)"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/2/status",
          "result": "True",
          "because": "all(True, True) = True; support is the union of both operands' support"
        }
      ]
    }
  },
  {
    "id": "PPL-02",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r2"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Denied",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r2:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "EstablishedFalse",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": false,
            "supportingEvidenceIds": [
              "s1/r2@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s1/r2@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s1/r2@1"
          ]
        }
      },
      "causeAttribution": [],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(false, [s1/r2@1])",
          "because": "S1 Current(s1/r2@1); S2 InDomain; S3 Admissible; S5 refutes True, establishes False, so Refuting; S6 cells s1 and s2 Complete (cov-all), no gap: rule 3. The false value rests on the explicit Denied record AND complete coverage, never on absence"
        },
        {
          "output": "p.demo",
          "source": "/nodes/1/expr",
          "result": "False",
          "because": "evidenceValue: Known(false) projects to False with the same supporting IDs"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/2/status",
          "result": "False",
          "because": "all(True, False) = False; support is the deciding False operand's support. Not established for this schematic finding only; nothing else is concluded"
        }
      ]
    }
  },
  {
    "id": "PPL-03",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "UnresolvedPatientEvidence",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Unresolved",
            "causes": [
              "Missing"
            ],
            "candidateEvidenceIds": []
          }
        },
        "p.demo": {
          "decision": {
            "value": "Unknown",
            "causes": [
              "Missing"
            ]
          },
          "candidateEvidenceIds": []
        },
        "f.demo": {
          "status": {
            "value": "Unknown",
            "causes": [
              "Missing"
            ]
          },
          "candidateEvidenceIds": []
        }
      },
      "causeAttribution": [
        {
          "cause": "Missing",
          "origin": "query",
          "stage": "S6",
          "reason": "NoInDomainRecord"
        }
      ],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Unresolved{Missing}",
          "because": "No record; cells s1 and s2 Complete; rule 5 with no in-domain record seen: Missing. Complete coverage with no record is not an explicit negative (contract 1.5, 4.2)"
        },
        {
          "output": "p.demo",
          "source": "/nodes/1/expr",
          "result": "Unknown(Missing)",
          "because": "evidenceValue: Unresolved(C) projects to Unknown(C), causes unchanged"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/2/status",
          "result": "Unknown(Missing)",
          "because": "all(True, Unknown(Missing)) = Unknown(Missing). Never False: no explicit negative exists"
        }
      ]
    }
  },
  {
    "id": "PPL-04",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "note": "Synthetic preview context. Not patient data and not from the GERD source. No evidence records are supplied: the record type, sources and envelope are part of H-EVIDENCE, so no snapshot content could be read.",
      "snapshot": "snap-g1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P-synthetic-1",
        "episode": {
          "known": "E-synthetic-1"
        },
        "encounter": {
          "known": "N-synthetic-1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "preview"
      },
      "records": [],
      "retractions": [],
      "coverage": [],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-SCOPE",
            "location": "/applicability/expr/hole"
          },
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-EVIDENCE",
            "location": "/nodes/0/contract/hole"
          },
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-URGENCY",
            "location": "/nodes/2/urgency/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.alarm",
            "applicability"
          ],
          [
            "f.alarm",
            "p.alarm"
          ],
          [
            "p.alarm",
            "q.pd"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "applicability",
            "holes": [
              "H-SCOPE"
            ]
          },
          {
            "output": "f.alarm.status",
            "holes": [
              "H-EVIDENCE",
              "H-SCOPE"
            ]
          },
          {
            "output": "f.alarm.urgency",
            "holes": [
              "H-URGENCY"
            ]
          },
          {
            "output": "p.alarm",
            "holes": [
              "H-EVIDENCE"
            ]
          },
          {
            "output": "q.pd",
            "holes": [
              "H-EVIDENCE"
            ]
          }
        ],
        "inspectable": {
          "f.alarm.label": "Progressive dysphagia (particularly solids before liquids)",
          "f.alarm.heading": "ALARM SYMPTOMS REQUIRING IMMEDIATE EVALUATION",
          "f.alarm.cites": [
            "src.gerd.l85-86"
          ]
        }
      },
      "outputs": {
        "applicability": {
          "marker": {
            "holes": [
              "H-SCOPE"
            ]
          }
        },
        "q.pd": {
          "marker": {
            "holes": [
              "H-EVIDENCE"
            ]
          },
          "stagesRun": []
        },
        "p.alarm": {
          "marker": {
            "holes": [
              "H-EVIDENCE"
            ]
          }
        },
        "f.alarm": {
          "status": {
            "marker": {
              "holes": [
                "H-EVIDENCE",
                "H-SCOPE"
              ]
            }
          },
          "urgency": {
            "marker": {
              "holes": [
                "H-URGENCY"
              ]
            }
          }
        }
      },
      "causeAttribution": [],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "Marker[H-SCOPE]",
          "because": "The expression is a hole of type Decision; it is not Unknown and carries no patient cause"
        },
        {
          "output": "q.pd",
          "source": "/nodes/0/contract",
          "result": "Marker[H-EVIDENCE]",
          "because": "Whole-contract hole: no envelope, so no evidence stage runs and nothing in any chart is read. A hole is never patient uncertainty and never requests patient data (Stage A 2.3)"
        },
        {
          "output": "p.alarm",
          "source": "/nodes/1/expr",
          "result": "Marker[H-EVIDENCE]",
          "because": "evidenceValue of a marked output keeps the marker"
        },
        {
          "output": "f.alarm.status",
          "source": "/nodes/2/status",
          "result": "Marker[H-EVIDENCE, H-SCOPE]",
          "because": "Both operands are marked; a marker is never simplified away by Kleene composition"
        },
        {
          "output": "f.alarm.urgency",
          "source": "/nodes/2/urgency",
          "result": "Marker[H-URGENCY]",
          "because": "Attribute hole; it marks only this attribute"
        }
      ]
    }
  },
  {
    "id": "PPL-05a",
    "entryPoints": [
      "compile",
      "compilePreview"
    ],
    "input": null,
    "expected": {
      "state": "InvalidProgram",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": false,
        "diagnostics": [
          {
            "code": "UNDEFINED_REFERENCE",
            "location": "/nodes/1/expr/evidenceValue/ref",
            "message": "No declaration 'q.demo.missing' (Stage A 10.1 step 6)"
          }
        ]
      },
      "preview": {
        "outcome": "CompileFailure",
        "sameDiagnostics": true
      },
      "outputs": null,
      "causeAttribution": null,
      "trace": [
        {
          "output": "compile",
          "source": "/nodes/1/expr/evidenceValue/ref",
          "result": "CompileFailure",
          "because": "References are resolved before typing; preview fails too, because an invalid program is not an incomplete one (Stage A 2.3, 10.1)"
        }
      ]
    }
  },
  {
    "id": "PPL-05b",
    "entryPoints": [
      "compile",
      "compilePreview"
    ],
    "input": null,
    "expected": {
      "state": "InvalidProgram",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": false,
        "diagnostics": [
          {
            "code": "TYPE_MISMATCH",
            "location": "/nodes/2/status/all/2",
            "message": "all requires Decision operands; found enum AssertionValue (Stage A 4.3, 10.1 step 4)"
          }
        ]
      },
      "preview": {
        "outcome": "CompileFailure",
        "sameDiagnostics": true
      },
      "outputs": null,
      "causeAttribution": null,
      "trace": [
        {
          "output": "compile",
          "source": "/nodes/2/status/all/2",
          "result": "CompileFailure",
          "because": "An enum literal is not a Decision; there is no implicit coercion. Enum literals are typed only inside a query criterion over a candidate field"
        }
      ]
    }
  },
  {
    "id": "PPL-06a",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r1"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r1:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-URGENCY-DEMO",
            "location": "/nodes/2/urgency/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "f.demo.urgency",
            "holes": [
              "H-URGENCY-DEMO"
            ]
          }
        ],
        "inspectable": {
          "f.demo.label": "Schematic finding: demonstration item affirmed (nonclinical)"
        }
      },
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": true,
            "supportingEvidenceIds": [
              "s1/r1@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ],
          "urgency": {
            "marker": {
              "holes": [
                "H-URGENCY-DEMO"
              ]
            }
          }
        }
      },
      "causeAttribution": [],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True: the schematic scope is unconditional, and says so explicitly"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(true, [s1/r1@1])",
          "because": "S1 Current(s1/r1@1); S2 InDomain (demo-cs#item-x); S3 Admissible (E1, N1, ClinicianDocumented); S5 establishes True, refutes False, so Supporting; S6 cells s1 and s2 Complete, no gap: rule 2"
        },
        {
          "output": "p.demo",
          "source": "/nodes/1/expr",
          "result": "True",
          "because": "evidenceValue: Known(true) projects to True with the same supporting IDs (contract 5.2)"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/2/status",
          "result": "True",
          "because": "all(True, True) = True; support is the union of both operands' support"
        },
        {
          "output": "f.demo.urgency",
          "source": "/nodes/2/urgency",
          "result": "Marker[H-URGENCY-DEMO]",
          "because": "Attribute hole; it marks only this attribute, never the status, which stays True"
        }
      ]
    }
  },
  {
    "id": "PPL-06b",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r2"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Denied",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r2:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-URGENCY-DEMO",
            "location": "/nodes/2/urgency/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "f.demo.urgency",
            "holes": [
              "H-URGENCY-DEMO"
            ]
          }
        ],
        "inspectable": {
          "f.demo.label": "Schematic finding: demonstration item affirmed (nonclinical)"
        }
      },
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": false,
            "supportingEvidenceIds": [
              "s1/r2@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s1/r2@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s1/r2@1"
          ],
          "urgency": {
            "marker": {
              "holes": [
                "H-URGENCY-DEMO"
              ]
            }
          }
        }
      },
      "causeAttribution": [],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(false, [s1/r2@1])",
          "because": "S1 Current(s1/r2@1); S2 InDomain; S3 Admissible; S5 refutes True, establishes False, so Refuting; S6 cells s1 and s2 Complete (cov-all), no gap: rule 3. The false value rests on the explicit Denied record AND complete coverage, never on absence"
        },
        {
          "output": "p.demo",
          "source": "/nodes/1/expr",
          "result": "False",
          "because": "evidenceValue: Known(false) projects to False with the same supporting IDs"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/2/status",
          "result": "False",
          "because": "all(True, False) = False; support is the deciding False operand's support. Not established for this schematic finding only; nothing else is concluded"
        },
        {
          "output": "f.demo.urgency",
          "source": "/nodes/2/urgency",
          "result": "Marker[H-URGENCY-DEMO]",
          "because": "Attribute hole; it marks only this attribute, never the status, which stays False"
        }
      ]
    }
  },
  {
    "id": "PPL-06c",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-URGENCY-DEMO",
            "location": "/nodes/2/urgency/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "f.demo.urgency",
            "holes": [
              "H-URGENCY-DEMO"
            ]
          }
        ],
        "inspectable": {
          "f.demo.label": "Schematic finding: demonstration item affirmed (nonclinical)"
        }
      },
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Unresolved",
            "causes": [
              "Missing"
            ],
            "candidateEvidenceIds": []
          }
        },
        "p.demo": {
          "decision": {
            "value": "Unknown",
            "causes": [
              "Missing"
            ]
          },
          "candidateEvidenceIds": []
        },
        "f.demo": {
          "status": {
            "value": "Unknown",
            "causes": [
              "Missing"
            ]
          },
          "candidateEvidenceIds": [],
          "urgency": {
            "marker": {
              "holes": [
                "H-URGENCY-DEMO"
              ]
            }
          }
        }
      },
      "causeAttribution": [
        {
          "cause": "Missing",
          "origin": "query",
          "stage": "S6",
          "reason": "NoInDomainRecord"
        }
      ],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Unresolved{Missing}",
          "because": "No record; cells s1 and s2 Complete; rule 5 with no in-domain record seen: Missing. Complete coverage with no record is not an explicit negative (contract 1.5, 4.2)"
        },
        {
          "output": "p.demo",
          "source": "/nodes/1/expr",
          "result": "Unknown(Missing)",
          "because": "evidenceValue: Unresolved(C) projects to Unknown(C), causes unchanged"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/2/status",
          "result": "Unknown(Missing)",
          "because": "all(True, Unknown(Missing)) = Unknown(Missing). Never False: no explicit negative exists"
        },
        {
          "output": "f.demo.urgency",
          "source": "/nodes/2/urgency",
          "result": "Marker[H-URGENCY-DEMO]",
          "because": "Attribute hole; it marks only this attribute, never the status, which stays Unknown"
        }
      ]
    }
  },
  {
    "id": "PPL-07a",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r1"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r1:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "EstablishedTrue",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.alt"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": true,
            "supportingEvidenceIds": [
              "s1/r1@1"
            ]
          }
        },
        "q.alt": {
          "evidence": {
            "status": "Known",
            "value": true,
            "supportingEvidenceIds": [
              "s1/r1@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        },
        "p.alt": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        }
      },
      "causeAttribution": [
        {
          "query": "q.alt",
          "attribution": []
        },
        {
          "query": "q.demo",
          "attribution": []
        }
      ],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(true, [s1/r1@1])",
          "because": "EA-001: one current Affirmed record, coverage Complete: Known(true)"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Known(true, [s1/r1@1])",
          "because": "The same record is in q.alt's source scope (s1) and admissible (ClinicianDocumented): Known(true). Its own S1-S6 run, not q.demo's"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "True",
          "because": "evidenceValue projects q.demo (contract 5.2)"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "True",
          "because": "evidenceValue projects q.alt (contract 5.2)"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "True",
          "because": "all(True, True, True) = True; support from every operand, s1/r1@1 once"
        }
      ]
    }
  },
  {
    "id": "PPL-07b",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r1"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r1:1"
          }
        },
        {
          "key": {
            "source": "s2",
            "localId": "r2"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Denied",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s2:r2:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "UnresolvedPatientEvidence",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.alt"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Unresolved",
            "causes": [
              "Conflicting"
            ],
            "candidateEvidenceIds": [
              "s1/r1@1",
              "s2/r2@1"
            ]
          }
        },
        "q.alt": {
          "evidence": {
            "status": "Known",
            "value": true,
            "supportingEvidenceIds": [
              "s1/r1@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "Unknown",
            "causes": [
              "Conflicting"
            ]
          },
          "candidateEvidenceIds": [
            "s1/r1@1",
            "s2/r2@1"
          ]
        },
        "p.alt": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r1@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "Unknown",
            "causes": [
              "Conflicting"
            ]
          },
          "candidateEvidenceIds": [
            "s1/r1@1",
            "s2/r2@1"
          ]
        }
      },
      "causeAttribution": [
        {
          "query": "q.alt",
          "attribution": []
        },
        {
          "query": "q.demo",
          "attribution": [
            {
              "cause": "Conflicting",
              "origin": "query",
              "stage": "S6",
              "reason": "AssertionConflict",
              "refs": [
                "s1/r1@1",
                "s2/r2@1"
              ]
            }
          ]
        }
      ],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Unresolved{Conflicting}",
          "because": "EA-007: an Affirmed and a Denied record in its scope: Unresolved{Conflicting}"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Known(true, [s1/r1@1])",
          "because": "Sources [s1]: s2/r2 is outside its envelope, s1/r1 supports; cell s1 Complete: Known(true)"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "Unknown(Conflicting)",
          "because": "evidenceValue projects q.demo (contract 5.2)"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "True",
          "because": "evidenceValue projects q.alt (contract 5.2)"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "Unknown(Conflicting)",
          "because": "all(True, Unknown(Conflicting), True) = Unknown(Conflicting); causes and candidates from the Unknown operand only"
        }
      ]
    }
  },
  {
    "id": "PPL-07c",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r115"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "PatientReport",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r115:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "UnresolvedPatientEvidence",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.alt"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": true,
            "supportingEvidenceIds": [
              "s1/r115@1"
            ]
          }
        },
        "q.alt": {
          "evidence": {
            "status": "Unresolved",
            "causes": [
              "Inadmissible"
            ],
            "candidateEvidenceIds": [
              "s1/r115@1"
            ]
          }
        },
        "p.demo": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": [
            "s1/r115@1"
          ]
        },
        "p.alt": {
          "decision": {
            "value": "Unknown",
            "causes": [
              "Inadmissible"
            ]
          },
          "candidateEvidenceIds": [
            "s1/r115@1"
          ]
        },
        "f.demo": {
          "status": {
            "value": "Unknown",
            "causes": [
              "Inadmissible"
            ]
          },
          "candidateEvidenceIds": [
            "s1/r115@1"
          ]
        }
      },
      "causeAttribution": [
        {
          "query": "q.alt",
          "attribution": [
            {
              "cause": "Inadmissible",
              "origin": "query",
              "stage": "S6",
              "reason": "InadmissibleSeen"
            }
          ]
        },
        {
          "query": "q.demo",
          "attribution": []
        }
      ],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(true, [s1/r115@1])",
          "because": "assertionKind in [ClinicianDocumented, PatientReport]: the PatientReport record is admissible and Affirmed: Known(true)"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Unresolved{Inadmissible}",
          "because": "EA-115a: assertionKind in [ClinicianDocumented] only: the record is inadmissible: Unresolved{Inadmissible}"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "True",
          "because": "evidenceValue projects q.demo (contract 5.2)"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "Unknown(Inadmissible)",
          "because": "evidenceValue projects q.alt (contract 5.2)"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "Unknown(Inadmissible)",
          "because": "all(True, True, Unknown(Inadmissible)) = Unknown(Inadmissible); candidates from the Unknown operand only"
        }
      ]
    }
  },
  {
    "id": "PPL-07d",
    "entryPoints": [
      "compile",
      "evaluate"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s2",
            "localId": "r2"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Denied",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s2:r2:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "EstablishedFalse",
      "compile": {
        "outcome": "Compiled",
        "wellFormed": true,
        "diagnostics": [],
        "dependencyEdges": [
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.alt"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": null,
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": false,
            "supportingEvidenceIds": [
              "s2/r2@1"
            ]
          }
        },
        "q.alt": {
          "evidence": {
            "status": "Unresolved",
            "causes": [
              "Missing"
            ],
            "candidateEvidenceIds": []
          }
        },
        "p.demo": {
          "decision": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s2/r2@1"
          ]
        },
        "p.alt": {
          "decision": {
            "value": "Unknown",
            "causes": [
              "Missing"
            ]
          },
          "candidateEvidenceIds": []
        },
        "f.demo": {
          "status": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s2/r2@1"
          ]
        }
      },
      "causeAttribution": [
        {
          "query": "q.alt",
          "attribution": [
            {
              "cause": "Missing",
              "origin": "query",
              "stage": "S6",
              "reason": "NoInDomainRecord"
            }
          ]
        },
        {
          "query": "q.demo",
          "attribution": []
        }
      ],
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(false, [s2/r2@1])",
          "because": "One current Denied record in s2, coverage Complete: Known(false)"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Unresolved{Missing}",
          "because": "Sources [s1]: no record in scope, cell s1 Complete: Unresolved{Missing}. Complete coverage with no record is not an explicit negative"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "False",
          "because": "evidenceValue projects q.demo (contract 5.2)"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "Unknown(Missing)",
          "because": "evidenceValue projects q.alt (contract 5.2)"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "False",
          "because": "all(True, False, Unknown(Missing)) = False; support from the False operand only. q.alt's uncertainty stays visible in its own output"
        }
      ]
    }
  },
  {
    "id": "PPL-08a",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r2"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Denied",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r2:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-ALT-EST",
            "location": "/nodes/1/contract/establishes/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.both",
            "applicability"
          ],
          [
            "f.both",
            "p.alt"
          ],
          [
            "f.both",
            "p.demo"
          ],
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "f.both.status",
            "holes": [
              "H-ALT-EST"
            ]
          },
          {
            "output": "p.alt",
            "holes": [
              "H-ALT-EST"
            ]
          },
          {
            "output": "q.alt",
            "holes": [
              "H-ALT-EST"
            ]
          }
        ],
        "inspectable": {
          "f.both.label": "Schematic finding: both demonstration queries (nonclinical)",
          "f.demo.label": "Schematic finding: demonstration item affirmed (nonclinical)"
        }
      },
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Known",
            "value": false,
            "supportingEvidenceIds": [
              "s1/r2@1"
            ]
          }
        },
        "q.alt": {
          "marker": {
            "holes": [
              "H-ALT-EST"
            ]
          },
          "stagesRun": [
            "S1",
            "S2",
            "S3",
            "S4",
            "S5"
          ]
        },
        "p.demo": {
          "decision": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s1/r2@1"
          ]
        },
        "p.alt": {
          "marker": {
            "holes": [
              "H-ALT-EST"
            ]
          }
        },
        "f.demo": {
          "status": {
            "value": "False"
          },
          "supportingEvidenceIds": [
            "s1/r2@1"
          ]
        },
        "f.both": {
          "status": {
            "marker": {
              "holes": [
                "H-ALT-EST"
              ]
            }
          }
        }
      },
      "causeAttribution": [
        {
          "query": "q.demo",
          "attribution": []
        }
      ],
      "queryPreview": {
        "q.alt": {
          "queryAuthoring": "Incomplete",
          "stagesRun": [
            "S1",
            "S2",
            "S3",
            "S4",
            "S5"
          ],
          "snapshotStatements": "ValidatedNotRead",
          "criteria": [
            {
              "record": "s1/r2@1",
              "establishes": "Marker[H-ALT-EST]",
              "refutes": "True"
            }
          ]
        },
        "q.demo": {
          "queryAuthoring": "Complete",
          "stagesRun": [
            "S1",
            "S2",
            "S3",
            "S4",
            "S5",
            "S6"
          ],
          "snapshotStatements": "ReadByS6"
        }
      },
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Known(false, [s1/r2@1])",
          "because": "EA-002: the explicit Denied record s1/r2 with complete coverage: Known(false)"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Marker[H-ALT-EST]",
          "because": "Criterion hole H-ALT-EST: the query stays marked; preview-query evaluation runs S1–S5 (refutes only), with no S6 and no evidence"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "False",
          "because": "evidenceValue projects q.demo (contract 5.2)"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "Marker[H-ALT-EST]",
          "because": "evidenceValue of a marked output keeps the marker"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "False",
          "because": "all(True, False) = False; f.demo does not read q.alt, so its hole does not affect it"
        },
        {
          "output": "f.both.status",
          "source": "/nodes/5/status",
          "result": "Marker[H-ALT-EST]",
          "because": "An operand is marked; Boolean simplification never removes a marker, even beside a decisive False"
        }
      ]
    }
  },
  {
    "id": "PPL-08b",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r1"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r1:1"
          }
        },
        {
          "key": {
            "source": "s2",
            "localId": "r2"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Denied",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s2:r2:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-ALT",
            "location": "/nodes/1/contract/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.both",
            "applicability"
          ],
          [
            "f.both",
            "p.alt"
          ],
          [
            "f.both",
            "p.demo"
          ],
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "f.both.status",
            "holes": [
              "H-ALT"
            ]
          },
          {
            "output": "p.alt",
            "holes": [
              "H-ALT"
            ]
          },
          {
            "output": "q.alt",
            "holes": [
              "H-ALT"
            ]
          }
        ],
        "inspectable": {
          "f.both.label": "Schematic finding: both demonstration queries (nonclinical)",
          "f.demo.label": "Schematic finding: demonstration item affirmed (nonclinical)"
        }
      },
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "evidence": {
            "status": "Unresolved",
            "causes": [
              "Conflicting"
            ],
            "candidateEvidenceIds": [
              "s1/r1@1",
              "s2/r2@1"
            ]
          }
        },
        "q.alt": {
          "marker": {
            "holes": [
              "H-ALT"
            ]
          },
          "stagesRun": []
        },
        "p.demo": {
          "decision": {
            "value": "Unknown",
            "causes": [
              "Conflicting"
            ]
          },
          "candidateEvidenceIds": [
            "s1/r1@1",
            "s2/r2@1"
          ]
        },
        "p.alt": {
          "marker": {
            "holes": [
              "H-ALT"
            ]
          }
        },
        "f.demo": {
          "status": {
            "value": "Unknown",
            "causes": [
              "Conflicting"
            ]
          },
          "candidateEvidenceIds": [
            "s1/r1@1",
            "s2/r2@1"
          ]
        },
        "f.both": {
          "status": {
            "marker": {
              "holes": [
                "H-ALT"
              ]
            }
          }
        }
      },
      "causeAttribution": [
        {
          "query": "q.demo",
          "attribution": [
            {
              "cause": "Conflicting",
              "origin": "query",
              "stage": "S6",
              "reason": "AssertionConflict",
              "refs": [
                "s1/r1@1",
                "s2/r2@1"
              ]
            }
          ]
        }
      ],
      "queryPreview": {
        "q.alt": {
          "queryAuthoring": "Incomplete",
          "stagesRun": [],
          "snapshotStatements": "ValidatedNotRead",
          "criteria": []
        },
        "q.demo": {
          "queryAuthoring": "Complete",
          "stagesRun": [
            "S1",
            "S2",
            "S3",
            "S4",
            "S5",
            "S6"
          ],
          "snapshotStatements": "ReadByS6"
        }
      },
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Unresolved{Conflicting}",
          "because": "EA-007: an Affirmed and a Denied record in its scope: Unresolved{Conflicting}"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Marker[H-ALT]",
          "because": "Whole-contract hole: no evidence stage runs"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "Unknown(Conflicting)",
          "because": "evidenceValue projects q.demo (contract 5.2)"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "Marker[H-ALT]",
          "because": "evidenceValue of a marked output keeps the marker"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "Unknown(Conflicting)",
          "because": "all(True, Unknown(Conflicting)) = Unknown(Conflicting): patient uncertainty, not a hole"
        },
        {
          "output": "f.both.status",
          "source": "/nodes/5/status",
          "result": "Marker[H-ALT]",
          "because": "An operand is marked; the marker is kept and carries no patient cause"
        }
      ]
    }
  },
  {
    "id": "PPL-08c",
    "entryPoints": [
      "compile",
      "compilePreview",
      "evaluatePreview"
    ],
    "input": {
      "snapshot": "snap-1",
      "supersedesSnapshot": null,
      "context": {
        "subject": "P1",
        "episode": {
          "known": "E1"
        },
        "encounter": {
          "known": "N1"
        },
        "clock": "2026-01-01T00:00:00Z",
        "mode": "nonclinical"
      },
      "records": [
        {
          "key": {
            "source": "s1",
            "localId": "r1"
          },
          "revision": "1",
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "episode": "E1",
          "encounter": "N1",
          "concept": {
            "system": "demo-cs",
            "code": "item-x"
          },
          "assertion": "Affirmed",
          "assertionKind": "ClinicianDocumented",
          "author": {
            "actor": "u1",
            "permissions": []
          },
          "provenance": {
            "acquisition": "a0",
            "sourceRecordRef": "s1:r1:1"
          }
        }
      ],
      "retractions": [],
      "coverage": [
        {
          "id": "cov-all",
          "appliesTo": {
            "snapshot": "snap-1"
          },
          "recordType": "demo-model/DemoAssessment@0.1",
          "subject": "P1",
          "sources": [
            "s1",
            "s2"
          ],
          "status": "Complete",
          "attestedBy": "demo-adapter@1"
        }
      ],
      "failures": [],
      "rejectedItems": []
    },
    "expected": {
      "state": "IncompleteAuthoring",
      "compile": {
        "outcome": "CompileFailure",
        "wellFormed": true,
        "diagnostics": [
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-ALT",
            "location": "/nodes/1/contract/hole"
          },
          {
            "code": "UNRESOLVED_AUTHORING_HOLE",
            "hole": "H-DEMO-REF",
            "location": "/nodes/0/contract/refutes/hole"
          }
        ],
        "dependencyEdges": [
          [
            "f.both",
            "applicability"
          ],
          [
            "f.both",
            "p.alt"
          ],
          [
            "f.both",
            "p.demo"
          ],
          [
            "f.demo",
            "applicability"
          ],
          [
            "f.demo",
            "p.demo"
          ],
          [
            "p.alt",
            "q.alt"
          ],
          [
            "p.demo",
            "q.demo"
          ]
        ]
      },
      "preview": {
        "outcome": "PreviewPackage",
        "publication": "Blocked",
        "markers": [
          {
            "output": "f.both.status",
            "holes": [
              "H-ALT",
              "H-DEMO-REF"
            ]
          },
          {
            "output": "f.demo.status",
            "holes": [
              "H-DEMO-REF"
            ]
          },
          {
            "output": "p.alt",
            "holes": [
              "H-ALT"
            ]
          },
          {
            "output": "p.demo",
            "holes": [
              "H-DEMO-REF"
            ]
          },
          {
            "output": "q.alt",
            "holes": [
              "H-ALT"
            ]
          },
          {
            "output": "q.demo",
            "holes": [
              "H-DEMO-REF"
            ]
          }
        ],
        "inspectable": {
          "f.both.label": "Schematic finding: both demonstration queries (nonclinical)",
          "f.demo.label": "Schematic finding: demonstration item affirmed (nonclinical)"
        }
      },
      "outputs": {
        "applicability": {
          "decision": {
            "value": "True"
          },
          "supportingEvidenceIds": []
        },
        "q.demo": {
          "marker": {
            "holes": [
              "H-DEMO-REF"
            ]
          },
          "stagesRun": [
            "S1",
            "S2",
            "S3",
            "S4",
            "S5"
          ]
        },
        "q.alt": {
          "marker": {
            "holes": [
              "H-ALT"
            ]
          },
          "stagesRun": []
        },
        "p.demo": {
          "marker": {
            "holes": [
              "H-DEMO-REF"
            ]
          }
        },
        "p.alt": {
          "marker": {
            "holes": [
              "H-ALT"
            ]
          }
        },
        "f.demo": {
          "status": {
            "marker": {
              "holes": [
                "H-DEMO-REF"
              ]
            }
          }
        },
        "f.both": {
          "status": {
            "marker": {
              "holes": [
                "H-ALT",
                "H-DEMO-REF"
              ]
            }
          }
        }
      },
      "causeAttribution": [],
      "queryPreview": {
        "q.alt": {
          "queryAuthoring": "Incomplete",
          "stagesRun": [],
          "snapshotStatements": "ValidatedNotRead",
          "criteria": []
        },
        "q.demo": {
          "queryAuthoring": "Incomplete",
          "stagesRun": [
            "S1",
            "S2",
            "S3",
            "S4",
            "S5"
          ],
          "snapshotStatements": "ValidatedNotRead",
          "criteria": [
            {
              "record": "s1/r1@1",
              "establishes": "True",
              "refutes": "Marker[H-DEMO-REF]"
            }
          ]
        }
      },
      "trace": [
        {
          "output": "applicability",
          "source": "/applicability/expr",
          "result": "True",
          "because": "all() over zero operands is True"
        },
        {
          "output": "q.demo",
          "source": "/nodes/0/contract",
          "result": "Marker[H-DEMO-REF]",
          "because": "Criterion hole H-DEMO-REF: S1–S5 run (establishes only); no S6 and no evidence"
        },
        {
          "output": "q.alt",
          "source": "/nodes/1/contract",
          "result": "Marker[H-ALT]",
          "because": "Whole-contract hole: no evidence stage runs"
        },
        {
          "output": "p.demo",
          "source": "/nodes/2/expr",
          "result": "Marker[H-DEMO-REF]",
          "because": "evidenceValue of a marked output keeps the marker"
        },
        {
          "output": "p.alt",
          "source": "/nodes/3/expr",
          "result": "Marker[H-ALT]",
          "because": "evidenceValue of a marked output keeps the marker"
        },
        {
          "output": "f.demo.status",
          "source": "/nodes/4/status",
          "result": "Marker[H-DEMO-REF]",
          "because": "An operand is marked; the marker is kept"
        },
        {
          "output": "f.both.status",
          "source": "/nodes/5/status",
          "result": "Marker[H-ALT, H-DEMO-REF]",
          "because": "Both query operands are marked; both holes are kept"
        }
      ]
    }
  }
];

export const UTI_PATIENTS: readonly Plain[] = [
  {
    "id": "P01",
    "text": "10 wk, G6PD not deficient, alternatives available, no culture",
    "ga": 10,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "cephalexin": "OFFER",
      "amoxclav": "OFFER",
      "fosfomycin": "UNDECIDED",
      "nitro": "NO",
      "tmpsmx": "NO"
    }
  },
  {
    "id": "P02",
    "text": "10 wk, G6PD not deficient, no suitable alternative",
    "ga": 10,
    "g6pd": "no",
    "noalt": true,
    "fosfo": null,
    "exp": {
      "nitro": "OFFER",
      "tmpsmx": "OFFER"
    }
  },
  {
    "id": "P03",
    "text": "20 wk, G6PD not deficient, alternatives available",
    "ga": 20,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "cephalexin": "OFFER",
      "amoxclav": "OFFER",
      "fosfomycin": "UNDECIDED",
      "nitro": "UNDECIDED",
      "tmpsmx": "UNDECIDED"
    }
  },
  {
    "id": "P04",
    "text": "20 wk, G6PD not deficient, no suitable alternative",
    "ga": 20,
    "g6pd": "no",
    "noalt": true,
    "fosfo": null,
    "exp": {
      "nitro": "OFFER",
      "tmpsmx": "UNDECIDED"
    }
  },
  {
    "id": "P05",
    "text": "32 wk, G6PD not deficient, alternatives available",
    "ga": 32,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "cephalexin": "OFFER",
      "amoxclav": "OFFER",
      "fosfomycin": "UNDECIDED",
      "nitro": "UNDECIDED",
      "tmpsmx": "UNDECIDED"
    }
  },
  {
    "id": "P06",
    "text": "37 wk 6 d (boundary), G6PD not deficient",
    "ga": 37.857,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "nitro": "UNDECIDED",
      "tmpsmx": "UNDECIDED"
    }
  },
  {
    "id": "P07",
    "text": "38 wk 0 d (boundary), G6PD not deficient",
    "ga": 38,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "cephalexin": "OFFER",
      "amoxclav": "OFFER",
      "nitro": "NO",
      "tmpsmx": "NO"
    }
  },
  {
    "id": "P08",
    "text": "39 wk, G6PD not deficient, no suitable alternative",
    "ga": 39,
    "g6pd": "no",
    "noalt": true,
    "fosfo": null,
    "exp": {
      "nitro": "NO",
      "tmpsmx": "NO"
    }
  },
  {
    "id": "P09",
    "text": "10 wk, G6PD deficient, no suitable alternative",
    "ga": 10,
    "g6pd": "yes",
    "noalt": true,
    "fosfo": null,
    "exp": {
      "nitro": "NO",
      "tmpsmx": "OFFER"
    }
  },
  {
    "id": "P10",
    "text": "10 wk, G6PD unknown, no suitable alternative",
    "ga": 10,
    "g6pd": null,
    "noalt": true,
    "fosfo": null,
    "exp": {
      "nitro": "UNDECIDED",
      "tmpsmx": "OFFER"
    }
  },
  {
    "id": "P11",
    "text": "10 wk, G6PD records conflict, no suitable alternative",
    "ga": 10,
    "g6pd": "conflict",
    "noalt": true,
    "fosfo": null,
    "exp": {
      "nitro": "UNDECIDED"
    },
    "mustShow": "the conflict"
  },
  {
    "id": "P12",
    "text": "gestational age records conflict (37 wk 0 d and 38 wk 4 d, same day), G6PD not deficient",
    "ga": [
      37,
      38.571
    ],
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "nitro": "UNDECIDED",
      "tmpsmx": "UNDECIDED"
    },
    "mustShow": "the conflict"
  },
  {
    "id": "P13",
    "text": "20 wk, culture shows fosfomycin sensitivity",
    "ga": 20,
    "g6pd": "no",
    "noalt": false,
    "fosfo": true,
    "exp": {
      "fosfomycin": "OFFER"
    }
  },
  {
    "id": "P14",
    "text": "20 wk, culture shows fosfomycin resistance",
    "ga": 20,
    "g6pd": "no",
    "noalt": false,
    "fosfo": false,
    "exp": {
      "fosfomycin": "NO"
    }
  },
  {
    "id": "P15",
    "text": "gestational age unknown, G6PD not deficient, alternatives available",
    "ga": null,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "exp": {
      "cephalexin": "OFFER",
      "amoxclav": "OFFER",
      "nitro": "UNDECIDED",
      "tmpsmx": "UNDECIDED"
    }
  },
  {
    "id": "P16",
    "text": "20 wk, no bacteriuria and no cystitis",
    "ga": 20,
    "g6pd": "no",
    "noalt": false,
    "fosfo": null,
    "infection": false,
    "exp": {
      "cephalexin": "NO",
      "amoxclav": "NO",
      "fosfomycin": "NO",
      "nitro": "NO",
      "tmpsmx": "NO"
    }
  }
];

export const UTI_SCENARIOS: readonly Plain[] = [
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s2",
          "localId": "g6pd-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-9"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s2",
          "localId": "t1-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s2",
          "localId": "t2-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s2",
          "localId": "t3early-9"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s2",
          "localId": "term-10"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-11"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-12"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "fosfo-9"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "fosfo"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "fosfo"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "fosfo-9"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "fosfo"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "fosfo"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  },
  {
    "snapshot": "snap-1",
    "context": {
      "subject": "P1",
      "episode": {
        "known": "E1"
      },
      "encounter": {
        "known": "N1"
      }
    },
    "records": [
      {
        "key": {
          "source": "s1",
          "localId": "pregnant-1"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "pregnant"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "pregnant"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "infection-2"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "infection"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "infection"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t1-3"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t1"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t1"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t2-4"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t2"
        },
        "assertion": "Affirmed",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t2"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "t3early-5"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "t3early"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "t3early"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "term-6"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "term"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "term"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "g6pd-7"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "g6pd"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "g6pd"
        }
      },
      {
        "key": {
          "source": "s1",
          "localId": "noalt-8"
        },
        "revision": "1",
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "episode": "E1",
        "encounter": "N1",
        "concept": {
          "system": "gap-cs",
          "code": "noalt"
        },
        "assertion": "Denied",
        "assertionKind": "ClinicianDocumented",
        "author": {
          "actor": "u1",
          "permissions": []
        },
        "provenance": {
          "acquisition": "a0",
          "sourceRecordRef": "noalt"
        }
      }
    ],
    "retractions": [],
    "coverage": [
      {
        "id": "c",
        "appliesTo": {
          "snapshot": "snap-1"
        },
        "recordType": "demo-model/DemoAssessment@0.1",
        "subject": "P1",
        "sources": [
          "s1",
          "s2"
        ],
        "status": "Complete",
        "attestedBy": "x"
      }
    ],
    "failures": [],
    "rejectedItems": []
  }
];

export const R1_SKETCHES: { readonly [name: string]: Plain } = {
  "gerd-education": {
    "package": "gerd-pregnancy.education.small-frequent-meals",
    "action": {
      "kind": "Education",
      "text": "Eat smaller, more frequent meals (4-6 small meals vs 3 large meals)",
      "cites": [
        "src.gerd.l104-110"
      ]
    }
  },
  "uti-education": {
    "package": "uti-pregnancy.education.hydration",
    "action": {
      "kind": "Education",
      "text": "Patient education on adequate hydration",
      "cites": [
        "src.uti.l148-155"
      ]
    }
  }
};

#!/usr/bin/env python3
"""O1 before: Repair 4's unedited HIST-R3 comparison (check-a4-r4.hist_r3_finish) applied to the recorded Repair 3
reference output, once as recorded and once with only the runtime header changed (re-review 4's runtime).
Run from the pack folder."""
import importlib.util
import os

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(os.path.dirname(HERE))
s = importlib.util.spec_from_file_location("check_a4_r4", os.path.join(A4, "repair-4", "check-a4-r4.py"))
r4 = importlib.util.module_from_spec(s)
s.loader.exec_module(r4)
ref = open(os.path.join(A4, "repair-3", "runs", "run-final.txt"), encoding="utf-8").read()


class Done:
    def __init__(self, out, code):
        self.out, self.returncode = out, code

    def communicate(self):
        return self.out, ""


lines = ref.splitlines()
for label, text in (("recorded header", ref),
                    ("header node v24.12.0; python 3.10.5", "\n".join(["node v24.12.0; python 3.10.5; optimize 0"] + lines[1:]) + "\n")):
    ok, note = r4.hist_r3_finish(Done(text, 1))[:2]
    print(f"{label}: {'ok  ' if ok else 'FAIL'} HIST-R3: {note}")

### R-FIX-8 Repeated fields and unclear errors

Repeats are rejected by R-LANG-4 and R-DL-1. Every diagnostic has a stable code, severity, position, rule name and plain message, and a second position where two lines conflict. After a syntax error, the parser continues at the next statement, so one run reports as many real errors as possible. When a statement ends too early, the error is placed at the end of that statement, not at the start of the next, and the next statement is read normally. Bad source never throws.


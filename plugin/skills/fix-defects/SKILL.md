---
name: fix-defects
description: Fix a reported bug, wrong output or failure in code. Use when asked to fix behavior that is wrong, such as a page that shows a wrong value or a command that fails, not when the person only asks what is going on.
---

# Fix defects

The person wants a regression test with every code defect you fix, so that test is part of the request. Running the case they reported shows that your fix works. It is not a check of their report.

1. Find the behavior that produces the defect and every other place that uses it, such as each page or command that calls the same function. Fix it where the behavior lives, not where it was noticed.
2. Add a test that reproduces the reported case through the shared code and fails without the fix. Use the inputs behind the wrong output, such as the values the page passes. A test whose inputs never failed shows nothing.
3. After the fix, run that test and the project's tests, then run the page or command where the person saw the defect and each other caller you found. Report what each one showed. Run these checks yourself, also as a subagent, because they take seconds and the report should say what they showed rather than leave them to someone else.

When the person is still working out what is going on, report the cause and the options instead, and leave the code as it is.

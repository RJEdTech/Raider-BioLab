# Find your class (classes.html)

`classes.html` lists every Raider Labs course, unit by unit, with links to each unit and tool. It is linked from the RJ Professional Development course in Canvas and is meant for students too.

It is built from each lab's own `courses.js`, so it never needs hand edits. To update it after any lab's units or tools change:

1. Clone the lab repos side by side (lowercase folder names: `raider-biolab`, `raider-mathlab`, ...).
2. `python3 extract.py` loads each lab in a browser (Playwright) and writes `labs.json`.
3. `python3 build.py <path to raider-biolab>` writes `classes.html` and `classes-data.js`.
4. Commit both files here.

CivicsLab is left off the public page on purpose (it is not linked from the other lab sites). Its course list lives only on the Canvas page, which `build.py` can regenerate from `classes-all.json`.

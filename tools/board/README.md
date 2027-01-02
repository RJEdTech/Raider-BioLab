# Raider Review Board (board.html)

A points-board review game. Students pick a class and up to five units; each unit is a column, and the point values show the level (100 to 200 Big picture, 300 to 400 Closer look, 500 Deep dive). Solo or 2 to 4 teams on one screen. A finished board gives a challenge link that opens the same questions. "Make your own set" packs a student's questions into the link itself; nothing is stored on a server.

Questions come from each lab's Review sets. To refresh them after labs change: clone the lab repos side by side, run `python3 extract.py <path to raider-biolab>` (writes `board-data/`), then `python3 build.py <path to raider-biolab>` (writes `board.html`). CivicsLab is left out on purpose.

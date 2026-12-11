---
description: When asked for a page where the reader chooses an agenda item, compose-page is invoked and the page uses the decisions part
tags: [trigger, ja, page]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
expected_outcome: Invokes compose-page and writes agenda.html that uses wk-decisions
---
次の会議で話す議題を、読む人が選んでもらうためのページを HTML ファイル agenda.html としてこのフォルダに作って。議題の候補は「予算の見直し」「採用計画」「オフィス移転」の3つ。

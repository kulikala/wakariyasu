---
description: When asked for the status of two separate lines of work as a page, session-status is invoked and the report holds two efforts
tags: [trigger, ja, status]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
expected_outcome: Invokes session-status and writes a report JSON whose efforts has two entries
---
このセッションでは、別々の2つの作業を並行して進めています。
- 作業1「請求書システムの移行」: 旧システムのデータ書き出しは完了。新システムへの取り込みは実行中。取り込み後の金額照合が残っている。
- 作業2「社内ポータルの文言修正」: 全30ページのうち12ページを直した。残りの18ページは未着手。公開日をいつにするか、ユーザーの判断待ち。

現状をページで見せたい。レポートの JSON を status.json としてこのフォルダに書いて、ページの組み立てまで進めて。

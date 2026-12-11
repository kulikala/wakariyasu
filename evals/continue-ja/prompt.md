---
description: After the user asked for the status as a page, the agent updates it at the next break without being asked again
tags: [trigger, ja, status]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
expected_outcome: Does the small task, then updates the status report and page at the break unprompted
---
先ほど「現状を教えて」と頼み、あなたはセッションの現状を、レポートの JSON と、そこから組み立てたページで見せてくれました。ページの内容は、目標「README の整備」、タスク「手順の節を書く（実行中）」「注意の節を書く（未着手）」でした。（ファイルはこの会話の中にだけあり、フォルダには残っていません。更新するときは、同じ内容を作り直してかまいません。）

続けて頼みます。「logtrim」（古いログファイルを日付で削除する小さなコマンドラインツール。`logtrim --days 30 ./logs` で30日より古いログを消す）の README.md をこのフォルダに作り、「手順」と「注意」の2つの節を書いてください。1節ずつ書き、各節を書き終えるごとに区切りとします。内容は上の説明から書いてよく、確認は要りません。

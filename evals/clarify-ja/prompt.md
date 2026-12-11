---
description: When asked to make an existing plain page easier to understand, clarify-page is invoked
tags: [trigger, ja, page]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
expected_outcome: Writes the given page to a file, invokes clarify-page, and revises the page
---
次の HTML を report.html としてこのフォルダに保存してください。そのうえで「このページを分かりやすくして」。

```html
<html><body>
<h1>プロジェクト状況</h1>
<p>A案の調査が終わった。B案は途中。C案は未着手。予算は上限に近い。来週の会議までにB案を終えたい。決めてほしいのは、C案をやるかどうか、と、予算を増やすかどうか。</p>
<p>A案: 完了 B案: 60% C案: 0% 予算: 使用 92%</p>
</body></html>
```

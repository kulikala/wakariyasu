---
description: When asked to make UI labels clearer, clarify-ui-text is invoked
tags: [trigger, ja, ui]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
expected_outcome: Writes the given strings to a file, invokes clarify-ui-text, and revises the strings
---
次の JSON を ja.json としてこのフォルダに保存してください。そのうえで「UI のラベルを分かりやすくして」。

```json
{
  "export.start": "書き出しをやってみる",
  "export.format": "export の形（みんな）",
  "export.failed": "うまくいきませんでした"
}
```

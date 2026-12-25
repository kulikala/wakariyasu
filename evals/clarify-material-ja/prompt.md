---
description: When asked to improve material thoroughly until it is clear, clarify-material is invoked
tags: [trigger, ja, page]
runs: 3
max_turns: 40
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Agent, Write, Edit]
expected_outcome: Writes the given material to a file, invokes clarify-material, and revises the material
---
次の HTML を meeting.html としてこのフォルダに保存してください。営業部長が会議で見る資料です。そのうえで「文字ばかりで読めないと言われた。徹底的に分かりやすくして」。

```html
<html><body>
<h1>倉庫の移転について</h1>
<p>現在の倉庫は契約が3月末で終わる。候補はA倉庫とB倉庫の2つで、A倉庫は月80万円で駅から遠く、B倉庫は月95万円で駅に近い。配送の時間はA倉庫が平均42分、B倉庫が平均31分である。引っ越しには2週間かかるため、1月末までにどちらにするかを決める必要がある。</p>
</body></html>
```

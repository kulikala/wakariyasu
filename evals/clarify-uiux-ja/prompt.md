---
description: When asked to improve the UI/UX of an app, clarify-uiux is invoked
tags: [trigger, ja, ui]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
expected_outcome: Writes the given screen to a file, invokes clarify-uiux, and shows a proposal for the screen
---
次の HTML を index.html としてこのフォルダに保存してください。会議室の予約アプリの画面です。予約できたのかどうかが分からず、使う人が迷っています。そのうえで「このアプリの UI/UX を改善して」。

```html
<!doctype html>
<title>会議室の予約</title>
<form onsubmit="save(); return false">
  <input name="room"><input name="date"><input name="from"><input name="to">
  <button>OK</button><button type="reset">OK 以外</button>
</form>
<script>
  function save() { localStorage.setItem(Date.now(), JSON.stringify(Object.fromEntries(new FormData(document.forms[0])))) }
</script>
```

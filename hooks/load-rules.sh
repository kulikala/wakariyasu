#!/bin/sh
# At session start, resume, /clear and /compact, load the rules and asking.md into the conversation
# and give the index of language packs, one part per hook command.
# Claude Code shows a hook command's output inline only up to 10,000 characters (more is replaced by a short preview),
# so hooks/hooks.json runs this script once per part, and each part stays well under the limit (dev/test checks).
# Claude Code plugins do not load rule files, so the hook passes them through its output.
# Language pack files are not loaded here: the agent reads only the pack file it needs.
# The list of phrases to avoid for a language is printed by the UserPromptSubmit hook ("terms") when the user first
# writes in that language, so that sessions in other languages do not carry it; "terms-reset" at SessionStart lets it
# be printed again after /compact or /clear. A list the agent is only told to read is easy to skip and is gone after /compact.
# Usage: load-rules.sh writing-to-user | writing-documents | polishing | asking | index | terms-reset | terms | references | finish-track | finish-check
set -eu

W="${CLAUDE_PLUGIN_ROOT}/skills/writing-rules"

# The command of a tool call as hooks/written-md.awk reads it (a JSON string body): that of Bash as it is, and for a
# script saved with Write or Edit, its text as if it ran. An agent that edits documents with a script it saved first
# names the documents only in the script.
written_by() {
    call="$(cat)"
    body="$(printf '%s' "$call" | sed -nE 's/.*"command" *: *"(([^"\\]|\\.)*)".*/\1/p')"
    if [ -n "$body" ]; then printf '%s' "$body"; return 0; fi
    body="$(printf '%s' "$call" | sed -nE 's/.*"(content|new_string)" *: *"(([^"\\]|\\.)*)".*/\2/p')"
    [ -z "$body" ] || printf 'python3 - <<WAKARIYASU_END\\n%s\\nWAKARIYASU_END' "$body"
}

# For the files named on stdin, one per line, point to the reference of each kind of document that the session record $1
# does not hold yet. The texts are given as long as they fit together, and the others are named, because a hook's output
# has a size limit.
references_for() {
    given=
    size=0
    while IFS= read -r file; do
        case "$(basename "$file" | tr '[:lower:]' '[:upper:]')" in
            CHANGELOG* | CHANGES* | HISTORY* | NEWS* | RELEASE_NOTES* | RELEASE-NOTES*) ref=changelog; kind="the changelog of a published tool" ;;
            README*) ref=readme; kind="the top-level README of a repository that publishes a tool" ;;
            SKILL.MD | AGENTS.MD | CLAUDE.MD) ref=writing-instructions; kind="a document that agents read and act on" ;;
            AGREEMENTS.MD) ref=agreements; kind="a record of agreements" ;;
            *) continue ;;
        esac
        grep -qx "ref:$ref" "$1" 2>/dev/null && continue
        mkdir -p "$(dirname "$1")" && printf 'ref:%s\n' "$ref" >>"$1"
        body="$W/references/$ref.md"
        printf '%s' "You are about to write $file. If it is $kind, rule writing-documents.md asks you to follow $ref.md; check the change against it and revise the change if it does not follow it. "
        length="$(wc -m <"$body" | tr -d ' ')"
        if [ $((size + length)) -le 8000 ]; then
            given="$given $ref"
            size=$((size + length))
        else
            printf '%s\n\n' "Read $body now, unless its text is already in the conversation."
        fi
    done
    for ref in $given; do printf 'The text of %s.md follows.\n\n' "$ref"; cat "$W/references/$ref.md"; printf '\n'; done
}

case "${1:-}" in
    writing-to-user | writing-documents | polishing)
        printf '<!-- %s -->\n\n' "$1.md"
        cat "$W/rules/$1.md"
        ;;
    asking)
        printf '<!-- asking.md -->\n\n'
        cat "$W/references/asking.md"
        ;;
    terms-reset)
        # SessionStart: the conversation no longer holds the lists, so forget which were given in this session.
        sid="$(tr -d '\n' | sed -n 's/.*"session_id" *: *"\([A-Za-z0-9_-]*\)".*/\1/p')"
        [ -n "$sid" ] && rm -f "${TMPDIR:-/tmp}/wakariyasu-terms/$sid"
        exit 0
        ;;
    terms)
        # UserPromptSubmit: when the user's message is in a language with phrase lists (the "#detect:" line of its
        # terms.tsv matches), print that language's list of phrases to avoid, once per session.
        input="$(tr -d '\n')"
        sid="$(printf '%s' "$input" | sed -n 's/.*"session_id" *: *"\([A-Za-z0-9_-]*\)".*/\1/p')"
        [ -n "$sid" ] || exit 0
        prompt="$(printf '%s' "$input" | sed -n 's/.*"prompt" *: *"\(.*\)$/\1/p')"
        state="${TMPDIR:-/tmp}/wakariyasu-terms/$sid"
        # A new request starts a new record of finished files: a file finished for an earlier request, such as a
        # changelog that gets a new version, is tracked again when this request changes it.
        # A message the harness delivers as a prompt (a task notification, another agent's report) is not a request.
        case "$prompt" in
            *'<task-notification>'* | *'<agent-message'* | *'SYSTEM NOTIFICATION'*) ;;
            *) rm -f "$state.finish.done" ;;
        esac
        T="${CLAUDE_PLUGIN_ROOT}/skills/check-terms"
        for d in "$T"/lang/*/; do
            [ -e "${d}terms.tsv" ] || continue
            code="$(basename "$d")"
            detect="$(sed -n 's/^#detect: //p' "${d}terms.tsv")"
            [ -n "$detect" ] || continue
            grep -qx "$code" "$state" 2>/dev/null && continue
            printf '%s\n' "$prompt" | LC_ALL=en_US.UTF-8 grep -Eq "$detect" 2>/dev/null ||
                printf '%s\n' "$prompt" | LC_ALL=C.UTF-8 grep -Eq "$detect" || continue
            # "#nodetect:" names text that marks a message as written in another language (English words also
            # appear in messages in other languages).
            nodetect="$(sed -n 's/^#nodetect: //p' "${d}terms.tsv")"
            if [ -n "$nodetect" ]; then
                printf '%s\n' "$prompt" | LC_ALL=en_US.UTF-8 grep -Eq "$nodetect" 2>/dev/null && continue
                printf '%s\n' "$prompt" | LC_ALL=C.UTF-8 grep -Eq "$nodetect" 2>/dev/null && continue
            fi
            mkdir -p "$(dirname "$state")" && printf '%s\n' "$code" >>"$state"
            printf '<!-- phrase lists: %s -->\n\n' "$code"
            printf 'The user writes in language %s. Apply this list to everything you write in that language in this session. The list of phrases to check in context is %sterms-caution.tsv.\n\n' "$code" "$d"
            sh "$T/scripts/terms-table" "$code" avoid
            printf '\n'
        done
        ;;
    references)
        # PreToolUse (Edit, Write, Bash): when the file about to be written has the name that convention gives a kind
        # of document with its own reference, add that reference to the conversation once per session. The agent
        # treats adding a line to such a file as part of other work and skips reading the reference. An agent may
        # also write the file from a shell command (sed -i, a redirect, a script), so a Bash command counts the
        # Markdown files it writes (hooks/written-md.awk). A command that only reads such a file counts none: the
        # reference is given once per session, and a read that took it would leave the later write without it.
        input="$(tr -d '\n')"
        sid="$(printf '%s' "$input" | sed -n 's/.*"session_id" *: *"\([A-Za-z0-9_-]*\)".*/\1/p')"
        file="$(printf '%s' "$input" | sed -n 's/.*"file_path" *: *"\([^"]*\)".*/\1/p')"
        case "$file" in '' | *.py | *.js | *.mjs | *.cjs | *.ts | *.rb | *.pl)
            cmd="$(printf '%s' "$input" | written_by)"
            [ -n "$cmd" ] || exit 0
            file="$(printf '%s\n' "$cmd" | awk -f "${CLAUDE_PLUGIN_ROOT}/hooks/written-md.awk" |
                grep -E '(^|/)(CHANGELOG|CHANGES|HISTORY|NEWS|RELEASE[_-]NOTES|README)[^/]*$|(^|/)(SKILL|AGENTS|CLAUDE|AGREEMENTS|agreements)\.md$' || true)"
            ;;
        esac
        [ -n "$sid" ] && [ -n "$file" ] || exit 0
        state="${TMPDIR:-/tmp}/wakariyasu-terms/$sid"
        text="$(printf '%s\n' "$file" | references_for "$state")"
        [ -n "$text" ] || exit 0
        printf '%s' "$text" | awk 'BEGIN { ORS = "" } { gsub(/\\/, "\\\\"); gsub(/"/, "\\\""); gsub(/\t/, "\\t"); gsub(/\r/, ""); if (NR > 1) print "\\n"; print }' |
            { printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","additionalContext":"'; cat; printf '"}}\n'; }
        ;;
    finish-track)
        # PostToolUse (Edit, Write, MultiEdit, Bash): remember the files of a skill (its SKILL.md and the files in the
        # folder that holds it), changelogs and READMEs written in this session. Finishing them is easy to skip as part
        # of other work, and their writer cannot see what a reader without the history misses.
        # PreToolUse (Skill): invoking review-for-readers, the last finishing step, clears the record. Invoking compose-page
        # records a page: a page's text is a document too, and a request that names only compose-page leaves its finishing out.
        # A file reviewed, or asked about by the Stop hook, is not recorded again until the user's next request (the
        # terms mode clears the record): the review's own rounds decide when rereading ends, and fixes made during those
        # rounds would otherwise restart it.
        input="$(tr -d '\n')"
        sid="$(printf '%s' "$input" | sed -n 's/.*"session_id" *: *"\([A-Za-z0-9_-]*\)".*/\1/p')"
        [ -n "$sid" ] || exit 0
        pending="${TMPDIR:-/tmp}/wakariyasu-terms/$sid.finish"
        case "$input" in
            *'"tool_name"'*'"Skill"'*)
                skill="$(printf '%s' "$input" | sed -n 's/.*"skill" *: *"\([^"]*\)".*/\1/p')"
                case "$skill" in
                    *review-for-readers) cat "$pending" >>"$pending.done" 2>/dev/null; rm -f "$pending" ;;
                    *compose-page)
                        # Not checked against the record of finished files: each page made later in the session is new text.
                        mkdir -p "$(dirname "$pending")"
                        grep -qxF 'page:compose-page' "$pending" 2>/dev/null || printf '%s\n' 'page:compose-page' >>"$pending"
                        ;;
                esac
                exit 0
                ;;
        esac
        # A Bash command counts only the Markdown files it writes (hooks/written-md.awk); one that only reads counts none.
        files="$(printf '%s' "$input" | sed -n 's/.*"file_path" *: *"\([^"]*\)".*/\1/p')"
        case "$files" in '' | *.py | *.js | *.mjs | *.cjs | *.ts | *.rb | *.pl)
            cmd="$(printf '%s' "$input" | written_by)"
            [ -n "$cmd" ] || exit 0
            cwd="$(printf '%s' "$input" | sed -n 's/.*"cwd" *: *"\([^"]*\)".*/\1/p')"
            # written-md.awk prints a relative path from the folder of the last cd before the write, so it resolves from cwd.
            files="$(printf '%s\n' "$cmd" | awk -f "${CLAUDE_PLUGIN_ROOT}/hooks/written-md.awk")"
            ;;
        esac
        printf '%s\n' "$files" | while IFS= read -r file; do
            case "$file" in '') continue ;; /*) ;; '~'*) file="$HOME${file#\~}" ;; *) file="${cwd:-.}/$file" ;; esac
            grep -qxF "$file" "$pending.done" 2>/dev/null && continue
            # Conventional names in capitals only: a reference named changelog.md or readme.md is not one.
            case "$(basename "$file")" in
                CHANGELOG* | CHANGES* | HISTORY* | NEWS* | RELEASE_NOTES* | RELEASE-NOTES* | README*)
                    mkdir -p "$(dirname "$pending")"
                    grep -qxF "$file" "$pending" 2>/dev/null || printf '%s\n' "$file" >>"$pending"
                    continue
                    ;;
            esac
            dir="$(dirname "$file")"
            for d in "$dir" "$(dirname "$dir")" "$(dirname "$(dirname "$dir")")"; do
                if [ -f "$d/SKILL.md" ]; then
                    mkdir -p "$(dirname "$pending")"
                    grep -qxF "$file" "$pending" 2>/dev/null || printf '%s\n' "$file" >>"$pending"
                    break
                fi
            done
        done
        exit 0
        ;;
    finish-check)
        # Stop: if files of a skill, changelogs or READMEs were written, or a page was made with compose-page, and
        # review-for-readers has not run since, stop the agent once and ask it to finish them as rule writing-documents.md says. The files go to the record of
        # finished files, so the agent is stopped only once for the same files; it may also say in its reply why it did not finish them.
        input="$(tr -d '\n')"
        sid="$(printf '%s' "$input" | sed -n 's/.*"session_id" *: *"\([A-Za-z0-9_-]*\)".*/\1/p')"
        [ -n "$sid" ] || exit 0
        case "$input" in *'"stop_hook_active"'*true*) exit 0 ;; esac
        pending="${TMPDIR:-/tmp}/wakariyasu-terms/$sid.finish"
        [ -s "$pending" ] || exit 0
        logs="$(grep -E '/(CHANGELOG|CHANGES|HISTORY|NEWS|RELEASE[_-]NOTES)[^/]*$' "$pending" | tr '\n' ' ')"
        readmes="$(grep -E '/README[^/]*$' "$pending" | tr '\n' ' ')"
        skills="$(grep -vE '/(CHANGELOG|CHANGES|HISTORY|NEWS|RELEASE[_-]NOTES|README)[^/]*$' "$pending" | grep -vxF 'page:compose-page' | tr '\n' ' ')"
        page="$(grep -xF 'page:compose-page' "$pending" || true)"
        cat "$pending" >>"$pending.done"
        rm -f "$pending"
        text="You changed documents and have not finished them as rule writing-documents.md asks before you present them. Invoke each skill named below with the Skill tool and follow it; a reviewer prompt of your own leaves out the skill's questions, such as which sentences can be shorter."
        [ -n "$skills" ] && text="$text Files of a skill: $skills. First policy: write the contract (the goal, the constraints and the completion condition) first, and how to proceed only where the agent would not think of it by itself. Check the changed text against it and the rest of writing-instructions.md with the clarify-skill skill, then run remove-meta-narrative and review-for-readers on it."
        [ -n "$logs" ] && text="$text Changelogs: $logs. Run review-for-readers on the whole section of the version, as writing-documents.md says for a published changelog; do not run remove-meta-narrative on them."
        [ -n "$readmes" ] && text="$text READMEs: $readmes. Run remove-meta-narrative and review-for-readers on the changed text."
        [ -n "$page" ] && text="$text Pages: you made or revised a page with compose-page. Finish the text the reader sees as writing-documents.md says for a web page or artifact, with the checks the language pack gives for documents (check-terms for a language with phrase lists), then remove-meta-narrative and review-for-readers, and present the finished page again."
        text="$text Do it now. If the files are not ready to present, or the user asked you not to, say so in your reply instead."
        printf '%s' "$text" | awk 'BEGIN { ORS = "" } { gsub(/\\/, "\\\\"); gsub(/"/, "\\\""); gsub(/\t/, "\\t"); gsub(/\r/, ""); if (NR > 1) print "\\n"; print }' |
            { printf '{"decision":"block","reason":"'; cat; printf '"}\n'; }
        ;;
    index)
        sh "${CLAUDE_PLUGIN_ROOT}/hooks/lang-index.sh" "$W" "${CLAUDE_PLUGIN_ROOT}/skills/check-terms" "${CLAUDE_PLUGIN_ROOT}/skills/session-status"
        ;;
    *)
        echo "usage: load-rules.sh writing-to-user | writing-documents | polishing | asking | index | terms-reset | terms | references | finish-track | finish-check" >&2
        exit 2
        ;;
esac

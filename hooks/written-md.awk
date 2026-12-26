# Print the Markdown files that a shell command writes, one per line.
# Input: the command as the body of a JSON string, escapes kept, on one line.
# A command counts a file only where the file is a write target: a redirect, tee, sed -i or perl -i, the destination
# of cp or mv, an output option (-o, --output), a patch or git apply fed by a heredoc, or a script (python, node and
# others) whose code writes files, also when a heredoc first saves the script to a file. A command that only reads files counts none of them, so that reading a skill's
# files does not make the Stop hook ask the agent to finish them. In a script that writes, a name the script only reads
# (Path("x.md").read_text(), open("x.md")) or only links to (](x.md#anchor)) is not counted.
# A relative name is printed from the folder of the last cd before it in the command, so that the caller can resolve
# it from the folder the command started in.

function decode(s,   out, i, n, c) {
    out = ""; n = length(s)
    for (i = 1; i <= n; i++) {
        c = substr(s, i, 1)
        if (c == "\\" && i < n) {
            i++; c = substr(s, i, 1)
            if (c == "n") c = "\n"; else if (c == "t") c = "\t"; else if (c == "r") c = ""
            else if (c == "u") { c = "?"; i += 4 }
        }
        out = out c
    }
    return out
}
function unq(t) { gsub(/^[("']+/, "", t); gsub(/["');]+$/, "", t); return t }
function ismd(t) { return t ~ /^[A-Za-z0-9_.\/~-]+\.md$/ }
function emit(t) {
    t = unq(t)
    if (!ismd(t)) return
    if (dir != "" && t !~ /^[\/~]/) t = dir "/" t
    if (!(t in seen)) { seen[t] = 1; print t }
}
function chdir(t) {
    t = unq(t)
    if (t == "" || t == "~") dir = "~"
    else if (t ~ /^[\/~]/) dir = t
    else if (t != "-") dir = (dir == "" ? "" : dir "/") t
}
function readonly(before, after) {
    return after ~ /^#/ || before ~ /\]\($/ ||
        after ~ /^["']\)\.read_(text|bytes)\(/ ||
        (before ~ /open\([ \t]*["']$/ && after ~ /^["'][ \t]*(\)|,[ \t]*["']r[bt]?["'])/)
}
function names(s,   rest, b, a) {
    rest = s
    while (match(rest, /[A-Za-z0-9_.\/~-]+\.md/)) {
        b = substr(rest, 1, RSTART - 1); a = substr(rest, RSTART + RLENGTH)
        if (!readonly(b, a)) emit(substr(rest, RSTART, RLENGTH))
        rest = a
    }
}
function patchnames(s,   n, i, P, t) {
    n = split(s, P, "\n")
    for (i = 1; i <= n; i++) if (P[i] ~ /^\+\+\+ /) { t = P[i]; sub(/^\+\+\+ (b\/)?/, "", t); sub(/[ \t].*$/, "", t); emit(t) }
}
function writes(s) {
    return s ~ /write_text|write_bytes|\.write\(|writeFile|appendFile|open\([^)]*["'][wax]b?\+?["']|shutil\.(copy|move)|os\.replace|os\.rename/
}
function segs(line,   S, n, i, s, rest, t, W, m, j, k, first, last, b) {
    gsub(/&&|\|\||;|\|/, "\001", line)
    n = split(line, S, "\001")
    for (i = 1; i <= n; i++) {
        s = S[i]; sub(/[ \t]+$/, "", s)
        rest = s
        while (match(rest, />>?[ \t]*[^ \t<>&|;]+/)) {
            t = substr(rest, RSTART, RLENGTH); sub(/^>>?[ \t]*/, "", t); emit(t)
            rest = substr(rest, RSTART + RLENGTH)
        }
        m = split(s, W, /[ \t]+/)
        for (j = 1; j <= m && (W[j] == "" || W[j] ~ /^[A-Za-z_][A-Za-z0-9_]*=/ || W[j] == "sudo" || W[j] == "env" || W[j] == "command"); j++);
        if (j > m) continue
        first = W[j]; sub(/.*\//, "", first)
        if (first == "cd") { chdir(j < m ? W[j + 1] : ""); continue }
        if (first == "tee") {
            for (k = j + 1; k <= m; k++) emit(W[k])
        } else if (first ~ /^g?sed$|^perl$/) {
            for (k = j + 1; k <= m; k++) if (W[k] ~ /^-[A-Za-z]*i|^--in-place/) { for (k = j + 1; k <= m; k++) emit(W[k]); break }
        } else if (first ~ /^g?awk$/) {
            if (s ~ /-i[ \t]*inplace/) for (k = j + 1; k <= m; k++) emit(W[k])
        } else if (first ~ /^(cp|mv|install|ditto|rsync)$/) {
            last = unq(W[m])
            if (ismd(last)) emit(last)
            else for (k = j + 1; k < m; k++) { t = unq(W[k]); if (ismd(t)) { b = t; sub(/.*\//, "", b); emit(last "/" b) } }
        } else if (first ~ /^(python[0-9.]*|node|ruby|deno|bun)$/) {
            if (s ~ /[ \t]-[ce][ \t]/ && writes(s)) names(s)
        }
        if (first !~ /^(grep|egrep|rg|ag)$/) {
            for (k = j + 1; k < m; k++) if (W[k] ~ /^(-o|--output|--out)$/) emit(W[k + 1])
            for (k = j + 1; k <= m; k++) if (W[k] ~ /^--(output|out)=/) { t = W[k]; sub(/^[^=]*=/, "", t); emit(t) }
        }
    }
}

{ raw = raw $0 }
END {
    n = split(decode(raw), L, "\n")
    inbody = 0
    for (i = 1; i <= n; i++) {
        line = L[i]
        if (inbody) {
            if (line ~ ("^[ \t]*" delim "[ \t]*$")) {
                inbody = 0
                if (kind == "script" && writes(body)) names(body)
                else if (kind == "patch") patchnames(body)
                continue
            }
            body = body "\n" line
            if (kind == "shell") segs(line)
            continue
        }
        if (match(line, /<<-?[ \t]*["']?[A-Za-z_][A-Za-z0-9_]*["']?/)) {
            delim = substr(line, RSTART, RLENGTH); sub(/^<<-?[ \t]*["']?/, "", delim); sub(/["']$/, "", delim)
            pre = substr(line, 1, RSTART - 1)
            inbody = 1; body = ""; kind = ""
            if (pre ~ /(^|[ \t\/;&|(])(python[0-9.]*|node|perl|ruby|deno|bun)([ \t]|$)/ || line ~ />[ \t]*[^ \t<>&|;]+\.(py|js|mjs|cjs|ts|rb|pl)["']?([ \t<;&|]|$)/) kind = "script"
            else if (pre ~ /(^|[ \t\/;&|(])(bash|sh|zsh)([ \t]|$)/) kind = "shell"
            else if (pre ~ /(^|[ \t;&|(])(patch|git[ \t]+apply)([ \t]|$)/) kind = "patch"
        }
        segs(line)
    }
}

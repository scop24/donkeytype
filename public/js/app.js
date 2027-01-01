(function (global) {
    "use strict";

    function normalizeCode(code) {
        return String(code)
            .replace(/\r\n?/g, "\n")
            .replace(/\t/g, "    ")
            .split("\n")
            .map(function (line) {
                return line.replace(/ +$/g, "");
            })
            .join("\n")
            .replace(/^\n+/, "")
            .replace(/\n+$/, "");
    }

    function skipIndentation(session) {
        var atLineStart =
            session.index === 0 ||
            session.chars[session.index - 1].expected === "\n";

        if (!atLineStart) {
            return;
        }

        while (
            session.index < session.chars.length &&
            session.chars[session.index].expected === " "
        ) {
            session.chars[session.index].status = "auto";
            session.chars[session.index].typed = null;
            session.index += 1;
        }
    }

    // Finds matching (), {} and [] pairs, ignoring brackets inside
    // strings, character literals and comments.
    function findMatchingBrackets(code) {
        var openToClose = {};
        var closeToOpen = {};
        var pairs = { "(": ")", "{": "}", "[": "]" };
        var closers = { ")": "(", "}": "{", "]": "[" };
        var stack = [];
        var quote = null;
        var escaped = false;
        var lineComment = false;
        var blockComment = false;

        for (var i = 0; i < code.length; i++) {
            var ch = code[i];
            var next = code[i + 1] || "";

            if (lineComment) {
                if (ch === "\n") lineComment = false;
                continue;
            }
            if (blockComment) {
                if (ch === "*" && next === "/") {
                    blockComment = false;
                    i++;
                }
                continue;
            }
            if (quote) {
                if (escaped) {
                    escaped = false;
                } else if (ch === "\\") {
                    escaped = true;
                } else if (ch === quote) {
                    quote = null;
                }
                continue;
            }

            if (ch === "/" && next === "/") {
                lineComment = true;
                i++;
            } else if (ch === "/" && next === "*") {
                blockComment = true;
                i++;
            } else if (ch === "#") {
                lineComment = true;
            } else if (ch === '"' || ch === "'") {
                quote = ch;
            } else if (pairs[ch]) {
                stack.push({ char: ch, index: i });
            } else if (closers[ch]) {
                var top = stack[stack.length - 1];
                if (top && top.char === closers[ch]) {
                    stack.pop();
                    openToClose[top.index] = i;
                    closeToOpen[i] = top.index;
                }
            }
        }
        return { openToClose: openToClose, closeToOpen: closeToOpen };
    }

    function createSession(code) {
        var normalized = normalizeCode(code);
        var session = {
            code: normalized,
            chars: normalized.split("").map(function (expected) {
                return {
                    expected: expected,
                    typed: null,
                    status: "pending",
                    autoFrom: null
                };
            }),
            index: 0,
            startedAt: null,
            finishedAt: null,
            finished: false,
            matches: findMatchingBrackets(normalized),
            totalKeystrokes: 0,
            correctKeystrokes: 0,
            missed: {}
        };

        skipIndentation(session);
        return session;
    }

    function hasMistakes(session) {
        return session.chars.some(function (char) {
            return char.status === "wrong";
        });
    }

    function checkFinished(session, now) {
        if (hasMistakes(session)) {
            return false;
        }
        var remaining = session.chars.slice(session.index);
        var onlyAutoLeft = remaining.every(function (char) {
            return char.status === "auto";
        });
        if (!onlyAutoLeft) {
            return false;
        }

        session.index = session.chars.length;
        session.finished = true;
        session.finishedAt = now;
        return true;
    }

    function typeCharacter(session, typed, now) {
        if (
            session.finished ||
            session.index >= session.chars.length ||
            typeof typed !== "string" ||
            typed.length !== 1
        ) {
            return false;
        }

        if (session.startedAt === null) {
            session.startedAt = now;
        }

        // Cursor is sitting on an auto-closed bracket. Typing that closing
        // bracket just moves over it (like an editor); typing anything else
        // skips past it and counts for the next character.
        while (
            session.index < session.chars.length &&
            session.chars[session.index].status === "auto" &&
            session.chars[session.index].expected !== " "
        ) {
            var autoChar = session.chars[session.index];
            session.index += 1;
            if (typed === autoChar.expected) {
                skipIndentation(session);
                checkFinished(session, now);
                return true;
            }
        }
        if (session.index >= session.chars.length) {
            checkFinished(session, now);
            return true;
        }

        var char = session.chars[session.index];
        char.typed = typed;
        char.status = typed === char.expected ? "correct" : "wrong";
        session.totalKeystrokes += 1;
        if (char.status === "correct") {
            session.correctKeystrokes += 1;
        } else {
            session.missed[char.expected] =
                (session.missed[char.expected] || 0) + 1;
        }
        // Typing an opening bracket auto-fills its matching closing
        // bracket, wherever it is in the snippet.
        if (char.status === "correct") {
            var closingIndex =
                session.matches.openToClose[session.index];
            if (closingIndex !== undefined) {
                var closing = session.chars[closingIndex];
                if (closing.status === "pending") {
                    closing.status = "auto";
                    closing.typed = null;
                    closing.autoFrom = session.index;
                }
            }
        }

        session.index += 1;
        skipIndentation(session);
        checkFinished(session, now);
        return true;
    }

    function backspace(session) {
        if (session.finished || session.index === 0) {
            return false;
        }

        var index = session.index - 1;
        while (index >= 0 && session.chars[index].status === "auto") {
            index -= 1;
        }

        if (index < 0) {
            return false;
        }

        var closingIndex = session.matches.openToClose[index];
        if (closingIndex !== undefined) {
            var closing = session.chars[closingIndex];
            if (closing.status === "auto" && closing.autoFrom === index) {
                closing.status = "pending";
                closing.autoFrom = null;
            }
        }

        session.chars[index].status = "pending";
        session.chars[index].typed = null;
        session.index = index;
        return true;
    }

    function elapsedMs(session, now) {
        if (session.startedAt === null) {
            return 0;
        }
        return Math.max(0, (session.finishedAt || now) - session.startedAt);
    }

    function formatTime(milliseconds) {
        var totalTenths = Math.floor(milliseconds / 100);
        var tenths = totalTenths % 10;
        var totalSeconds = Math.floor(totalTenths / 10);
        var seconds = totalSeconds % 60;
        var minutes = Math.floor(totalSeconds / 60);
        return minutes + ":" + String(seconds).padStart(2, "0") + "." + tenths;
    }

    function computeResults(session) {
        var timeMs = elapsedMs(session, session.finishedAt || Date.now());
        var correctChars = session.chars.filter(function (char) {
            return char.status === "correct";
        }).length;
        var minutes = timeMs / 60000;
        var missed = Object.keys(session.missed)
            .map(function (char) {
                return { char: char, count: session.missed[char] };
            })
            .sort(function (a, b) {
                return b.count - a.count;
            });
        return {
            timeMs: timeMs,
            correctChars: correctChars,
            totalKeystrokes: session.totalKeystrokes,
            correctKeystrokes: session.correctKeystrokes,
            wpm: minutes > 0 ? correctChars / 5 / minutes : 0,
            accuracy:
                session.totalKeystrokes > 0
                    ? (session.correctKeystrokes /
                          session.totalKeystrokes) *
                      100
                    : 100,
            missed: missed
        };
    }

    var engine = {
        normalizeCode: normalizeCode,
        createSession: createSession,
        typeCharacter: typeCharacter,
        backspace: backspace,
        hasMistakes: hasMistakes,
        elapsedMs: elapsedMs,
        formatTime: formatTime,
        computeResults: computeResults,
        findMatchingBrackets: findMatchingBrackets
    };

    global.CodeTrainerEngine = engine;

    if (typeof module !== "undefined" && module.exports) {
        module.exports = engine;
    }

    if (typeof document === "undefined") {
        return;
    }

    var snippets = global.CodeTrainerSnippets || [];
    var languageButtons = Array.prototype.slice.call(
        document.querySelectorAll(".language-button")
    );
    var difficultyButtons = Array.prototype.slice.call(
        document.querySelectorAll(".difficulty-button")
    );
    var snippetTitle = document.getElementById("snippet-title");
    var nextButton = document.getElementById("next-button");
    var restartButton = document.getElementById("restart-button");
    var codeArea = document.getElementById("code-area");
    var status = document.getElementById("status");
    var timer = document.getElementById("timer");

    var currentLanguage = "cpp";
    var currentDifficulty = "beginner";
    var currentSnippet = null;
    var session = null;
    var timerId = null;

    function snippetPool() {
        return snippets.filter(function (snippet) {
            return (
                snippet.language === currentLanguage &&
                snippet.difficulty === currentDifficulty
            );
        });
    }

    function difficultyLabel(difficulty) {
        return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    }

    function pickRandomSnippet() {
        var choices = snippetPool();
        if (choices.length === 0) {
            return null;
        }
        var next = choices[Math.floor(Math.random() * choices.length)];
        while (
            choices.length > 1 &&
            currentSnippet &&
            next.id === currentSnippet.id
        ) {
            next = choices[Math.floor(Math.random() * choices.length)];
        }
        return next;
    }

    function loadRandomSnippet(focusCode) {
        var next = pickRandomSnippet();
        if (next) {
            loadSnippet(next, focusCode);
        }
    }

    function stopTimer() {
        if (timerId !== null) {
            window.clearInterval(timerId);
            timerId = null;
        }
    }

    function updateTimer() {
        timer.textContent = formatTime(elapsedMs(session, Date.now()));
    }

    function startTimer() {
        if (timerId === null) {
            timerId = window.setInterval(updateTimer, 50);
        }
    }

    function displayCharacter(char) {
        if (char.status === "wrong") {
            if (char.typed === " ") {
                return "␣";
            }
            if (char.typed === "\n") {
                return "⏎";
            }
            return char.typed;
        }

        if (char.expected === "\n") {
            return "⏎";
        }
        return char.expected;
    }

    function scrollCurrentLineIntoView(line, span) {
        if (!line) {
            return;
        }

        if (span) {
            var spanLeft = span.offsetLeft;
            var spanRight = spanLeft + span.offsetWidth;
            if (spanRight > codeArea.scrollLeft + codeArea.clientWidth) {
                codeArea.scrollLeft =
                    spanRight - codeArea.clientWidth + 40;
            } else if (spanLeft < codeArea.scrollLeft) {
                codeArea.scrollLeft = Math.max(0, spanLeft - 40);
            }
        }

        var lineTop = line.offsetTop;
        var lineBottom = lineTop + line.offsetHeight;
        var visibleTop = codeArea.scrollTop;
        var visibleBottom = visibleTop + codeArea.clientHeight;
        var margin = line.offsetHeight;

        if (lineBottom + margin > visibleBottom) {
            codeArea.scrollTop = lineBottom + margin - codeArea.clientHeight;
        } else if (lineTop - margin < visibleTop) {
            codeArea.scrollTop = Math.max(0, lineTop - margin);
        }
    }

    function render() {
        codeArea.innerHTML = "";

        var line = document.createElement("div");
        line.className = "code-line";
        codeArea.appendChild(line);

        var currentLine = null;
        var currentSpan = null;

        session.chars.forEach(function (char, index) {
            var span = document.createElement("span");
            span.className = "char";

            if (char.expected === "\n") {
                span.classList.add("is-newline");
            }
            if (char.status !== "pending") {
                span.classList.add("is-" + char.status);
            }
            if (
                char.status === "auto" &&
                ")]}".indexOf(char.expected) !== -1
            ) {
                span.classList.add("is-auto-bracket");
            }
            if (index === session.index && !session.finished) {
                span.classList.add("is-current");
                currentLine = line;
                currentSpan = span;
            }

            span.textContent = displayCharacter(char);
            line.appendChild(span);

            if (char.expected === "\n") {
                line = document.createElement("div");
                line.className = "code-line";
                codeArea.appendChild(line);
            }
        });

        if (session.index >= session.chars.length) {
            var endCursor = document.createElement("span");
            endCursor.className = "end-cursor";
            endCursor.textContent = " ";
            line.appendChild(endCursor);
            currentLine = line;
            currentSpan = endCursor;
        }

        updateTimer();
        scrollCurrentLineIntoView(currentLine, currentSpan);
    }

    function updateStatus() {
        status.className = "status";

        if (session.finished) {
            status.classList.add("is-finished");
            status.textContent =
                "Done in " +
                formatTime(elapsedMs(session, Date.now())) +
                ". Press Esc to restart, or Next snippet for another.";
        } else if (
            session.index >= session.chars.length &&
            hasMistakes(session)
        ) {
            status.classList.add("has-mistakes");
            status.textContent = "Mistakes remain. Backspace to fix them.";
        } else if (session.startedAt === null) {
            status.textContent = "Click the code and start typing.";
        } else {
            status.textContent = "Typing " + currentSnippet.title + "...";
        }
    }

    function loadSnippet(snippet, focusCode) {
        currentSnippet = snippet;
        snippetTitle.textContent =
            difficultyLabel(snippet.difficulty) +
            " · " +
            snippet.category +
            " · " +
            snippet.title;
        session = createSession(snippet.code);
        stopTimer();
        codeArea.scrollTop = 0;
        render();
        updateStatus();
        window.dispatchEvent(
            new CustomEvent("codeTrainer:loaded", {
                detail: { snippet: snippet }
            })
        );

        if (focusCode) {
            codeArea.focus();
        }
    }

    function restart() {
        if (currentSnippet) {
            loadSnippet(currentSnippet, true);
        }
    }

    function setLanguage(language) {
        currentLanguage = language;

        languageButtons.forEach(function (button) {
            var isActive = button.dataset.language === language;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        loadRandomSnippet(true);
    }

    function setDifficulty(difficulty) {
        currentDifficulty = difficulty;

        difficultyButtons.forEach(function (button) {
            var isActive = button.dataset.difficulty === difficulty;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        loadRandomSnippet(true);
    }

    languageButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            setLanguage(button.dataset.language);
        });
    });

    difficultyButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            setDifficulty(button.dataset.difficulty);
        });
    });

    nextButton.addEventListener("click", function () {
        loadRandomSnippet(true);
    });

    restartButton.addEventListener("click", restart);

    codeArea.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            event.preventDefault();
            restart();
            return;
        }

        if (event.key === "Tab") {
            event.preventDefault();
            return;
        }

        if (event.key === "Backspace") {
            event.preventDefault();
            if (backspace(session)) {
                render();
                updateStatus();
            }
            return;
        }

        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        var typed = null;
        if (event.key === "Enter") {
            typed = "\n";
        } else if (event.key.length === 1) {
            typed = event.key;
        }

        if (typed === null) {
            return;
        }

        event.preventDefault();
        var wasStarted = session.startedAt !== null;
        if (typeCharacter(session, typed, Date.now())) {
            if (!wasStarted) {
                startTimer();
            }
            if (session.finished) {
                stopTimer();
            }
            render();
            updateStatus();
            if (session.finished) {
                window.dispatchEvent(
                    new CustomEvent("codeTrainer:finished", {
                        detail: {
                            snippet: currentSnippet,
                            results: computeResults(session)
                        }
                    })
                );
            }
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || document.activeElement === codeArea) {
            return;
        }
        var profileView = document.getElementById("profile-view");
        var authDialog = document.getElementById("auth-dialog");
        if (profileView && !profileView.hidden) {
            return;
        }
        if (authDialog && authDialog.open) {
            return;
        }
        event.preventDefault();
        restart();
    });

    ["paste", "drop"].forEach(function (eventName) {
        codeArea.addEventListener(eventName, function (event) {
            event.preventDefault();
        });
    });
    codeArea.addEventListener("dragover", function (event) {
        event.preventDefault();
    });

    loadRandomSnippet(false);
    codeArea.focus();
})(typeof window !== "undefined" ? window : globalThis);

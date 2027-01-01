(function () {
    "use strict";

    var hasBackend =
        window.location.protocol === "http:" ||
        window.location.protocol === "https:";
    var currentUser = null;
    var authMode = "login";
    var pendingResult = null;

    var authActions = document.getElementById("auth-actions");
    var userActions = document.getElementById("user-actions");
    var profileButton = document.getElementById("profile-button");
    var dialog = document.getElementById("auth-dialog");
    var form = document.getElementById("auth-form");
    var authTitle = document.getElementById("auth-title");
    var authSubmit = document.getElementById("auth-submit");
    var authToggle = document.getElementById("auth-toggle");
    var authError = document.getElementById("auth-error");
    var usernameField = document.getElementById("username-field");
    var usernameInput = document.getElementById("auth-username");
    var emailInput = document.getElementById("auth-email");
    var emailLabel = document.getElementById("auth-email-label");
    var passwordInput = document.getElementById("auth-password");
    var resultsPanel = document.getElementById("results");
    var typingView = document.getElementById("typing-view");
    var profileView = document.getElementById("profile-view");

    function localDateString(date) {
        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, "0");
        var day = String(date.getDate()).padStart(2, "0");
        return year + "-" + month + "-" + day;
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function api(path, options) {
        options = options || {};
        options.credentials = "same-origin";
        options.headers = { "Content-Type": "application/json" };
        return fetch(path, options).then(function (response) {
            return response
                .json()
                .catch(function () {
                    return {};
                })
                .then(function (data) {
                    if (!response.ok) {
                        throw new Error(
                            data.error || "Request failed. Try again."
                        );
                    }
                    return data;
                });
        });
    }

    function renderAuth() {
        var loggedIn = Boolean(currentUser);
        authActions.hidden = loggedIn;
        userActions.hidden = !loggedIn;
        if (loggedIn) {
            profileButton.textContent = currentUser.username;
        }
    }

    function setAuthMode(mode) {
        authMode = mode;
        var registering = mode === "register";
        authTitle.textContent = registering ? "Create account" : "Log in";
        authSubmit.textContent = registering ? "Register" : "Log in";
        authToggle.textContent = registering
            ? "Already have an account? Log in"
            : "Need an account? Register";
        usernameField.hidden = !registering;
        usernameInput.required = registering;
        emailLabel.textContent = registering
            ? "Email"
            : "Email or username";
        emailInput.type = registering ? "email" : "text";
        emailInput.autocomplete = registering ? "email" : "username";
        passwordInput.autocomplete = registering
            ? "new-password"
            : "current-password";
        authError.textContent = hasBackend
            ? ""
            : "Accounts need the backend. Run npm start and open " +
              "http://localhost:3000 instead of the file.";
    }

    function openAuth(mode) {
        setAuthMode(mode);
        if (typeof dialog.showModal === "function") {
            dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
    }

    document
        .getElementById("login-button")
        .addEventListener("click", function () {
            openAuth("login");
        });
    document
        .getElementById("register-button")
        .addEventListener("click", function () {
            openAuth("register");
        });
    authToggle.addEventListener("click", function () {
        setAuthMode(authMode === "login" ? "register" : "login");
    });
    document
        .getElementById("auth-close")
        .addEventListener("click", function () {
            dialog.close();
        });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!hasBackend) {
            setAuthMode(authMode);
            return;
        }
        authError.textContent = "";
        authSubmit.disabled = true;

        var request =
            authMode === "register"
                ? api("/api/auth/register", {
                      method: "POST",
                      body: JSON.stringify({
                          username: usernameInput.value.trim(),
                          email: emailInput.value.trim(),
                          password: passwordInput.value
                      })
                  })
                : api("/api/auth/login", {
                      method: "POST",
                      body: JSON.stringify({
                          login: emailInput.value.trim(),
                          password: passwordInput.value
                      })
                  });

        request
            .then(function (data) {
                currentUser = data.user;
                passwordInput.value = "";
                dialog.close();
                renderAuth();
                if (pendingResult) {
                    var pending = pendingResult;
                    pendingResult = null;
                    saveResult(pending.snippet, pending.results);
                }
            })
            .catch(function (error) {
                authError.textContent = error.message;
            })
            .then(function () {
                authSubmit.disabled = false;
            });
    });

    document
        .getElementById("logout-button")
        .addEventListener("click", function () {
            api("/api/auth/logout", { method: "POST", body: "{}" })
                .catch(function () {})
                .then(function () {
                    currentUser = null;
                    profileView.hidden = true;
                    typingView.hidden = false;
                    renderAuth();
                });
        });

    function missedLabel(char) {
        if (char === " ") return "␣";
        if (char === "\n") return "⏎";
        return char;
    }

    window.addEventListener("codeTrainer:loaded", function () {
        resultsPanel.hidden = true;
        pendingResult = null;
    });

    function saveResult(snippet, results) {
        var saveElement = document.getElementById("result-save");
        saveElement.textContent = "Saving...";
        var missed = {};
        results.missed.forEach(function (item) {
            missed[item.char] = item.count;
        });

        api("/api/results", {
            method: "POST",
            body: JSON.stringify({
                snippetId: snippet.id,
                language: snippet.language,
                difficulty: snippet.difficulty,
                category: snippet.category,
                title: snippet.title,
                timeMs: results.timeMs,
                wpm: results.wpm,
                accuracy: results.accuracy,
                correctChars: results.correctChars,
                totalKeystrokes: results.totalKeystrokes,
                correctKeystrokes: results.correctKeystrokes,
                missed: missed,
                localDate: localDateString(new Date())
            })
        })
            .then(function (saved) {
                if (saved.personalBest) {
                    document.getElementById("result-best").textContent =
                        saved.personalBest.bestWpm.toFixed(1);
                }
                saveElement.textContent = saved.isPersonalBest
                    ? "Saved. New personal best for this snippet."
                    : "Saved to your history.";
            })
            .catch(function (error) {
                saveElement.textContent =
                    "Could not save this result: " + error.message;
            });
    }

    window.addEventListener("codeTrainer:finished", function (event) {
        var snippet = event.detail.snippet;
        var results = event.detail.results;

        document.getElementById("result-wpm").textContent =
            results.wpm.toFixed(1);
        document.getElementById("result-accuracy").textContent =
            results.accuracy.toFixed(1) + "%";
        document.getElementById("result-time").textContent =
            window.CodeTrainerEngine.formatTime(results.timeMs);
        document.getElementById("result-best").textContent = "-";

        var missedElement = document.getElementById("result-missed");
        if (results.missed.length === 0) {
            missedElement.textContent = "No mistakes. Clean run.";
        } else {
            missedElement.innerHTML =
                "Most missed: " +
                results.missed
                    .slice(0, 5)
                    .map(function (item) {
                        return (
                            '<span class="missed-char">' +
                            escapeHtml(missedLabel(item.char)) +
                            "</span> ×" +
                            item.count
                        );
                    })
                    .join(" &nbsp; ");
        }

        var saveElement = document.getElementById("result-save");
        resultsPanel.hidden = false;

        if (!hasBackend) {
            saveElement.textContent =
                "Guest mode: run the backend (npm start) and log in " +
                "to save history and build a streak.";
            return;
        }
        if (!currentUser) {
            pendingResult = { snippet: snippet, results: results };
            saveElement.textContent =
                "Log in to save this result to your history and streak.";
            return;
        }

        saveResult(snippet, results);
    });

    function renderCalendar(activity) {
        var counts = {};
        activity.forEach(function (day) {
            counts[day.date] = day.count;
        });

        var calendar = document.getElementById("activity-calendar");
        calendar.innerHTML = "";

        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var start = new Date(today);
        start.setDate(start.getDate() - 181);
        start.setDate(start.getDate() - start.getDay()); // back to Sunday

        for (
            var date = new Date(start);
            date <= today;
            date.setDate(date.getDate() + 1)
        ) {
            var key = localDateString(date);
            var count = counts[key] || 0;
            var level =
                count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
            var cell = document.createElement("div");
            cell.className = "activity-day level-" + level;
            cell.title =
                key + ": " + count + (count === 1 ? " snippet" : " snippets");
            calendar.appendChild(cell);
        }
    }

    function languageName(language) {
        return { cpp: "C++", java: "Java", python: "Python" }[language] || language;
    }

    function renderProfile(data) {
        document.getElementById("profile-name").textContent =
            data.user.username;
        document.getElementById("profile-meta").textContent =
            data.user.email + " · joined " + data.user.createdAt.slice(0, 10);

        var summary = data.summary;
        document.getElementById("stat-current-streak").textContent =
            summary.currentStreak;
        document.getElementById("stat-longest-streak").textContent =
            summary.longestStreak;
        document.getElementById("stat-total").textContent = summary.total;
        document.getElementById("stat-best-wpm").textContent =
            summary.bestWpm.toFixed(1);
        document.getElementById("stat-avg-wpm").textContent =
            summary.avgWpm.toFixed(1);
        document.getElementById("stat-avg-accuracy").textContent =
            summary.avgAccuracy.toFixed(1) + "%";

        renderCalendar(data.activity);

        var languageStats = document.getElementById("language-stats");
        if (data.byLanguage.length === 0) {
            languageStats.innerHTML =
                '<p class="empty-note">No snippets completed yet.</p>';
        } else {
            languageStats.innerHTML =
                '<table class="stats-table"><thead><tr>' +
                "<th>Language</th><th>Done</th><th>Best WPM</th>" +
                "<th>Average WPM</th><th>Accuracy</th></tr></thead><tbody>" +
                data.byLanguage
                    .map(function (row) {
                        return (
                            "<tr><td>" +
                            escapeHtml(languageName(row.language)) +
                            "</td><td>" +
                            row.total +
                            "</td><td>" +
                            row.bestWpm.toFixed(1) +
                            "</td><td>" +
                            row.avgWpm.toFixed(1) +
                            "</td><td>" +
                            row.avgAccuracy.toFixed(1) +
                            "%</td></tr>"
                        );
                    })
                    .join("") +
                "</tbody></table>";
        }

        var history = document.getElementById("history-list");
        if (data.recent.length === 0) {
            history.innerHTML =
                '<p class="empty-note">Finish a snippet and it will show up here.</p>';
        } else {
            history.innerHTML =
                '<table class="stats-table"><thead><tr>' +
                "<th>Date</th><th>Snippet</th><th>Level</th>" +
                "<th>WPM</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>" +
                data.recent
                    .map(function (row) {
                        return (
                            "<tr><td>" +
                            escapeHtml(row.localDate) +
                            "</td><td>" +
                            escapeHtml(
                                languageName(row.language) + " · " + row.title
                            ) +
                            "</td><td>" +
                            escapeHtml(row.difficulty) +
                            "</td><td>" +
                            row.wpm.toFixed(1) +
                            "</td><td>" +
                            row.accuracy.toFixed(1) +
                            "%</td><td>" +
                            window.CodeTrainerEngine.formatTime(row.timeMs) +
                            "</td></tr>"
                        );
                    })
                    .join("") +
                "</tbody></table>";
        }
    }

    profileButton.addEventListener("click", function () {
        api("/api/profile?today=" + localDateString(new Date()))
            .then(function (data) {
                renderProfile(data);
                typingView.hidden = true;
                profileView.hidden = false;
            })
            .catch(function (error) {
                window.alert(error.message);
            });
    });

    document
        .getElementById("back-button")
        .addEventListener("click", function () {
            profileView.hidden = true;
            typingView.hidden = false;
            document.getElementById("code-area").focus();
        });

    renderAuth();
    if (hasBackend) {
        api("/api/me")
            .then(function (data) {
                currentUser = data.user;
                renderAuth();
            })
            .catch(function () {
                currentUser = null;
                renderAuth();
            });
    }
})();

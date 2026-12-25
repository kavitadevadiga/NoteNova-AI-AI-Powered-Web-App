
// =====================================================
// NOTENOVA AI - COMPLETE UPDATED JAVASCRIPT
// PART 1 OF 4
// =====================================================

const API_URL = "https://notenovaaiwebsite.onrender.com";

// =====================================================
// HTML ELEMENTS
// =====================================================

const loginPage = document.getElementById("loginPage");
const signupPage = document.getElementById("signupPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const confirmPassword = document.getElementById("confirmPassword");

const notesInput = document.getElementById("notesInput");
const summarizeBtn = document.getElementById("summarizeBtn");
const summaryBox = document.getElementById("summaryBox");

const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const uploadSummaryBtn = document.getElementById("uploadSummaryBtn");

const recentNotes = document.getElementById("recentNotes");

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;
let currentSummary = "";
let currentSummaryTitle = "";

// =====================================================
// SERVER RESPONSE HANDLER
// =====================================================

async function getResponseData(response) {
    const responseText = await response.text();

    try {
        return responseText ? JSON.parse(responseText) : {};
    } catch (error) {
        throw new Error(
            "The server returned an invalid response. Please try again."
        );
    }
}

// =====================================================
// PAGE NAVIGATION
// =====================================================

function showLoginPage() {
    loginPage.classList.remove("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.add("hidden");
}

function showSignupPage() {
    loginPage.classList.add("hidden");
    signupPage.classList.remove("hidden");
    dashboardPage.classList.add("hidden");
}

function showDashboard() {
    loginPage.classList.add("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");

    showSection("dashboard");
}

// =====================================================
// SIGNUP AND LOGIN LINKS
// =====================================================

const showSignupLink = document.getElementById("showSignup");
const showLoginLink = document.getElementById("showLogin");

if (showSignupLink) {
    showSignupLink.addEventListener("click", function(event) {
        event.preventDefault();
        showSignupPage();
    });
}

if (showLoginLink) {
    showLoginLink.addEventListener("click", function(event) {
        event.preventDefault();
        showLoginPage();
    });
}

// =====================================================
// SIGNUP
// =====================================================

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = signupName.value.trim();
        const email = signupEmail.value.trim();
        const password = signupPassword.value;
        const confirm = confirmPassword.value;

        if (!name || !email || !password || !confirm) {
            alert("Please fill all fields.");
            return;
        }

        if (password !== confirm) {
            alert("Passwords do not match.");
            return;
        }
const submitButton = signupForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const data = await getResponseData(response);

            if (!response.ok) {
                alert(data.message || data.error || "Registration failed.");
                return;
            }

            alert(data.message || "Account created successfully!");

            signupForm.reset();
            showLoginPage();

        } catch (error) {
            console.error("Signup error:", error);
            alert(error.message || "Unable to connect to the server.");

        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}
// =====================================================
// LOGIN
// =====================================================

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = loginEmail.value.trim();
        const password = loginPassword.value;

        if (!email || !password) {
            alert("Please enter email and password.");
            return;
        }

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await getResponseData(response);

            if (!response.ok) {
                alert(data.message || data.error || "Invalid login details.");
                return;
            }

            currentUser = {
                name: data.user?.name || email.split("@")[0],
                email: data.user?.email || email
            };

            localStorage.setItem(
                "notenovaUser",
                JSON.stringify(currentUser)
            );

            showDashboard();
            loadUserData();

            alert("Login successful!");

        } catch (error) {
            console.error("Login error:", error);
            alert(error.message || "Unable to connect to the server.");

        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}
// =====================================================
// PART 2 OF 4
// LOCAL STORAGE
// =====================================================

function getNotes() {
    if (!currentUser) return [];

    try {
        return JSON.parse(
            localStorage.getItem("notenova_notes_" + currentUser.email) || "[]"
        );
    } catch (error) {
        return [];
    }
}

function saveNotes(notes) {
    if (!currentUser) return;

    localStorage.setItem(
        "notenova_notes_" + currentUser.email,
        JSON.stringify(notes)
    );
}

function getFavorites() {
    if (!currentUser) return [];

    try {
        return JSON.parse(
            localStorage.getItem("notenova_favorites_" + currentUser.email) || "[]"
        );
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    if (!currentUser) return;

    localStorage.setItem(
        "notenova_favorites_" + currentUser.email,
        JSON.stringify(favorites)
    );
}

// =====================================================
// SAFE TEXT DISPLAY
// =====================================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

// =====================================================
// PARSE SUMMARY RESPONSE
// =====================================================

function parseSummaryResponse(rawSummary) {
    const raw = String(rawSummary || "").trim();

    const shortMatch = raw.match(
        /SHORT SUMMARY:\s*([\s\S]*?)(?=\n\s*DETAILED SUMMARY:|\n\s*IMPORTANT KEY POINTS:|$)/i
    );

    const pointsMatch = raw.match(
        /IMPORTANT KEY POINTS:\s*([\s\S]*)$/i
    );

    const shortSummary = shortMatch
        ? shortMatch[1].trim()
        : raw;

    const importantPoints = pointsMatch
        ? pointsMatch[1]
            .split(/\r?\n/)
            .map(point => point.replace(/^\s*[-•*]\s*/, "").trim())
            .filter(point => point.length > 0)
        : [];

    return {
        shortSummary: shortSummary,
        importantPoints: importantPoints
    };
}

// =====================================================
// DISPLAY SUMMARY
// =====================================================

function displaySummary(shortSummary, title, importantPoints = []) {
    if (!summaryBox) return;

    currentSummary = shortSummary;
    currentSummaryTitle = title;

    let importantPointsHTML = "";

    if (importantPoints.length > 0) {
        importantPointsHTML = `
            <div class="important-points">
                <h3>Important Points</h3>
                <ul>
                    ${importantPoints.map(point => `
                        <li>${escapeHTML(point)}</li>
                    `).join("")}
                </ul>
            </div>
        `;
    }

    summaryBox.innerHTML = `
        <div class="short-summary">
            <h3>Short Summary</h3>
            <p>${escapeHTML(shortSummary)}</p>
        </div>

        ${importantPointsHTML}

        <button type="button" id="saveNoteBtn">
            Save Note
        </button>

        <button type="button" id="favoriteBtn">
            Add to Favorites
        </button>
    `;

    document.getElementById("saveNoteBtn")
        ?.addEventListener("click", saveNote);

    document.getElementById("favoriteBtn")
        ?.addEventListener("click", addFavorite);
}
// =====================================================
// PART 3 - SUMMARIZE, SAVE NOTES AND FAVORITES
// =====================================================

// TEXT SUMMARIZATION
if (summarizeBtn) {
    summarizeBtn.addEventListener("click", async function () {
        const text = notesInput ? notesInput.value.trim() : "";

        if (!text) {
            alert("Please enter some text first!");
            return;
        }

        try {
            summarizeBtn.disabled = true;
            summarizeBtn.textContent = "Summarizing...";

            const response = await fetch(`${API_URL}/summarize`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ notes: text })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Summarization failed.");
            }

            displaySummary(data.summary);

        } catch (error) {
            alert(error.message);
        } finally {
            summarizeBtn.disabled = false;
            summarizeBtn.textContent = "Summarize";
        }
    });
}


// FILE NAME DISPLAY
if (fileInput) {
    fileInput.addEventListener("change", function () {
        const fileName = this.files.length
            ? this.files[0].name
            : "No file selected";

        if (fileNameDisplay) {
            fileNameDisplay.textContent = fileName;
        }
    });
}


// UPLOAD AND SUMMARIZE FILE
async function summarizeUploadedFile() {
    if (!fileInput || !fileInput.files.length) {
        alert("Please choose a document first!");
        return;
    }

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    try {
        const response = await fetch(`${API_URL}/summarize-file`, {
            method: "POST",
            body: formData
        });

        const data = await getResponseData(response);

        if (!response.ok || !data.success) {
            throw new Error(data.message || "File summarization failed.");
        }

        displaySummary(data.summary);

    } catch (error) {
        alert(error.message);
    }
}

window.summarizeUploadedFile = summarizeUploadedFile;


// SAVE NOTE
if (saveNoteBtn) {
    saveNoteBtn.addEventListener("click", function () {
        const summary = summaryOutput
            ? summaryOutput.innerText.trim()
            : "";

        if (!summary) {
            alert("Please summarize something first!");
            return;
        }

        const notes = getNotes();

        notes.push({
            id: Date.now(),
            content: summary,
            date: new Date().toLocaleString()
        });

        saveNotes(notes);
        alert("Note saved successfully!");
    });
}


// ADD FAVORITE
if (addFavoriteBtn) {
    addFavoriteBtn.addEventListener("click", function () {
        const summary = summaryOutput
            ? summaryOutput.innerText.trim()
            : "";

        if (!summary) {
            alert("Please summarize something first!");
            return;
        }

        const favorites = getFavorites();

        favorites.push({
            id: Date.now(),
            content: summary,
            date: new Date().toLocaleString()
        });

        saveFavorites(favorites);
        alert("Added to favorites!");
    });
}


// DISPLAY SAVED NOTES
function displayNotes() {
    if (!notesList) return;

    const notes = getNotes();

    notesList.innerHTML = "";

    notes.forEach(function (note) {
        notesList.innerHTML += `
            <div class="note-card">
                <p>${escapeHTML(note.content)}</p>
                <small>${escapeHTML(note.date)}</small>
                <button onclick="deleteNote(${note.id})">
                    Delete
                </button>
            </div>
        `;
    });
}


// DELETE NOTE
function deleteNote(id) {
    const notes = getNotes().filter(note => note.id !== id);
    saveNotes(notes);
    displayNotes();
}

window.deleteNote = deleteNote;


// DISPLAY FAVORITES
function displayFavorites() {
    if (!favoritesList) return;

    const favorites = getFavorites();

    favoritesList.innerHTML = "";

    favorites.forEach(function (favorite) {
        favoritesList.innerHTML += `
            <div class="favorite-card">
                <p>${escapeHTML(favorite.content)}</p>
                <small>${escapeHTML(favorite.date)}</small>
                <button onclick="deleteFavorite(${favorite.id})">
                    Delete
                </button>
            </div>
        `;
    });
}


// DELETE FAVORITE
function deleteFavorite(id) {
    const favorites = getFavorites().filter(
        favorite => favorite.id !== id
    );

    saveFavorites(favorites);
    displayFavorites();
}

window.deleteFavorite = deleteFavorite;
// =====================================================
// PART 4 - DASHBOARD NAVIGATION AND SETTINGS
// =====================================================


// SHOW DASHBOARD SECTION
function showSection(sectionName) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.add("hidden");
    });

    const selectedSection = document.getElementById(
        sectionName + "Section"
    );

    if (selectedSection) {
        selectedSection.classList.remove("hidden");
    }

    if (sectionName === "notes") {
        displayNotes();
    }

    if (sectionName === "favorites") {
        displayFavorites();
    }

    if (sidebar) {
        sidebar.classList.remove("active");
    }
}


// LOAD USER DATA
function loadUserData() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (accountName) {
        accountName.value = user.name || "";
    }

    if (accountEmail) {
        accountEmail.value = user.email || "";
    }

    displayNotes();
    displayFavorites();
}


// SIDEBAR MENU
if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("active");
    });
}


// SIDEBAR NAVIGATION
document.querySelectorAll("[data-section]").forEach(button => {
    button.addEventListener("click", function () {
        const sectionName = this.dataset.section;
        showSection(sectionName);
    });
});


// ACCOUNT SETTINGS
if (accountForm) {
    accountForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (accountName) {
            user.name = accountName.value.trim();
        }

        localStorage.setItem("user", JSON.stringify(user));

        alert("Account settings updated successfully!");
    });
}


// NOTIFICATION SETTINGS
if (notificationBtn) {
    notificationBtn.addEventListener("click", function () {
        alert("Notification settings are currently unavailable.");
    });
}


// LOGOUT
if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("user");
        showLoginPage();
    });
}


// INITIAL PAGE
showLoginPage();

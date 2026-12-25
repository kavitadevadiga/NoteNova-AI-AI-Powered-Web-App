
// =====================================================
// NOTENOVA AI - COMPLETE CORRECTED JAVASCRIPT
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

// Signup and login links

const showSignupLink = document.getElementById("showSignup");
const showLoginLink = document.getElementById("showLogin");

if (showSignupLink) {
    showSignupLink.addEventListener("click", function (event) {
        event.preventDefault();
        showSignupPage();
    });
}

if (showLoginLink) {
    showLoginLink.addEventListener("click", function (event) {
        event.preventDefault();
        showLoginPage();
    });
}

// =====================================================
// SIGNUP
// =====================================================

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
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
    loginForm.addEventListener("submit", async function (event) {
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

            // Your Flask backend returns the user inside data.user.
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
// LOCAL STORAGE
// =====================================================

function getNotes() {
    if (!currentUser) return [];

    return JSON.parse(
        localStorage.getItem("notenova_notes_" + currentUser.email) || "[]"
    );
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

    return JSON.parse(
        localStorage.getItem("notenova_favorites_" + currentUser.email) || "[]"
    );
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
    return String(value).replace(/[&<>"']/g, function (character) {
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
// SEPARATE SHORT SUMMARY AND IMPORTANT POINTS
// =====================================================

function parseSummaryResponse(rawSummary) {
    const raw = String(rawSummary || "").trim();

    const shortMatch = raw.match(
        /SHORT SUMMARY:\s*([\s\S]*?)(?=\n\s*DETAILED SUMMARY:|\n\s*IMPORTANT KEY POINTS:|$)/i
    );

    const pointsMatch = raw.match(
        /IMPORTANT KEY POINTS:\s*([\s\S]*)$/i
    );

    let shortSummary = shortMatch
        ? shortMatch[1].trim()
        : raw;

    let importantPoints = [];

    if (pointsMatch) {
        importantPoints = pointsMatch[1]
            .split(/\r?\n/)
            .map(point => point.replace(/^\s*[-•*]\s*/, "").trim())
            .filter(point => point.length > 0);
    }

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

    document.getElementById("saveNoteBtn").addEventListener(
        "click",
        saveNote
    );

    document.getElementById("favoriteBtn").addEventListener(
        "click",
        addFavorite
    );
}

// =====================================================
// TEXT SUMMARIZATION
// =====================================================

if (summarizeBtn) {
    summarizeBtn.addEventListener("click", async function () {
        const text = notesInput ? notesInput.value.trim() : "";

        if (!text) {
            alert("Please enter some text first.");
            return;
        }

        summarizeBtn.disabled = true;
        summarizeBtn.textContent = "Summarizing...";

        try {
            const response = await fetch(`${API_URL}/summarize`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },

                // IMPORTANT: Flask expects "notes", not "text".
                body: JSON.stringify({
                    notes: text
                })
            });

            const data = await getResponseData(response);

            if (!response.ok) {
                alert(data.message || data.error || "Summarization failed.");
                return;
            }

            if (!data.summary) {
                alert("No summary received from server.");
                return;
            }

            const result = parseSummaryResponse(data.summary);

            displaySummary(
                result.shortSummary,
                "Text Summary",
                result.importantPoints
            );

        } catch (error) {
            console.error("Summarization error:", error);
            alert(error.message || "Unable to summarize. Please try again.");

        } finally {
            summarizeBtn.disabled = false;
            summarizeBtn.textContent = "Summarize";
        }
    });
}

// =====================================================
// FILE NAME DISPLAY
// =====================================================

if (fileInput) {
    fileInput.addEventListener("change", function () {
        if (fileInput.files.length > 0 && fileName) {
            fileName.textContent = fileInput.files[0].name;
        } else if (fileName) {
            fileName.textContent = "";
        }
    });
}

// =====================================================
// SUMMARIZE UPLOADED DOCUMENT
// =====================================================

async function summarizeUploadedFile() {
    if (!fileInput || !fileInput.files.length) {
        alert("Please choose a document first!");
        return;
    }

    const file = fileInput.files[0];
    const formData = new FormData();

    formData.append("file", file);

    if (uploadSummaryBtn) {
        uploadSummaryBtn.disabled = true;
        uploadSummaryBtn.textContent = "Summarizing...";
    }

    try {
        const response = await fetch(`${API_URL}/summarize-file`, {
            method: "POST",
            body: formData
        });

        const data = await getResponseData(response);

        if (!response.ok) {
            alert(data.message || data.error || "File summarization failed.");
            return;
        }

        if (!data.summary) {
            alert("No summary received from server.");
            return;
        }

        const result = parseSummaryResponse(data.summary);

        displaySummary(
            result.shortSummary,
            file.name,
            result.importantPoints
        );

    } catch (error) {
        console.error("File summarization error:", error);
        alert(error.message || "Unable to process the document.");

    } finally {
        if (uploadSummaryBtn) {
            uploadSummaryBtn.disabled = false;
            uploadSummaryBtn.textContent = "Summarize Document";
        }
    }
}

window.summarizeUploadedFile = summarizeUploadedFile;

// =====================================================
// SAVE NOTE
// =====================================================

function saveNote() {
    if (!currentUser || !currentSummary) return;

    const notes = getNotes();

    notes.unshift({
        id: Date.now(),
        title: currentSummaryTitle,
        summary: currentSummary,
        date: new Date().toLocaleDateString()
    });

    saveNotes(notes);
    displayNotes();

    alert("Note saved successfully!");
}

// =====================================================
// ADD FAVORITE
// =====================================================

function addFavorite() {
    if (!currentUser || !currentSummary) return;

    const favorites = getFavorites();

    favorites.unshift({
        id: Date.now(),
        title: currentSummaryTitle,
        summary: currentSummary,
        date: new Date().toLocaleDateString()
    });

    saveFavorites(favorites);
    displayFavorites();

    alert("Added to Favorites!");
}

// =====================================================
// DISPLAY MY NOTES
// =====================================================

function displayNotes() {
    if (!recentNotes || !currentUser) return;

    const notes = getNotes();

    if (notes.length === 0) {
        recentNotes.innerHTML = "<p>No saved notes yet.</p>";
        return;
    }

    recentNotes.innerHTML = notes.map(note => `
        <div class="note-card">
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.summary)}</p>
            <small>${escapeHTML(note.date)}</small>

            <button type="button"
                onclick="deleteNote(${Number(note.id)})">
                Delete
            </button>
        </div>
    `).join("");
}

function deleteNote(id) {
    const notes = getNotes().filter(
        note => Number(note.id) !== Number(id)
    );

    saveNotes(notes);
    displayNotes();
}

window.deleteNote = deleteNote;

// =====================================================
// DISPLAY FAVORITES
// =====================================================

function displayFavorites() {
    if (!currentUser) return;

    const favoritesContainer = document.querySelector(
        "#favoritesSection .recent-grid"
    );

    if (!favoritesContainer) return;

    const favorites = getFavorites();

    if (favorites.length === 0) {
        favoritesContainer.innerHTML = "<p>No favorites yet.</p>";
        return;
    }

    favoritesContainer.innerHTML = favorites.map(item => `
        <div class="note-card">
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.summary)}</p>
            <small>${escapeHTML(item.date || "")}</small>

            <button type="button"
                onclick="deleteFavorite(${Number(item.id)})">
                Remove
            </button>
        </div>
    `).join("");
}

function deleteFavorite(id) {
    const favorites = getFavorites().filter(
        item => Number(item.id) !== Number(id)
    );
                     

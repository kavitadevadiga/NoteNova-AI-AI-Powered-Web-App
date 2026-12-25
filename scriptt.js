// =====================================================
// NOTENOVA AI - CORRECTED JAVASCRIPT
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

const recentNotes = document.getElementById("recentNotes");
const favoritesList = document.querySelector("#favoritesSection .recent-grid");

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const logoutBtn = document.getElementById("logoutBtn");

const avatar = document.getElementById("avatar");
const userName = document.getElementById("userName");

const accountForm = document.getElementById("accountForm");
const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");
const accountMessage = document.getElementById("accountMessage");

const notificationSummary = document.getElementById("notificationSummary");
const notificationFavorites = document.getElementById("notificationFavorites");
const notificationUpdates = document.getElementById("notificationUpdates");
const saveNotificationBtn = document.getElementById("saveNotificationBtn");
const notificationMessage = document.getElementById("notificationMessage");

const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");

// =====================================================
// CURRENT USER AND SUMMARY
// =====================================================

let currentUser = null;
let currentSummary = "";
let currentSummaryTitle = "My Summary";
let currentImportantPoints = [];

// =====================================================
// SERVER RESPONSE
// =====================================================

async function getResponseData(response) {
    const responseText = await response.text();

    try {
        return responseText ? JSON.parse(responseText) : {};
    } catch (error) {
        throw new Error("Invalid server response. Please try again.");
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

    loadUserData();
    showSection("dashboard");
}

// =====================================================
// SIGNUP AND LOGIN LINKS
// =====================================================

document.getElementById("showSignup").addEventListener("click", function(event) {
    event.preventDefault();
    showSignupPage();
});

document.getElementById("showLogin").addEventListener("click", function(event) {
    event.preventDefault();
    showLoginPage();
});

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

        const button = signupForm.querySelector('button[type="submit"]');
        button.disabled = true;

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await getResponseData(response);

            if (!response.ok) {
                alert(data.message || "Registration failed.");
                return;
            }

            alert(data.message || "Account created successfully!");
            signupForm.reset();
            showLoginPage();

        } catch (error) {
            alert(error.message);
        } finally {
            button.disabled = false;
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
            alert("Please enter your email and password.");
            return;
        }

        const button = loginForm.querySelector('button[type="submit"]');
        button.disabled = true;

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success) {
                alert(data.message || "Invalid login details.");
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
            alert("Login successful!");

        } catch (error) {
            alert(error.message);
        } finally {
            button.disabled = false;
        }
    });
}// =====================================================
// PART 2 OF 4
// NOTES STORAGE AND SUMMARY DISPLAY
// =====================================================


// =====================================================
// LOAD CURRENT USER
// =====================================================

function getCurrentUser() {
    if (currentUser) return currentUser;

    try {
        currentUser = JSON.parse(
            localStorage.getItem("notenovaUser") || "null"
        );
    } catch (error) {
        currentUser = null;
    }

    return currentUser;
}


// =====================================================
// NOTES STORAGE
// =====================================================

function getNotes() {
    const user = getCurrentUser();

    if (!user) return [];

    try {
        return JSON.parse(
            localStorage.getItem("notenova_notes_" + user.email) || "[]"
        );
    } catch (error) {
        return [];
    }
}

function saveNotes(notes) {
    const user = getCurrentUser();

    if (!user) return;

    localStorage.setItem(
        "notenova_notes_" + user.email,
        JSON.stringify(notes)
    );
}


// =====================================================
// FAVORITES STORAGE
// =====================================================

function getFavorites() {
    const user = getCurrentUser();

    if (!user) return [];

    try {
        return JSON.parse(
            localStorage.getItem("notenova_favorites_" + user.email) || "[]"
        );
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    const user = getCurrentUser();

    if (!user) return;

    localStorage.setItem(
        "notenova_favorites_" + user.email,
        JSON.stringify(favorites)
    );
}


// =====================================================
// SAFE HTML DISPLAY
// =====================================================

function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, function(character) {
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
// PARSE AI SUMMARY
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
        shortSummary,
        importantPoints
    };
}


// =====================================================
// DISPLAY AI SUMMARY
// =====================================================

function displaySummary(rawSummary, title = "My Summary") {
    if (!summaryBox) return;

    const parsed = parseSummaryResponse(rawSummary);

    currentSummary = parsed.shortSummary;
    currentSummaryTitle = title;
    currentImportantPoints = parsed.importantPoints;

    let importantPointsHTML = "";

    if (currentImportantPoints.length > 0) {
        importantPointsHTML = `
            <div class="important-points">
                <h3>Important Points</h3>
                <ul>
                    ${currentImportantPoints.map(point => `
                        <li>${escapeHTML(point)}</li>
                    `).join("")}
                </ul>
            </div>
        `;
    }

    summaryBox.innerHTML = `
        <div class="short-summary">
            <h3>Short Summary</h3>
            <p>${escapeHTML(currentSummary)}</p>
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
        .addEventListener("click", saveNote);

    document.getElementById("favoriteBtn")
        .addEventListener("click", addFavorite);
}
// =====================================================
// PART 3 OF 4
// SUMMARIZATION, SAVED NOTES AND FAVORITES
// =====================================================


// =====================================================
// TEXT SUMMARIZATION
// =====================================================

if (summarizeBtn) {
    summarizeBtn.addEventListener("click", async function() {

        const text = notesInput.value.trim();

        if (!text) {
            alert("Please paste your notes first!");
            return;
        }

        try {
            summarizeBtn.disabled = true;
            summarizeBtn.textContent = "Generating Summary...";

            const response = await fetch(`${API_URL}/summarize`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    notes: text
                })
            });

            const data = await getResponseData(response);

            if (!response.ok || !data.success || !data.summary) {
                throw new Error(data.message || "Summary generation failed.");
            }

            displaySummary(data.summary, "Pasted Notes");

        } catch (error) {
            console.error("Summary error:", error);
            alert(error.message);

        } finally {
            summarizeBtn.disabled = false;
            summarizeBtn.textContent = "✨ Generate Summary";
        }
    });
}


// =====================================================
// FILE NAME DISPLAY
// =====================================================

if (fileInput) {
    fileInput.addEventListener("change", function() {

        if (fileName) {
            fileName.textContent = this.files.length
                ? this.files[0].name
                : "No file selected";
        }
    });
}


// =====================================================
// UPLOAD AND SUMMARIZE DOCUMENT
// =====================================================

async function summarizeUploadedFile() {

    if (!fileInput || !fileInput.files.length) {
        alert("Please choose a document first!");
        return;
    }

    const formData = new FormData();

    formData.append("file", fileInput.files[0]);

    if (uploadSummaryBtn) {
        uploadSummaryBtn.disabled = true;
        uploadSummaryBtn.textContent = "Generating Summary...";
    }

    try {
        const response = await fetch(`${API_URL}/summarize-file`, {
            method: "POST",
            body: formData
        });

        const data = await getResponseData(response);

        if (!response.ok || !data.success || !data.summary) {
            throw new Error(data.message || "Document summarization failed.");
        }

        displaySummary(data.summary, fileInput.files[0].name);

    } catch (error) {
        console.error("File summary error:", error);
        alert(error.message);

    } finally {
        if (uploadSummaryBtn) {
            uploadSummaryBtn.disabled = false;
            uploadSummaryBtn.textContent = "✨ Generate Summary";
        }
    }
}

window.summarizeUploadedFile = summarizeUploadedFile;


// =====================================================
// SAVE NOTE
// =====================================================

function saveNote() {

    if (!currentSummary.trim()) {
        alert("Please generate a summary first!");
        return;
    }

    const notes = getNotes();

    const note = {
        id: Date.now(),
        title: currentSummaryTitle,
        content: currentSummary,
        importantPoints: currentImportantPoints,
        date: new Date().toLocaleString()
    };

    notes.push(note);

    saveNotes(notes);

    displayNotes();

    const saveBtn = document.getElementById("saveNoteBtn");

    if (saveBtn) {
        saveBtn.textContent = "✓ Note Saved Successfully!";
        saveBtn.disabled = true;
    }
}


// =====================================================
// ADD TO FAVORITES
// =====================================================

function addFavorite() {

    if (!currentSummary.trim()) {
        alert("Please generate a summary first!");
        return;
    }

    const favorites = getFavorites();

    const favorite = {
        id: Date.now(),
        title: currentSummaryTitle,
        content: currentSummary,
        importantPoints: currentImportantPoints,
        date: new Date().toLocaleString()
    };

    favorites.push(favorite);

    saveFavorites(favorites);

    displayFavorites();

    const favoriteBtn = document.getElementById("favoriteBtn");

    if (favoriteBtn) {
        favoriteBtn.textContent = "⭐ Added to Favorites Successfully!";
        favoriteBtn.disabled = true;
    }
}

// =====================================================
// DISPLAY MY NOTES
// =====================================================

function displayNotes() {

    if (!recentNotes) return;

    const notes = getNotes();

    if (notes.length === 0) {
        recentNotes.innerHTML = `
            <div class="note-card">
                <div class="note-icon">📘</div>
                <div>
                    <h3>No Saved Notes Yet</h3>
                    <p>Your saved summaries will appear here.</p>
                </div>
            </div>
        `;
        return;
    }

    recentNotes.innerHTML = notes.map(note => `
        <div class="note-card">
            <div class="note-icon">📄</div>
            <div>
                <h3>${escapeHTML(note.title)}</h3>
                <p>${escapeHTML(note.content)}</p>
                <small>${escapeHTML(note.date)}</small>
            </div>

            <button type="button"
                onclick="deleteNote(${Number(note.id)})">
                Delete
            </button>
        </div>
    `).join("");
}


// =====================================================
// DELETE NOTE
// =====================================================

function deleteNote(id) {

    const notes = getNotes().filter(note => note.id !== id);

    saveNotes(notes);

    displayNotes();

    alert("Note deleted.");
}

window.deleteNote = deleteNote;


// =====================================================
// DISPLAY FAVORITES
// =====================================================

function displayFavorites() {

    if (!favoritesList) return;

    const favorites = getFavorites();

    if (favorites.length === 0) {
        favoritesList.innerHTML = `
            <div class="note-card">
                <div class="note-icon">⭐</div>
                <div>
                    <h3>No Favorites Yet</h3>
                    <p>Your favorite summaries will appear here.</p>
                </div>
            </div>
        `;
        return;
    }

    favoritesList.innerHTML = favorites.map(favorite => `
        <div class="note-card">
            <div class="note-icon">⭐</div>
            <div>
                <h3>${escapeHTML(favorite.title)}</h3>
                <p>${escapeHTML(favorite.content)}</p>
                <small>${escapeHTML(favorite.date)}</small>
            </div>

            <button type="button"
                onclick="deleteFavorite(${Number(favorite.id)})">
                Delete
            </button>
        </div>
    `).join("");
}


// =====================================================
// DELETE FAVORITE
// =====================================================

function deleteFavorite(id) {

    const favorites = getFavorites().filter(
        favorite => favorite.id !== id
    );

    saveFavorites(favorites);

    displayFavorites();

    alert("Favorite removed.");
}

window.deleteFavorite = deleteFavorite;
// =====================================================
// NOTENOVA AI - COMPLETE JAVASCRIPT
// PART 4 OF 4
// =====================================================


// =====================================================
// UPDATE USER PROFILE
// =====================================================

function updateProfile() {

    const user = getCurrentUser();

    if (!user) return;

    if (userName) {
        userName.textContent = user.name;
    }

    if (avatar) {
        avatar.textContent = user.name.charAt(0).toUpperCase();
    }

    if (accountName) {
        accountName.value = user.name;
    }

    if (accountEmail) {
        accountEmail.value = user.email;
    }
}


// =====================================================
// LOAD USER DATA
// =====================================================

function loadUserData() {

    getCurrentUser();

    updateProfile();

    loadNotificationPreferences();

    displayNotes();

    displayFavorites();
}


// =====================================================
// DASHBOARD NAVIGATION
// =====================================================

function showSection(sectionName) {

    document.querySelectorAll(".content-section").forEach(section => {
        section.style.display = "none";
        section.classList.add("hidden");
    });

    const selectedSection = document.getElementById(
        sectionName + "Section"
    );

    if (selectedSection) {
        selectedSection.style.display = "block";
        selectedSection.classList.remove("hidden");
    }

    document.querySelectorAll("[data-section]").forEach(link => {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        `[data-section="${sectionName}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    if (pageTitle) {
        const titles = {
            dashboard: "Dashboard",
            notes: "My Saved Notes",
            favorites: "Favorites",
            settings: "Manage Account"
        };

        pageTitle.textContent = titles[sectionName] || "NoteNova AI";
    }

    if (pageSubtitle) {
        const subtitles = {
            dashboard: "Welcome to your dashboard!",
            notes: "View and manage your saved notes.",
            favorites: "Your favorite summaries.",
            settings: "Manage your account and preferences."
        };

        pageSubtitle.textContent = subtitles[sectionName] || "";
    }

    if (sectionName === "notes") {
        displayNotes();
    }

    if (sectionName === "favorites") {
        displayFavorites();
    }

    if (sidebar) {
         sidebar.classList.remove("open");
    }
}


// =====================================================
// SIDEBAR MENU BUTTON
// =====================================================

if (menuBtn && sidebar) {

    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

}


// =====================================================
// NAVIGATION LINKS
// =====================================================

document.querySelectorAll("[data-section]").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const sectionName = this.getAttribute("data-section");

        showSection(sectionName);

    });

});


// =====================================================
// ACCOUNT FORM
// =====================================================

if (accountForm) {

    accountForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const user = getCurrentUser();

        if (!user) return;

        const updatedName = accountName.value.trim();

        if (!updatedName) {
            alert("Please enter your name.");
            return;
        }

        user.name = updatedName;

        localStorage.setItem(
            "notenovaUser",
            JSON.stringify(user)
        );

        currentUser = user;

        updateProfile();

        if (accountMessage) {
            accountMessage.textContent = "Profile updated successfully!";
        }

    });

}


// =====================================================
// SAVE NOTIFICATION PREFERENCES
// =====================================================

function saveNotificationPreferences() {

    const user = getCurrentUser();

    if (!user) return;

    const preferences = {
        summary: notificationSummary.checked,
        favorites: notificationFavorites.checked,
        updates: notificationUpdates.checked
    };

    localStorage.setItem(
        "notenova_notifications_" + user.email,
        JSON.stringify(preferences)
    );

    if (notificationMessage) {
        notificationMessage.textContent =
            "Notification preferences saved successfully!";
    }
}


// =====================================================
// LOAD NOTIFICATION PREFERENCES
// =====================================================

function loadNotificationPreferences() {

    const user = getCurrentUser();

    if (!user) return;

    const savedPreferences = localStorage.getItem(
        "notenova_notifications_" + user.email
    );

    if (!savedPreferences) return;

    const preferences = JSON.parse(savedPreferences);

    if (notificationSummary) {
        notificationSummary.checked = preferences.summary;
    }

    if (notificationFavorites) {
        notificationFavorites.checked = preferences.favorites;
    }

    if (notificationUpdates) {
        notificationUpdates.checked = preferences.updates;
    }
}


// =====================================================
// NOTIFICATION SAVE BUTTON
// =====================================================

if (saveNotificationBtn) {

    saveNotificationBtn.addEventListener("click", function() {

        saveNotificationPreferences();

    });

}


// =====================================================
// LOGOUT
// =====================================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", function() {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) return;

        currentUser = null;

        currentSummary = "";
        currentSummaryTitle = "";
        currentImportantPoints = [];

        localStorage.removeItem("notenovaUser");

        if (loginForm) {
            loginForm.reset();
        }

        showLoginPage();

    });

}


// =====================================================
// INITIAL PAGE
// =====================================================

showLoginPage();

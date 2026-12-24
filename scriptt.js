/                           
// =====================================================
// NOTENOVA AI - COMPLETE JAVASCRIPT
// =====================================================

const API_URL = "https://notenovaaiwebsite.onrender.com";

// =====================================================
// PAGE ELEMENTS
// =====================================================

const loginPage = document.getElementById("loginPage");
const signupPage = document.getElementById("signupPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const showSignupBtn = document.getElementById("showSignup");
const showLoginBtn = document.getElementById("showLogin");

const userName = document.getElementById("userName");
const avatar = document.getElementById("avatar");

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const logoutBtn = document.getElementById("logoutBtn");

const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");

const navLinks = document.querySelectorAll(".nav-link");

const sections = {
    dashboard: document.getElementById("dashboardSection"),
    notes: document.getElementById("notesSection"),
    favorites: document.getElementById("favoritesSection"),
    settings: document.getElementById("settingsSection")
};

const notesInput = document.getElementById("notesInput");
const summarizeBtn = document.getElementById("summarizeBtn");
const summaryBox = document.getElementById("summaryBox");

const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const uploadSummaryBtn = document.getElementById("uploadSummaryBtn");

const recentNotes = document.getElementById("recentNotes");

const favoritesGrid = document.querySelector(
    "#favoritesSection .recent-grid"
);

const accountForm = document.getElementById("accountForm");
const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");
const accountMessage = document.getElementById("accountMessage");

const notificationSummary = document.getElementById("notificationSummary");
const notificationFavorites = document.getElementById("notificationFavorites");
const notificationUpdates = document.getElementById("notificationUpdates");
const saveNotificationBtn = document.getElementById("saveNotificationBtn");
const notificationMessage = document.getElementById("notificationMessage");

// =====================================================
// CURRENT USER
// =====================================================

let currentUser = null;
let currentSummaryId = null;

// =====================================================
// LOCAL STORAGE
// =====================================================

function getStorageKey(type) {
    if (!currentUser) return null;

    return "notenova_" + type + "_" +
        currentUser.email.toLowerCase();
}

function getSavedNotes() {
    const key = getStorageKey("notes");
    if (!key) return [];

    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        console.error("Notes error:", error);
        return [];
    }
}

function saveNotes(notes) {
    const key = getStorageKey("notes");
    if (!key) return;

    try {
        localStorage.setItem(key, JSON.stringify(notes));
    } catch (error) {
        console.error("Save notes error:", error);
        alert("Unable to save notes in this browser.");
    }
}

// =====================================================
// ACCOUNT STORAGE
// =====================================================

function getAccountName(defaultName) {
    const key = getStorageKey("account");
    if (!key) return defaultName;

    return localStorage.getItem(key) || defaultName;
}

function saveAccountName(name) {
    const key = getStorageKey("account");
    if (!key) return false;

    try {
        localStorage.setItem(key, name);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

// =====================================================
// NOTIFICATION STORAGE
// =====================================================

function getNotificationSettings() {
    const defaults = {
        summary: true,
        favorites: true,
        updates: false
    };

    const key = getStorageKey("notifications");
    if (!key) return defaults;

    try {
        return {
            ...defaults,
            ...(JSON.parse(localStorage.getItem(key)) || {})
        };
    } catch (error) {
        console.error(error);
        return defaults;
    }
}

function saveNotificationSettings(settings) {
    const key = getStorageKey("notifications");
    if (!key) return false;

    try {
        localStorage.setItem(key, JSON.stringify(settings));
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

// =====================================================
// PAGE NAVIGATION
// =====================================================

function showLogin() {
    loginPage.classList.remove("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.add("hidden");

    if (sidebar) sidebar.classList.remove("open");
    dashboardPage.classList.remove("sidebar-open");
}

function showSignup() {
    loginPage.classList.add("hidden");
    signupPage.classList.remove("hidden");
    dashboardPage.classList.add("hidden");
}

function showDashboard(name, email) {
    currentUser = {
        name: name || "User",
        email: email || ""
    };

    loginPage.classList.add("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");

    loadAccountDetails();
    loadNotificationSettings();

    renderMyNotes();
    renderFavorites();

    showSection("dashboard");
}

// =====================================================
// LOGIN AND SIGNUP LINKS
// =====================================================

if (showSignupBtn) {
    showSignupBtn.addEventListener("click", function(event) {
        event.preventDefault();
        showSignup();
    });
}

if (showLoginBtn) {
    showLoginBtn.addEventListener("click", function(event) {
        event.preventDefault();
        showLogin();
    });
}

// =====================================================
// REGISTER ACCOUNT
// =====================================================

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;
        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (!name || !email || !password || !confirmPassword) {
            alert("Please fill in all fields.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        const submitButton = signupForm.querySelector(
            'button[type="submit"]'
        );

        if (!submitButton) {
            alert("Create Account button not found.");
            return;
        }

        const originalText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";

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

            const data = await response.json();

            if (!response.ok || !data.success) {
                alert(data.message || "Account creation failed.");
                return;
            }

            alert("Account created successfully!");

            signupForm.reset();
            showDashboard(name, email);

        } catch (error) {
            console.error("Registration Error:", error);
            alert("Cannot connect to backend. Please try again.");

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
} else {
    console.error("Signup form not found!");
}

// =====================================================
// LOGIN
// =====================================================

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            alert("Please enter email and password.");
            return;
        }

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        const originalText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = "Logging in...";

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

            const data = await response.json();

            if (!response.ok || !data.success) {
                alert(data.message || "Invalid email or password.");
                return;
            }

            const name =
                (data.user && data.user.name) ||
                data.name ||
                "User";

            showDashboard(name, email);

        } catch (error) {
            console.error("Login Error:", error);
            alert("Cannot connect to Flask backend.");

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
}

// =====================================================
// SIDEBAR
// =====================================================

if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", function() {
        sidebar.classList.toggle("open");

        dashboardPage.classList.toggle(
            "sidebar-open",
            sidebar.classList.contains("open")
        );
    });
}

// =====================================================
// DASHBOARD NAVIGATION
// =====================================================

const sectionInfo = {
    dashboard: {
        title: "Dashboard",
        subtitle: "Welcome back to NoteNova AI 👋"
    },
    notes: {
        title: "My Notes",
        subtitle: "View and manage your notes."
    },
    favorites: {
        title: "Favorites",
        subtitle: "Your favorite notes and summaries."
    },
    settings: {
        title: "Settings",
        subtitle: "Manage your NoteNova AI preferences."
    }
};

function showSection(sectionName) {
    if (!sections[sectionName]) return;

    Object.values(sections).forEach(function(section) {
        if (section) section.style.display = "none";
    });

    sections[sectionName].style.display = "block";

    navLinks.forEach(function(link) {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionName
        );
    });

    if (pageTitle && pageSubtitle) {
        pageTitle.textContent = sectionInfo[sectionName].title;
        pageSubtitle.textContent = sectionInfo[sectionName].subtitle;
    }

    if (sectionName === "notes") renderMyNotes();
    if (sectionName === "favorites") renderFavorites();

    if (sectionName === "settings") {
        loadAccountDetails();
        loadNotificationSettings();
    }

    if (window.innerWidth <= 768 && sidebar) {
        sidebar.classList.remove("open");
        dashboardPage.classList.remove("sidebar-open");
    }
}

navLinks.forEach(function(link) {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        showSection(link.dataset.section);
    });
});

// =====================================================
// ACCOUNT DETAILS
// =====================================================

function loadAccountDetails() {
    if (!currentUser) return;

    const savedName = getAccountName(currentUser.name);
    currentUser.name = savedName;

    if (accountName) accountName.value = savedName;
    if (accountEmail) accountEmail.value = currentUser.email;
    if (userName) userName.textContent = savedName;

    if (avatar) {
        avatar.textContent = savedName.charAt(0).toUpperCase();
    }
}

if (accountForm) {
    accountForm.addEventListener("submit", function(event) {
        event.preventDefault();

        if (!currentUser) {
            alert("Please log in first.");
            return;
        }

        const newName = accountName.value.trim();

        if (!newName) {
            alert("Please enter your name.");
            return;
        }

        if (!saveAccountName(newName)) {
            accountMessage.textContent = "Unable to save account details.";
            return;
        }

        currentUser.name = newName;
        loadAccountDetails();

        if (accountMessage) {
            accountMessage.textContent =
                "Account name updated successfully!";
        }
    });
}

// =====================================================
// NOTIFICATION SETTINGS
// =====================================================

function loadNotificationSettings() {
    const settings = getNotificationSettings();

    if (notificationSummary) {
        notificationSummary.checked = settings.summary;
    }

    if (notificationFavorites) {
        notificationFavorites.checked = settings.favorites;
    }

    if (notificationUpdates) {
        notificationUpdates.checked = settings.updates;
    }
}

if (saveNotificationBtn) {
    saveNotificationBtn.addEventListener("click", function() {
        if (!currentUser) {
            alert("Please log in first.");
            return;
        }

        const settings = {
            summary: notificationSummary.checked,
            favorites: notificationFavorites.checked,
            updates: notificationUpdates.checked
        };

        if (saveNotificationSettings(settings)) {
            notificationMessage.textContent =
                "Notification preferences saved successfully!";
        } else {
            notificationMessage.textContent =
                "Unable to save preferences.";
        }
    });
}

// =====================================================
// SAVE GENERATED NOTE
// =====================================================

function saveGeneratedNote(summary, title) {
    if (!currentUser) {
        alert("Please log in first.");
        return null;
    }

    const notes = getSavedNotes();

    const note = {
        id: Date.now().toString() +
            Math.random().toString(36).slice(2),
        title: title,
        summary: String(summary),
        favorite: false,
        date: new Date().toLocaleString()
    };

    notes.unshift(note);
    saveNotes(notes);

    currentSummaryId = note.id;
    renderMyNotes();

    return note;
}

// =====================================================
// SUMMARY BULLET POINTS
// =====================================================

function getSummaryItems(summary) {
    let lines = String(summary)
        .replace(/\r/g, "")
        .split("\n")
        .map(function(line) {
            return line.trim();
        })
        .filter(Boolean);

    lines = lines.map(function(line) {
        return line
            .replace(/^[-*•●▪◦]\s*/, "")
            .replace(/^\d+[.)]\s*/, "")
            .trim();
    }).filter(Boolean);

    if (lines.length === 1) {
        const sentences = lines[0].match(/[^.!?]+[.!?]+|[^.!?]+$/g);

        if (sentences && sentences.length > 1) {
            lines = sentences.map(function(sentence) {
                return sentence.trim();
            }).filter(Boolean);
        }
    }

    return lines;
}

function createSummaryList(summary) {
    const list = document.createElement("ul");

    list.style.listStyleType = "disc";
    list.style.paddingLeft = "28px";
    list.style.marginTop = "15px";

    getSummaryItems(summary).forEach(function(item) {
        const li = document.createElement("li");

        li.textContent = item;
        li.style.fontSize = "18px";
        li.style.lineHeight = "1.8";
        li.style.marginBottom = "12px";
        li.style.paddingLeft = "5px";

        list.appendChild(li);
    });

    return list;
}

// =====================================================
// DISPLAY SUMMARY
// =====================================================

function displaySummary(summary, title) {
    if (!summaryBox || !summary) {
        alert("No summary was returned.");
        return;
    }

    const note = saveGeneratedNote(summary, title);

    summaryBox.replaceChildren();

    const card = document.createElement("div");
    card.className = "generated-summary";

    const heading = document.createElement("h3");
    heading.textContent = title;

    card.appendChild(heading);
    card.appendChild(createSummaryList(summary));

    if (note) {
        const favoriteBtn = document.createElement("button");

        favoriteBtn.type = "button";
        favoriteBtn.className = "favorite-btn";
        favoriteBtn.textContent = "☆ Add to Favorites";

        favoriteBtn.addEventListener("click", function() {
            toggleFavorite(note.id);
        });

        card.appendChild(favoriteBtn);
    }

    summaryBox.appendChild(card);
}

// =====================================================
// TOGGLE FAVORITE
// =====================================================

function toggleFavorite(noteId) {
    const notes = getSavedNotes();

    const note = notes.find(function(item) {
        return item.id === noteId;
    });

    if (!note) return;

    note.favorite = !note.favorite;

    saveNotes(notes);
    renderMyNotes();
    renderFavorites();

    if (currentSummaryId === noteId && summaryBox) {
        const button = summaryBox.querySelector(".favorite-btn");

        if (button) {
            button.textContent = note.favorite
                ? "★ Remove from Favorites"
                : "☆ Add to Favorites";
        }
    }

    alert(
        note.favorite
            ? "Added to Favorites! ⭐"
            : "Removed from Favorites."
    );
}

// =====================================================
// CREATE NOTE CARD
// =====================================================

function createNoteCard(note, showFavoriteButton) {
    const card = document.createElement("div");
    card.className = "note-card";

    const icon = document.createElement("div");
    icon.className = "note-icon";
    icon.textContent = "📘";

    const content = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = note.title;

    const date = document.createElement("small");
    date.textContent = note.date || "";

    const preview = document.createElement("p");
    const text = String(note.summary);

    preview.textContent = text.substring(0, 140) +
        (text.length > 140 ? "..." : "");

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.textContent = "View Note";

    viewBtn.addEventListener("click", function() {
        showSection("dashboard");
        currentSummaryId = note.id;
        displayExistingNote(note);
    });

    content.appendChild(heading);
    content.appendChild(date);
    content.appendChild(preview);
    content.appendChild(viewBtn);

    if (showFavoriteButton) {
        const favoriteBtn = document.createElement("button");

        favoriteBtn.type = "button";
        favoriteBtn.textContent = note.favorite
            ? "★ Remove Favorite"
            : "☆ Add Favorite";

        favoriteBtn.addEventListener("click", function() {
            toggleFavorite(note.id);
        });

        content.appendChild(favoriteBtn);
    }

    card.appendChild(icon);
    card.appendChild(content);

    return card;
}

// =====================================================
// DISPLAY EXISTING NOTE
// =====================================================

function displayExistingNote(note) {
    if (!summaryBox) return;

    summaryBox.replaceChildren();

    const card = document.createElement("div");
    card.className = "generated-summary";

    const heading = document.createElement("h3");
    heading.textContent = note.title;

    card.appendChild(heading);
    card.appendChild(createSummaryList(note.summary));

    const favoriteBtn = document.createElement("button");
    favoriteBtn.type = "button";
    favoriteBtn.className = "favorite-btn";

    favoriteBtn.textContent = note.favorite
        ? "★ Remove from Favorites"
        : "☆ Add to Favorites";

    favoriteBtn.addEventListener("click", function() {
        toggleFavorite(note.id);
    });

    card.appendChild(favoriteBtn);
    summaryBox.appendChild(card);
}

// =====================================================
// RENDER MY NOTES
// =====================================================

function renderMyNotes() {
    if (!recentNotes) return;

    recentNotes.replaceChildren();

    const notes = getSavedNotes();

    if (notes.length === 0) {
        const message = document.createElement("p");
        message.textContent =
            "No notes yet. Generate your first summary!";

        recentNotes.appendChild(message);
        return;
    }

    notes.forEach(function(note) {
        recentNotes.appendChild(createNoteCard(note, true));
    });
}

// =====================================================
// RENDER FAVORITES
// =====================================================

function renderFavorites() {
    if (!favoritesGrid) return;

    favoritesGrid.replaceChildren();

    const notes = getSavedNotes().filter(function(note) {
        return note.favorite === true;
    });

    if (notes.length === 0) {
        const message = document.createElement("div");
        message.className = "note-card";

        const icon = document.createElement("div");
        icon.className = "note-icon";
        icon.textContent = "⭐";

        const content = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = "No Favorites Yet";

        const paragraph = document.createElement("p");
        paragraph.textContent =
            "Click Add to Favorites on a summary to save it here.";

        content.appendChild(heading);
        content.appendChild(paragraph);

        message.appendChild(icon);
        message.appendChild(content);

        favoritesGrid.appendChild(message);
        return;
    }

    notes.forEach(function(note) {
        favoritesGrid.appendChild(createNoteCard(note, true));
    });
}

// =====================================================
// SUMMARIZE PASTED NOTES
// =====================================================

if (summarizeBtn) {
    summarizeBtn.addEventListener("click", async function(event) {
        event.preventDefault();

        const notes = notesInput.value.trim();

        if (!notes) {
            alert("Please enter your notes first.");
            return;
        }

        summarizeBtn.disabled = true;
        summarizeBtn.textContent = "Generating Summary...";

        summaryBox.textContent =
            "Please wait while your notes are summarized...";

        try {
            const response = await fetch(`${API_URL}/summarize`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    notes: notes
                })
            });

            const data = await response.json();

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || "Summary generation failed."
                );
            }

            const summary =
                data.summary ||
                data.short_summary ||
                data.detailed_summary ||
                data.result;

            if (!summary) {
                throw new Error("The server did not return a summary.");
            }

            displaySummary(summary, "✨ Your Summary");

        } catch (error) {
            console.error("Summary Error:", error);
            summaryBox.textContent = error.message;

        } finally {
            summarizeBtn.disabled = false;
            summarizeBtn.textContent = "✨ Generate Summary";
        }
    });
}

// =====================================================
// FILE SELECTION
// =====================================================

if (fileInput) {
    fileInput.addEventListener("change", function() {
        if (fileInput.files.length > 0) {
            fileName.textContent = fileInput.files[0].name;
        } else {
            fileName.textContent = "No file selected";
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

    uploadSummaryBtn.disabled = true;
    uploadSummaryBtn.textContent = "Generating Summary...";

    summaryBox.textContent = "Reading your document...";

    try {
        const response = await fetch(`${API_URL}/summarize-file`, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {
            throw new Error(
                data.message || "Unable to summarize this document."
            );
        }

        const summary =
            data.summary ||
            data.short_summary ||
            data.detailed_summary ||
            data.result;

        if (!summary) {
            throw new Error("The server did not return a summary.");
        }

        displaySummary(summary, "📄 " + file.name);

    } catch (error) {
        console.error("Document Upload Error:", error);
        summaryBox.textContent = error.message;

    } finally {
        uploadSummaryBtn.disabled = false;
        uploadSummaryBtn.textContent = "✨ Generate Summary";
    }
}

// Make function available to HTML onclick.
window.summarizeUploadedFile = summarizeUploadedFile;

// =====================================================
// LOGOUT
// =====================================================

if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        if (!confirm("Are you sure you want to logout?")) return;

        if (loginForm) loginForm.reset();
        if (signupForm) signupForm.reset();

        if (notesInput) notesInput.value = "";
        if (fileInput) fileInput.value = "";
        if (fileName) fileName.textContent = "No file selected";

        currentUser = null;
        currentSummaryId = null;

        if (summaryBox) summaryBox.replaceChildren();

        if (accountMessage) accountMessage.textContent = "";
        if (notificationMessage) {
            notificationMessage.textContent = "";
        }

        showLogin();
    });
}

// =====================================================
// INITIAL PAGE
// =====================================================

showLogin();


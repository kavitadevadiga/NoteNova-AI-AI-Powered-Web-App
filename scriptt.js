// =====================================================
// NOTENOVA AI - COMPLETE UPDATED JAVASCRIPT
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

// Account elements
const accountForm = document.getElementById("accountForm");
const accountName = document.getElementById("accountName");
const accountEmail = document.getElementById("accountEmail");
const accountMessage = document.getElementById("accountMessage");

// Notification elements
const notificationSummary =
    document.getElementById("notificationSummary");

const notificationFavorites =
    document.getElementById("notificationFavorites");

const notificationUpdates =
    document.getElementById("notificationUpdates");

const saveNotificationBtn =
    document.getElementById("saveNotificationBtn");

const notificationMessage =
    document.getElementById("notificationMessage");


// =====================================================
// CURRENT USER
// =====================================================

let currentUser = null;
let currentSummaryId = null;


// =====================================================
// LOCAL STORAGE KEYS
// =====================================================

function getStorageKey(type) {
    if (!currentUser) return null;

    return "notenova_" + type + "_" +
        currentUser.email.toLowerCase();
}


// =====================================================
// NOTES STORAGE
// =====================================================

function getSavedNotes() {
    const key = getStorageKey("notes");

    if (!key) return [];

    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        console.error("Notes Storage Error:", error);
        return [];
    }
}

function saveNotes(notes) {
    const key = getStorageKey("notes");

    if (!key) return;

    try {
        localStorage.setItem(key, JSON.stringify(notes));
    } catch (error) {
        console.error("Could not save notes:", error);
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
        console.error("Account Storage Error:", error);
        return false;
    }
}


// =====================================================
// NOTIFICATION STORAGE
// =====================================================

function getNotificationSettings() {
    const key = getStorageKey("notifications");

    const defaults = {
        summary: true,
        favorites: true,
        updates: false
    };

    if (!key) return defaults;

    try {
        const saved = JSON.parse(localStorage.getItem(key));

        return saved
            ? { ...defaults, ...saved }
            : defaults;

    } catch (error) {
        console.error("Notification Storage Error:", error);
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
        console.error("Notification Save Error:", error);
        return false;
    }
}


// =====================================================
// SHOW LOGIN
// =====================================================

function showLogin() {
    loginPage.classList.remove("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.add("hidden");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    dashboardPage.classList.remove("sidebar-open");
}


// =====================================================
// SHOW SIGNUP
// =====================================================

function showSignup() {
    loginPage.classList.add("hidden");
    signupPage.classList.remove("hidden");
    dashboardPage.classList.add("hidden");
}


// =====================================================
// LOAD ACCOUNT DETAILS
// =====================================================

function loadAccountDetails() {
    if (!currentUser) return;

    const savedName = getAccountName(currentUser.name);

    currentUser.name = savedName;

    if (accountName) {
        accountName.value = savedName;
    }

    if (accountEmail) {
        accountEmail.value = currentUser.email;
    }

    if (userName) {
        userName.textContent = savedName;
    }

    if (avatar) {
        avatar.textContent = savedName.charAt(0).toUpperCase();
    }
}


// =====================================================
// LOAD NOTIFICATION SETTINGS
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


// =====================================================
// SHOW DASHBOARD
// =====================================================

function showDashboard(name, email) {
    loginPage.classList.add("hidden");
    signupPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");

    currentUser = {
        name: name || "User",
        email: email || ""
    };

    loadAccountDetails();
    loadNotificationSettings();

    renderMyNotes();
    renderFavorites();

    showSection("dashboard");
}


// =====================================================
// LOGIN / SIGNUP LINKS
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

        const submitButton =
            signupForm.querySelector('button[type="submit"]');

        submitButton.disabled = true;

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

            showDashboard(name, email);

        } catch (error) {
            console.error("Register Error:", error);
            alert("Cannot connect to Flask backend.");
        } finally {
            submitButton.disabled = false;
        }
    });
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

        const submitButton =
            loginForm.querySelector('button[type="submit"]');

        submitButton.disabled = true;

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
        }
    });
}


// =====================================================
// SIDEBAR MENU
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
// UPDATE ACCOUNT DETAILS
// =====================================================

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
            if (accountMessage) {
                accountMessage.textContent =
                    "Unable to save account details.";
            }
            return;
        }

        currentUser.name = newName;

        if (userName) {
            userName.textContent = newName;
        }

        if (avatar) {
            avatar.textContent = newName.charAt(0).toUpperCase();
        }

        if (accountMessage) {
            accountMessage.textContent =
                "Account name updated successfully! ✓";
        }

        alert("Account details saved successfully!");
    });
}


// =====================================================
// SAVE NOTIFICATION PREFERENCES
// =====================================================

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

        const saved = saveNotificationSettings(settings);

        if (saved) {
            if (notificationMessage) {
                notificationMessage.textContent =
                    "Notification preferences saved successfully! ✓";
            }

            alert("Notification preferences saved!");
        } else {
            if (notificationMessage) {
                notificationMessage.textContent =
                    "Unable to save preferences.";
            }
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
// CONVERT SUMMARY INTO BULLET POINTS
// =====================================================

function getSummaryItems(summary) {
    let lines = String(summary)
        .replace(/\r/g, "")
        .split("\n")
        .map(function(line) {
            return line.trim();
        })
        .filter(Boolean);

    // Remove existing bullet symbols and numbering.
    lines = lines.map(function(line) {
        return line.replace(/^[-*•●▪◦]\s*/, "")
            .replace(/^\d+[.)]\s*/, "")
            .trim();
    }).filter(Boolean);

    // If the summary is one paragraph, split it into sentences.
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


// =====================================================
// DISPLAY SUMMARY AS LARGE BULLET POINTS
// =====================================================

function createSummaryList(summary) {
    const list = document.createElement("ul");

    list.style.listStyleType = "disc";
    list.style.paddingLeft = "28px";
    list.style.marginTop = "15px";

    const items = getSummaryItems(summary);

    items.forEach(function(item) {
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
// DISPLAY GENERATED SUMMARY
// =====================================================

function displaySummary(summary, title) {
    if (!summaryBox || summary == null || summary === "") {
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
        favoriteBtn.dataset.noteId = note.id;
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
            button.textContent = n
            

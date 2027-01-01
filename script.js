
const API_URL = "https://aarogyasaathi-jwdk.onrender.com";
const NOTIFICATION_KEY = "aarogyaDemoNotifications";

// ======================================
// COMMON FUNCTIONS
// ======================================

function hideAllForms() {
    document.querySelectorAll(".form-section").forEach(function(section) {
        section.style.display = "none";
    });
}

function showSection(id) {
    hideAllForms();

    const section = document.getElementById(id);

    if (section) {
        section.style.display = "block";
        section.scrollIntoView({ behavior: "smooth" });
    }
}

function setDefaultDates() {
    const today = new Date();
    const dateString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    ["medicineDate", "checkupDate"].forEach(function(id) {
        const input = document.getElementById(id);

        if (input) {
            input.min = dateString;

            if (!input.value) {
                input.value = dateString;
            }
        }
    });
}

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(API_URL + endpoint, options);

    let result;

    try {
        result = await response.json();
    } catch (error) {
        throw new Error("Invalid response from backend.");
    }

    if (!response.ok) {
        throw new Error(result.message || "Request failed.");
    }

    return result;
}

function getSavedData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

// ======================================
// MEDICINE REMINDER
// ======================================

async function openMedicineForm() {
    showSection("medicineForm");
    setDefaultDates();
    await displayReminders();
}

document.getElementById("medicineFormData")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const medicine = {
        name: document.getElementById("medicineName").value.trim(),
        date: document.getElementById("medicineDate").value,
        time: document.getElementById("medicineTime").value
    };

    if (!medicine.name || !medicine.date || !medicine.time) {
        alert("Please fill all medicine details.");
        return;
    }

    try {
        await apiRequest("/api/medicines", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(medicine)
        });

        this.reset();
        setDefaultDates();

        await displayReminders();
        await loadDashboard();

        alert("Medicine reminder saved successfully!");

    } catch (error) {
        alert("Error: " + error.message);
    }
});

async function displayReminders() {
    const list = document.getElementById("reminderList");

    list.textContent = "Loading reminders...";

    try {
        const reminders = await apiRequest("/api/medicines");

        list.innerHTML = "";

        if (reminders.length === 0) {
            list.textContent = "No medicine reminders saved.";
            return;
        }

        reminders.forEach(function(item) {
            const div = document.createElement("div");
            div.className = "reminder-item";

            const details = document.createElement("p");

            details.textContent =
                "💊 " + item.name +
                " | Date: " + item.date +
                " | Time: " + item.time;

            const button = document.createElement("button");
            button.className = "delete-btn";
            button.textContent = "Delete";

            button.addEventListener("click", function() {
                deleteReminder(item.id);
            });

            div.append(details, button);
            list.appendChild(div);
        });

    } catch (error) {
        list.textContent = "Unable to connect to backend.";
        console.error(error);
    }
}

async function deleteReminder(id) {
    if (!confirm("Delete this medicine reminder?")) return;

    try {
        await apiRequest("/api/medicines/" + id, {
            method: "DELETE"
        });

        await displayReminders();
        await loadDashboard();

        alert("Medicine reminder deleted successfully!");

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// ======================================
// HEALTH CHECK-UP
// ======================================

async function openCheckupForm() {
    showSection("checkupForm");
    setDefaultDates();
    await displayCheckups();
}

document.getElementById("checkupFormData")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const appointment = {
        name: document.getElementById("checkupName").value.trim(),
        doctor: document.getElementById("doctorName").value.trim(),
        date: document.getElementById("checkupDate").value,
        time: document.getElementById("checkupTime").value
    };

    if (
        !appointment.name ||
        !appointment.doctor ||
        !appointment.date ||
        !appointment.time
    ) {
        alert("Please fill all appointment details.");
        return;
    }

    try {
        await apiRequest("/api/checkups", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(appointment)
        });

        this.reset();
        setDefaultDates();

        await displayCheckups();
        await loadDashboard();

        alert("Appointment saved successfully!");

    } catch (error) {
        alert("Error: " + error.message);
    }
});

async function displayCheckups() {
    const list = document.getElementById("checkupList");

    list.textContent = "Loading appointments...";

    try {
        const appointments = await apiRequest("/api/checkups");

        list.innerHTML = "";

        if (appointments.length === 0) {
            list.textContent = "No appointments saved.";
            return;
        }

        appointments.forEach(function(item) {
            const div = document.createElement("div");
            div.className = "checkup-item";

            const details = document.createElement("p");

            details.textContent =
                "🏥 " + item.name +
                " | Doctor: " + item.doctor +
                " | Date: " + item.date +
                " | Time: " + item.time;

            const button = document.createElement("button");
            button.className = "delete-btn";
            button.textContent = "Delete";

            button.addEventListener("click", function() {
                deleteCheckup(item.id);
            });

            div.append(details, button);
            list.appendChild(div);
        });

    } catch (error) {
        list.textContent = "Unable to connect to backend.";
        console.error(error);
    }
}

async function deleteCheckup(id) {
    if (!confirm("Delete this appointment?")) return;

    try {
        await apiRequest("/api/checkups/" + id, {
            method: "DELETE"
        });

        await displayCheckups();
        await loadDashboard();

        alert("Appointment deleted successfully!");

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// ======================================
// MY FAMILY
// ======================================

async function openFamilyForm() {
    showSection("familyForm");
    await displayFamily();
}

document.getElementById("familyFormData")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const member = {
        name: document.getElementById("memberName").value.trim(),
        relationship: document.getElementById("relationship").value.trim(),
        phone: document.getElementById("memberPhone").value.trim()
    };

    if (!member.name || !member.relationship || !member.phone) {
        alert("Please fill all family details.");
        return;
    }

    try {
        await apiRequest("/api/family", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(member)
        });

        this.reset();

        await displayFamily();
        await loadDashboard();

        alert("Family member saved successfully!");

    } catch (error) {
        alert("Error: " + error.message);
    }
});

async function displayFamily() {
    const list = document.getElementById("familyList");

    list.textContent = "Loading family members...";

    try {
        const members = await apiRequest("/api/family");

        list.innerHTML = "";

        if (members.length === 0) {
            list.textContent = "No family members added yet.";
            return;
        }

        members.forEach(function(member) {
            const div = document.createElement("div");
            div.className = "family-item";

            const details = document.createElement("p");

            details.textContent =
                "👤 " + member.name +
                " | " + member.relationship +
                " | " + member.phone;

            const button = document.createElement("button");
            button.className = "delete-btn";
            button.textContent = "Delete";

            button.addEventListener("click", function() {
                deleteFamilyMember(member.id);
            });

            div.append(details, button);
            list.appendChild(div);
        });

    } catch (error) {
        list.textContent = "Unable to connect to backend.";
        console.error(error);
    }
}

async function deleteFamilyMember(id) {
    if (!confirm("Delete this family member?")) return;

    try {
        await apiRequest("/api/family/" + id, {
            method: "DELETE"
        });

        await displayFamily();
        await loadDashboard();

        alert("Family member deleted successfully!");

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// ======================================
// EMERGENCY HELP DEMO
// ======================================

async function openEmergencyForm() {
    showSection("emergencyForm");

    document.getElementById("emergencyStatus").textContent = "";

    await displayEmergencyContacts();
}

async function displayEmergencyContacts() {
    const list = document.getElementById("emergencyFamilyList");

    list.textContent = "Loading contacts...";

    try {
        const members = await apiRequest("/api/family");

        list.innerHTML = "";

        if (members.length === 0) {
            list.textContent = "No family contacts added yet.";
            return;
        }

        members.forEach(function(member) {
            const div = document.createElement("div");
            div.className = "emergency-contact";

            const details = document.createElement("p");

            details.textContent =
                "👤 " + member.name +
                " | " + member.relationship +
                " | " + member.phone;

            div.appendChild(details);
            list.appendChild(div);
        });

    } catch (error) {
        list.textContent = "Unable to load family contacts.";
        console.error(error);
    }
}

async function sendEmergencyAlert() {
    const status = document.getElementById("emergencyStatus");

    try {
        const members = await apiRequest("/api/family");

        if (members.length === 0) {
            alert("Please add a family contact first.");
            return;
        }

        const confirmation = confirm(
            "Do you want to prepare an emergency alert demo?"
        );

        if (!confirmation) return;

        const notification = {
            recipients: members.map(function(member) {
                return member.name;
            }),
            dateTime: new Date().toLocaleString("en-IN")
        };

        const notifications = getSavedData(NOTIFICATION_KEY);

        notifications.unshift(notification);

        saveNotifications(notifications);

        status.className = "emergency-status";

        status.textContent =
            "Demo alert prepared successfully. " +
            "No real SMS, call or notification has been sent.";

        displayDashboardNotifications();

    } catch (error) {
        status.textContent = "Unable to connect to backend.";
        console.error(error);
    }
}

function cancelEmergency() {
    const status = document.getElementById("emergencyStatus");

    status.className = "";
    status.textContent = "Emergency demo cancelled.";
}

// ======================================
// FAMILY NOTIFICATIONS - LOCAL DEMO
// ======================================

function saveNotifications(notifications) {
    localStorage.setItem(
        NOTIFICATION_KEY,
        JSON.stringify(notifications)
    );
}

function displayDashboardNotifications() {
    const container = document.getElementById("familyNotifications");

    if (!container) return;

    const notifications = getSavedData(NOTIFICATION_KEY);

    container.innerHTML = "";

    const panel = document.createElement("div");
    panel.className = "notification-panel";

    const heading = document.createElement("h3");
    heading.textContent = "🔔 Family Notifications";

    panel.appendChild(heading);

    if (notifications.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No demo notifications available.";
        panel.appendChild(message);

    } else {

        notifications.slice(0, 10).forEach(function(item) {

            const notification = document.createElement("div");
            notification.className = "notification-item";

            const title = document.createElement("strong");
            title.textContent = "🚨 Emergency Alert Demo";

            const recipients = document.createElement("p");
            recipients.textContent =
                "Recipients: " + item.recipients.join(", ");

            const dateTime = document.createElement("p");
            dateTime.textContent =
                "Date and Time: " + item.dateTime;

            const note = document.createElement("p");
            note.textContent =
                "Demo only. No real message was sent.";

            notification.append(
                title,
                recipients,
                dateTime,
                note
            );

            panel.appendChild(notification);
        });
    }

    const clearButton = document.createElement("button");
    clearButton.textContent = "Clear Demo Notifications";

    clearButton.addEventListener("click", function() {

        if (!confirm("Clear all demo notifications?")) return;

        localStorage.removeItem(NOTIFICATION_KEY);

        displayDashboardNotifications();
    });

    panel.appendChild(clearButton);
    container.appendChild(panel);
}

// ======================================
// FAMILY DASHBOARD
// ======================================

async function loadDashboard() {
    const status = document.getElementById("dashboardStatus");

    status.textContent = "Updating dashboard...";

    try {
        const results = await Promise.all([
            apiRequest("/api/family"),
            apiRequest("/api/medicines"),
            apiRequest("/api/checkups")
        ]);

        document.getElementById("familyCount").textContent =
            results[0].length;

        document.getElementById("medicineCount").textContent =
            results[1].length;

        document.getElementById("checkupCount").textContent =
            results[2].length;

        status.textContent = "Dashboard updated successfully!";

        displayDashboardNotifications();

    } catch (error) {
        status.textContent =
            "Unable to update dashboard. Check backend connection.";

        console.error(error);
    }
}

// ======================================
// VOICE ASSISTANCE - ENGLISH + TELUGU
// ======================================

function speakText(englishText, teluguText) {

    const status = document.getElementById("voiceStatus");
    const language = document.getElementById("voiceLanguage").value;

    if (!("speechSynthesis" in window)) {
        status.textContent =
            "Your browser does not support voice assistance.";
        return;
    }

    window.speechSynthesis.cancel();

    const message =
        language === "te-IN" ? teluguText : englishText;

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = language;
    speech.rate = 0.85;
    speech.pitch = 1;
    speech.volume = 1;

    speech.onstart = function() {
        status.textContent = "🔊 Speaking...";
    };

    speech.onend = function() {
        status.textContent = "Voice message completed.";
    };

    speech.onerror = function(event) {
        status.textContent = "Voice error: " + event.error;
        console.error("Speech error:", event.error);
    };

    function playSpeech() {

        const voices = window.speechSynthesis.getVoices();

        const languageCode =
            language === "te-IN" ? "te" : "en";

        const matchingVoice = voices.find(function(voice) {
            return voice.lang.toLowerCase().startsWith(languageCode);
        });

        if (matchingVoice) {
            speech.voice = matchingVoice;
        }

        window.speechSynthesis.resume();
        window.speechSynthesis.speak(speech);
    }

    const availableVoices = window.speechSynthesis.getVoices();

    if (availableVoices.length > 0) {
        playSpeech();
    } else {

        status.textContent = "Loading available voices...";

        let completed = false;

        function voicesLoaded() {

            if (completed) return;

            const voices = window.speechSynthesis.getVoices();

            if (voices.length > 0) {
                completed = true;

                window.speechSynthesis.removeEventListener(
                    "voiceschanged",
                    voicesLoaded
                );

                playSpeech();
            }
        }

        window.speechSynthesis.addEventListener(
            "voiceschanged",
            voicesLoaded
        );

        setTimeout(voicesLoaded, 1000);
        setTimeout(voicesLoaded, 2500);
    }
}

function speakWelcome() {
    speakText(
        "Welcome to AarogyaSaathi. Your health, our care. We are here to help you.",
        "ఆరోగ్యసాథికి స్వాగతం. మీ ఆరోగ్యం మా బాధ్యత. మీకు సహాయం చేయడానికి మేము ఇక్కడ ఉన్నాము."
    );
}

function speakMedicineHelp() {
    speakText(
        "Welcome to Medicine Reminder. Here you can add your medicine name, date and time. Please follow the schedule given by your doctor.",
        "మెడిసిన్ రిమైండర్‌కు స్వాగతం. ఇక్కడ మీరు మందు పేరు, తేదీ మరియు సమయాన్ని నమోదు చేయవచ్చు. మీ డాక్టర్ సూచించిన షెడ్యూల్‌ను అనుసరించండి."
    );
}

function speakCheckupHelp() {
    speakText(
        "Welcome to Health Check-up. Here you can save your appointment name, doctor name, date and time.",
        "హెల్త్ చెకప్‌కు స్వాగతం. ఇక్కడ మీరు అపాయింట్‌మెంట్ పేరు, డాక్టర్ పేరు, తేదీ మరియు సమయాన్ని నమోదు చేయవచ్చు."
    );
}

function speakFamilyHelp() {
    speakText(
        "Welcome to My Family. Here you can add your trusted family members and their contact details.",
        "మై ఫ్యామిలీకి స్వాగతం. ఇక్కడ మీరు మీ కుటుంబ సభ్యుల పేర్లు మరియు సంప్రదింపు వివరాలను నమోదు చేయవచ్చు."
    );
}

function speakEmergencyHelp() {
    speakText(
        "Welcome to Emergency Help. You can view your saved family contacts and prepare an emergency alert demo. This prototype does not send real messages or calls.",
        "ఎమర్జెన్సీ హెల్ప్‌కు స్వాగతం. మీరు సేవ్ చేసిన కుటుంబ సభ్యుల వివరాలను చూడవచ్చు మరియు అత్యవసర అలర్ట్ డెమోను సిద్ధం చేయవచ్చు. ఈ ప్రోటోటైప్ నిజమైన సందేశాలను లేదా కాల్స్‌ను పంపదు."
    );
}

function stopVoice() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    const status = document.getElementById("voiceStatus");

    status.textContent = "Voice stopped.";
}

// ======================================
// INITIAL LOAD
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    setDefaultDates();

    displayDashboardNotifications();

    loadDashboard();

    const status = document.getElementById("voiceStatus");

    if ("speechSynthesis" in window) {
        status.textContent =
            "Voice assistance is ready. Choose a language and press a button.";
    } else {
        status.textContent =
            "Your browser does not support voice assistance.";
    }
});

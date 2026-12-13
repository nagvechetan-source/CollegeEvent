/* LOCAL STORAGE DATABASE */

let faculties = JSON.parse(localStorage.getItem("faculties")) || [
    { username: "faculty@123", password: "1234" }
];

let events = JSON.parse(localStorage.getItem("events")) || [];

let currentStudent = null;
let currentFaculty = null;

/* SAVE FUNCTIONS */

function saveFaculties() {
    localStorage.setItem("faculties", JSON.stringify(faculties));
}

function saveEvents() {
    localStorage.setItem("events", JSON.stringify(events));
}

/* PAGE NAVIGATION */

function hideAll() {
    document.querySelectorAll(".card").forEach(c =>
        c.classList.add("hidden")
    );
}

function goBack() {
    hideAll();
    document.getElementById("loginSelection").classList.remove("hidden");
}

function logout() {
    currentStudent = null;
    currentFaculty = null;
    goBack();
}

function showAdminLogin() {
    hideAll();
    document.getElementById("adminLogin").classList.remove("hidden");
}

function showFacultyLogin() {
    hideAll();
    document.getElementById("facultyLogin").classList.remove("hidden");
}

function showStudentLogin() {
    hideAll();
    document.getElementById("studentLogin").classList.remove("hidden");
}

/* ADMIN LOGIN */

function adminLogin() {
    let user = document.getElementById("adminUser").value;
    let pass = document.getElementById("adminPass").value;

    if (user === "admin" && pass === "admin") {
        hideAll();
        document.getElementById("adminPanel").classList.remove("hidden");
        loadFacultyList();
    } else {
        alert("Incorrect Admin Login");
    }
}

function createFaculty() {
    let user = document.getElementById("newFacultyUser").value;
    let pass = document.getElementById("newFacultyPass").value;

    if (!user || !pass) return alert("Enter data");

    faculties.push({ username: user, password: pass });
    saveFaculties();

    loadFacultyList();
    alert("Faculty Created Successfully");
}

function loadFacultyList() {
    let ul = document.getElementById("facultyList");
    ul.innerHTML = "";

    faculties.forEach(f => {
        let li = document.createElement("li");
        li.textContent = f.username;
        ul.appendChild(li);
    });
}

/* FACULTY LOGIN */

function facultyLogin() {
    let user = document.getElementById("facultyUser").value;
    let pass = document.getElementById("facultyPass").value;

    let found = faculties.find(f =>
        f.username === user && f.password === pass
    );

    if (found) {
        currentFaculty = user;
        hideAll();
        document.getElementById("facultyPanel").classList.remove("hidden");
        loadFacultyEvents();
    } else {
        alert("Incorrect Faculty Login");
    }
}

/* STUDENT LOGIN */

function studentLogin() {
    let name = document.getElementById("studentName").value.trim();
    let roll = document.getElementById("studentRoll").value.trim();

    if (!name || !roll) {
        return alert("Enter full name & roll number");
    }

    currentStudent = { name, roll };

    hideAll();
    document.getElementById("studentPanel").classList.remove("hidden");

    document.getElementById("studentGreeting").textContent =
        "Welcome, " + name + " (Roll: " + roll + ")";

    loadStudentEvents();
}

/* FACULTY EVENT FUNCTIONS */

function saveEvent() {
    let title = document.getElementById("eventTitle").value;
    let date = document.getElementById("eventDate").value;
    let img = document.getElementById("eventImageUrl").value;
    let desc = document.getElementById("eventDesc").value;
    let editIndex = document.getElementById("editEventIndex").value;

    if (!title || !date || !desc) {
        return alert("Fill all fields");
    }

    if (editIndex == -1) {
        events.push({
            title,
            date,
            img,
            desc,
            createdBy: currentFaculty,
            participants: []
        });
    } else {
        events[editIndex] = {
            ...events[editIndex],
            title,
            date,
            img,
            desc
        };
    }

    saveEvents();
    loadFacultyEvents();
    clearEventForm();
    alert("Event Saved");
}

function clearEventForm() {
    document.getElementById("editEventIndex").value = -1;
    document.getElementById("eventTitle").value = "";
    document.getElementById("eventDate").value = "";
    document.getElementById("eventImageUrl").value = "";
    document.getElementById("eventDesc").value = "";
}

function loadFacultyEvents() {
    let div = document.getElementById("facultyEvents");
    div.innerHTML = "";

    events.forEach((e, index) => {
        let box = document.createElement("div");
        box.className = "event-card";

        box.innerHTML = `
            <h3>${e.title}</h3>
            <p><b>Date:</b> ${e.date}</p>
            <p>${e.desc}</p>
            ${e.img ? `<img src="${e.img}">` : ""}
            <button onclick="editEvent(${index})">Edit</button>
            <button onclick="deleteEvent(${index})">Delete</button>
            <button onclick="viewParticipants(${index})">View Participants</button>
        `;

        div.appendChild(box);
    });
}

function editEvent(i) {
    let e = events[i];

    document.getElementById("editEventIndex").value = i;
    document.getElementById("eventTitle").value = e.title;
    document.getElementById("eventDate").value = e.date;
    document.getElementById("eventImageUrl").value = e.img;
    document.getElementById("eventDesc").value = e.desc;
}

function deleteEvent(i) {
    if (!confirm("Delete this event?")) return;

    events.splice(i, 1);
    saveEvents();
    loadFacultyEvents();
}

/* PARTICIPANT MANAGEMENT */

function viewParticipants(i) {
    let e = events[i];

    document.getElementById("participantsInfo").innerHTML =
        `<h3>Participants for: ${e.title}</h3>`;

    let list = document.getElementById("participantsList");
    list.innerHTML = "";

    e.participants.forEach((p, idx) => {
        let row = document.createElement("div");
        row.className = "event-card";

        let certButton = p.status === "Accepted"
            ? `<button onclick="generateCertificateForParticipant(${i}, ${idx})">Generate Certificate</button>`
            : "";

        row.innerHTML = `
            <p><b>Name:</b> ${p.name}</p>
            <p><b>Roll:</b> ${p.roll}</p>
            <p><b>Div:</b> ${p.div}</p>
            <p><b>Branch:</b> ${p.branch}</p>
            <p><b>Mobile:</b> ${p.mobile}</p>
            <p><b>Status:</b> ${p.status}</p>

            <div class="button-group">
                <button onclick="accept(${i}, ${idx})">Accept</button>
                <button onclick="deny(${i}, ${idx})">Deny</button>
                ${certButton}
            </div>
        `;

        list.appendChild(row);
    });
}

function accept(eIndex, pIndex) {
    events[eIndex].participants[pIndex].status = "Accepted";
    saveEvents();
    viewParticipants(eIndex);
}

function deny(eIndex, pIndex) {
    events[eIndex].participants[pIndex].status = "Denied";
    saveEvents();
    viewParticipants(eIndex);
}

/* STUDENT EVENT VIEW */

function loadStudentEvents() {
    let div = document.getElementById("studentEvents");
    div.innerHTML = "";

    events.forEach((e, index) => {
        let box = document.createElement("div");
        box.className = "event-card";

        let already = e.participants.find(
            p => p.roll === currentStudent.roll
        );

        let certButton = "";

        if (already && already.status === "Accepted") {
            certButton = `
                <button onclick="generateCertificateForStudent(${index})">
                    Download Certificate
                </button>
            `;
        }

        box.innerHTML = `
            <h3>${e.title}</h3>
            <p><b>Date:</b> ${e.date}</p>
            <p>${e.desc}</p>
            ${e.img ? `<img src="${e.img}">` : ""}

            ${already
                ? `<p><b>You already applied (Status: ${already.status})</b></p>${certButton}`
                : `<button onclick="participate(${index})">Participate</button>`
            }
        `;

        div.appendChild(box);
    });
}

function participate(i) {
    document.getElementById("p_eventIndex").value = i;

    if (currentStudent) {
        document.getElementById("p_name").value = currentStudent.name;
        document.getElementById("p_roll").value = currentStudent.roll;
    } else {
        document.getElementById("p_name").value = "";
        document.getElementById("p_roll").value = "";
    }

    document.getElementById("p_div").value = "";
    document.getElementById("p_branch").value = "";
    document.getElementById("p_mobile").value = "";

    document.getElementById("participationForm").classList.remove("hidden");
}

function submitParticipation() {
    let i = parseInt(
        document.getElementById("p_eventIndex").value,
        10
    );

    let name = document.getElementById("p_name").value.trim();
    let roll = document.getElementById("p_roll").value.trim();
    let div = document.getElementById("p_div").value.trim();
    let branch = document.getElementById("p_branch").value.trim();
    let mobile = document.getElementById("p_mobile").value.trim();

    if (!name || !roll || !div || !branch || !mobile) {
        alert("Please fill all details!");
        return;
    }

    let already = events[i].participants.find(
        p => p.roll === roll
    );

    if (already) {
        alert("You have already applied for this event.");
        closeParticipationForm();
        return;
    }

    events[i].participants.push({
        name,
        roll,
        div,
        branch,
        mobile,
        status: "Pending"
    });

    saveEvents();
    closeParticipationForm();

    alert("Participation Submitted!");
    loadStudentEvents();
}

function closeParticipationForm() {
    document.getElementById("participationForm").classList.add("hidden");
}

/* CERTIFICATE GENERATOR */

function generateCertificate(
    name, roll, div, branch, eventTitle, eventDate, filename
) {
    const canvas = document.getElementById("certCanvas");
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 10;
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

    ctx.strokeStyle = "#3498db";
    ctx.lineWidth = 4;
    ctx.strokeRect(70, 70, canvas.width - 140, canvas.height - 140);

    ctx.fillStyle = "#2c3e50";
    ctx.font = "bold 48px serif";
    ctx.textAlign = "center";
    ctx.fillText(
        "Certificate of Participation",
        canvas.width / 2,
        170
    );

    ctx.fillStyle = "#333";
    ctx.font = "20px Arial";
    ctx.fillText(
        "This is to certify that",
        canvas.width / 2,
        230
    );

    ctx.fillStyle = "#000";
    ctx.font = "bold 36px Arial";
    ctx.fillText(name, canvas.width / 2, 290);

    ctx.font = "18px Arial";
    ctx.fillText(
        `Roll: ${roll}    Division: ${div}    Branch: ${branch}`,
        canvas.width / 2,
        330
    );

    ctx.font = "20px Arial";
    ctx.fillText(
        `has participated in "${eventTitle}"`,
        canvas.width / 2,
        400
    );

    ctx.font = "18px Arial";
    ctx.fillText(
        `Held on: ${eventDate}`,
        canvas.width / 2,
        440
    );

    ctx.fillStyle = "#2c3e50";
    ctx.font = "18px Arial";
    ctx.fillText(
        "Status: Accepted",
        canvas.width / 2,
        480
    );

    ctx.font = "18px Arial";
    ctx.textAlign = "right";
    ctx.fillText(
        "_____________________",
        canvas.width - 140,
        canvas.height - 160
    );

    ctx.fillText(
        "Event Coordinator",
        canvas.width - 140,
        canvas.height - 130
    );

    ctx.textAlign = "left";
    ctx.fillText(
        "College Name / Department",
        140,
        canvas.height - 120
    );

    ctx.fillText(
        "www.college.example",
        140,
        canvas.height - 90
    );

    canvas.toBlob(function (blob) {
        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);

        link.download = filename ||
            `certificate_${name.replace(/\s+/g, "_")}.png`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(link.href), 1000);

    }, "image/png", 1.0);
}

function generateCertificateForParticipant(eIndex, pIndex) {
    const e = events[eIndex];
    const p = e.participants[pIndex];

    if (!p || p.status !== "Accepted") {
        alert("Certificate can only be generated for Accepted participants.");
        return;
    }

    const filename =
        `certificate_${p.name.replace(/\s+/g, "_")}_${e.title.replace(/\s+/g, "_")}.png`;

    generateCertificate(
        p.name,
        p.roll,
        p.div || "",
        p.branch || "",
        e.title,
        e.date,
        filename
    );
}

function generateCertificateForStudent(eventIndex) {
    const e = events[eventIndex];

    if (!currentStudent) {
        alert("You must be logged in as a student to download certificate.");
        return;
    }

    const p = e.participants.find(
        x => x.roll === currentStudent.roll && x.status === "Accepted"
    );

    if (!p) {
        alert("No accepted participation found for you in this event.");
        return;
    }

    const filename =
        `certificate_${p.name.replace(/\s+/g, "_")}_${e.title.replace(/\s+/g, "_")}.png`;

    generateCertificate(
        p.name,
        p.roll,
        p.div || "",
        p.branch || "",
        e.title,
        e.date,
        filename
    );
}
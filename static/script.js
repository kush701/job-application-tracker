
const applicationForm = document.getElementById("applicationForm");
const companyInput = document.getElementById("company");
const roleInput = document.getElementById("role");
const dateInput = document.getElementById("dateApplied");
const statusInput = document.getElementById("status");
const submitBtn = document.getElementById("submitBtn");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const applicationsContainer = document.getElementById("applicationsContainer");

let applications = [];
let editingId = null;

// Load applications from the Flask backend
async function loadApplications() {
    try {
        const response = await fetch("/api/applications");

        if (!response.ok) {
            throw new Error("Could not load applications.");
        }

        applications = await response.json();

        updateDashboard();
        displayApplications();
    } catch (error) {
        applicationsContainer.textContent = error.message;
    }
}

// Update dashboard statistics
function updateDashboard() {
    document.getElementById("totalCount").textContent = applications.length;

    document.getElementById("appliedCount").textContent =
        applications.filter(app => app.status === "Applied").length;

    document.getElementById("interviewCount").textContent =
        applications.filter(app => app.status === "Interview").length;

    document.getElementById("selectedCount").textContent =
        applications.filter(app => app.status === "Selected").length;
}

// Display applications
function displayApplications() {
    const searchText = searchInput.value.toLowerCase();
    const selectedStatus = filterStatus.value;

    const filteredApplications = applications.filter(app => {
        const matchesSearch =
            app.company.toLowerCase().includes(searchText) ||
            app.role.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "All" || app.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    applicationsContainer.innerHTML = "";

    if (filteredApplications.length === 0) {
        applicationsContainer.innerHTML =
            '<p class="empty-message">No applications found.</p>';
        return;
    }

    filteredApplications.forEach(app => {
        const card = document.createElement("div");
        card.className = "application-card";

        const info = document.createElement("div");
        info.className = "application-info";

        const company = document.createElement("h3");
        company.textContent = app.company;

        const role = document.createElement("p");
        role.textContent = "Role: " + app.role;

        const date = document.createElement("p");
        date.textContent = "Applied on: " + app.date_applied;

        const status = document.createElement("span");
        status.className = "status status-" + app.status.toLowerCase();
        status.textContent = app.status;

        info.appendChild(company);
        info.appendChild(role);
        info.appendChild(date);
        info.appendChild(status);

        const actions = document.createElement("div");
        actions.className = "application-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.addEventListener("click", () => editApplication(app.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteApplication(app.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(info);
        card.appendChild(actions);

        applicationsContainer.appendChild(card);
    });
}

// Add or update an application
applicationForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const applicationData = {
        company: companyInput.value.trim(),
        role: roleInput.value.trim(),
        date_applied: dateInput.value,
        status: statusInput.value
    };

    const url = editingId === null
        ? "/api/applications"
        : `/api/applications/${editingId}`;

    const method = editingId === null ? "POST" : "PUT";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(applicationData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Something went wrong.");
        }

        alert(result.message);

        resetForm();
        await loadApplications();

    } catch (error) {
        alert(error.message);
    }
});

// Edit an application
function editApplication(id) {
    const app = applications.find(item => item.id === id);

    if (!app) return;

    companyInput.value = app.company;
    roleInput.value = app.role;
    dateInput.value = app.date_applied;
    statusInput.value = app.status;

    editingId = id;
    submitBtn.textContent = "Update Application";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Reset the form
function resetForm() {
    applicationForm.reset();
    editingId = null;
    submitBtn.textContent = "Add Application";
}

// Delete an application
async function deleteApplication(id) {
    const confirmed = confirm("Are you sure you want to delete this application?");

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/applications/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not delete application.");
        }

        if (editingId === id) {
            resetForm();
        }

        alert(result.message);
        await loadApplications();

    } catch (error) {
        alert(error.message);
    }
}

// Search applications
searchInput.addEventListener("input", displayApplications);

// Filter applications
filterStatus.addEventListener("change", displayApplications);

// Load data when the page opens
loadApplications();

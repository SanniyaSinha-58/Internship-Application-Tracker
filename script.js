
let applications = JSON.parse(
    localStorage.getItem("internships")
) || [];

const modal = document.getElementById("applicationModal");
const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");

const addBtn = document.getElementById("addBtn");
const closeBtn = document.getElementById("closeBtn");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

function saveData() {
    localStorage.setItem("internships", JSON.stringify(applications));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function updateStats() {
    document.getElementById("totalCount").textContent =
        applications.length;

    document.getElementById("appliedCount").textContent =
        applications.filter(app => app.status === "Applied").length;

    document.getElementById("interviewCount").textContent =
        applications.filter(app => app.status === "Interview").length;

    document.getElementById("selectedCount").textContent =
        applications.filter(app => app.status === "Selected").length;
}

function displayApplications() {
    const search = searchInput.value.toLowerCase();
    const filter = statusFilter.value;

    const filtered = applications.filter(app => {
        const matchesSearch =
            app.company.toLowerCase().includes(search) ||
            app.role.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || app.status === filter;

        return matchesSearch && matchesStatus;
    });

    list.innerHTML = filtered.map(app => `
        <tr>
            <td>${escapeHTML(app.company)}</td>
            <td>${escapeHTML(app.role)}</td>
            <td>${escapeHTML(app.date)}</td>
            <td>
                <span class="status ${app.status}">
                    ${app.status}
                </span>
            </td>
            <td>
                <button class="action-btn"
                    onclick="editApplication('${app.id}')">
                    Edit
                </button>
                <button class="action-btn delete-btn"
                    onclick="deleteApplication('${app.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    document.getElementById("emptyMessage").style.display =
        filtered.length === 0 ? "block" : "none";

    updateStats();
}

function openModal() {
    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
    form.reset();
    document.getElementById("editId").value = "";
    document.getElementById("modalTitle").textContent =
        "Add Application";
}

addBtn.addEventListener("click", () => {
    closeModal();
    openModal();

    document.getElementById("dateApplied").value =
        new Date().toLocaleDateString("en-CA");
});

closeBtn.addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
});

form.addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("editId").value;

    const application = {
        id: id || (crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now())),
        company: document.getElementById("company").value.trim(),
        role: document.getElementById("role").value.trim(),
        date: document.getElementById("dateApplied").value,
        status: document.getElementById("status").value
    };

    if (!application.company || !application.role) return;

    if (id) {
        applications = applications.map(app =>
            app.id === id ? application : app
        );
    } else {
        applications.push(application);
    }

    saveData();
    displayApplications();
    closeModal();
});

function editApplication(id) {
    const app = applications.find(item => item.id === id);

    if (!app) return;

    document.getElementById("editId").value = app.id;
    document.getElementById("company").value = app.company;
    document.getElementById("role").value = app.role;
    document.getElementById("dateApplied").value = app.date;
    document.getElementById("status").value = app.status;

    document.getElementById("modalTitle").textContent =
        "Edit Application";

    openModal();
}

function deleteApplication(id) {
    if (!confirm("Are you sure you want to delete this application?")) {
        return;
    }

    applications = applications.filter(app => app.id !== id);

    saveData();
    displayApplications();
}

searchInput.addEventListener("input", displayApplications);
statusFilter.addEventListener("change", displayApplications);

// Display saved applications when the page loads
displayApplications();

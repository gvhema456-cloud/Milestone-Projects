/* =========================================================
   FINTRACK - COMPLETE APPLICATION JAVASCRIPT
   Features: navigation, profile, transactions, analytics,
   calendar, budgets, CSV export, dark mode and clear data.
========================================================= */

/* -------------------- STORAGE & APPLICATION DATA -------------------- */

function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.warn(`Could not read ${key} from localStorage.`, error);
        return fallback;
    }
}

let transactions = readStorage("fintrackTransactions", []);
let profile = readStorage("fintrackProfile", {
    name: "My Profile",
    currency: "INR"
});
let budgets = readStorage("fintrackBudgets", []);

let editingTransactionId = null;
let calendarDate = new Date();
let selectedCalendarDate = null;
let incomeExpenseChart = null;
let expenseCategoryChart = null;

function saveTransactions() {
    localStorage.setItem("fintrackTransactions", JSON.stringify(transactions));
}
function saveProfile() {
    localStorage.setItem("fintrackProfile", JSON.stringify(profile));
}
function saveBudgets() {
    localStorage.setItem("fintrackBudgets", JSON.stringify(budgets));
}

/* -------------------- COMMON HELPERS -------------------- */

function formatCurrency(amount) {
    const currency = profile.currency || "INR";
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency
        }).format(Number(amount) || 0);
    } catch {
        return `₹${(Number(amount) || 0).toFixed(2)}`;
    }
}

function formatDate(dateString) {
    if (!dateString) return "";
    const parts = dateString.split("-");
    if (parts.length !== 3) return dateString;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getMonthTransactions(date = new Date()) {
    return transactions.filter(item => {
        const transactionDate = new Date(`${item.date}T00:00:00`);
        return transactionDate.getMonth() === date.getMonth() &&
               transactionDate.getFullYear() === date.getFullYear();
    });
}

/* -------------------- NAVIGATION -------------------- */

const navigationButtons = document.querySelectorAll("[data-view]");
const pageSections = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("page-title");

function showPage(pageName) {
    const target = document.getElementById(pageName);
    if (!target) return;

    pageSections.forEach(section => section.classList.remove("active"));
    target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle("active", button.dataset.view === pageName);
    });

    if (pageTitle) {
        pageTitle.textContent =
            pageName.charAt(0).toUpperCase() + pageName.slice(1);
    }

    if (pageName === "calendar") renderCalendar();
    if (pageName === "analytics") renderAnalytics();
    if (pageName === "budgets") renderBudgets();
}

navigationButtons.forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.view));
});

/* -------------------- CURRENT DATE & PROFILE -------------------- */

function displayCurrentDate() {
    const dateElement = document.getElementById("current-date");
    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }
}

function displayProfile() {
    const name = (profile.name || "My Profile").trim() || "My Profile";
    const initial = name.charAt(0).toUpperCase();

    const textTargets = {
        "sidebar-name": name,
        "welcome-name": name,
        "profile-display-name": name,
        "sidebar-avatar": initial,
        "header-avatar": initial,
        "profile-avatar": initial
    };

    Object.entries(textTargets).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });

    const nameInput = document.getElementById("profile-name");
    const currencyInput = document.getElementById("profile-currency");
    if (nameInput) nameInput.value = name;
    if (currencyInput) currencyInput.value = profile.currency || "INR";
}

const profileForm = document.getElementById("profile-form");
if (profileForm) {
    profileForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("profile-name").value.trim();
        const currency = document.getElementById("profile-currency").value;
        const message = document.getElementById("profile-message");

        if (!name) {
            message.textContent = "Please enter a display name.";
            return;
        }

        profile = { name, currency };
        saveProfile();
        displayProfile();
        updateSummary();
        renderTransactions();
        renderDashboardCharts();
        renderAnalytics();
        renderBudgets();

        message.textContent = "Profile updated successfully!";
    });
}

/* -------------------- DARK MODE -------------------- */

const darkModeToggle = document.getElementById("dark-mode-toggle");
if (darkModeToggle) {
    const darkModeEnabled = localStorage.getItem("fintrackDarkMode") === "true";
    document.body.classList.toggle("dark-mode", darkModeEnabled);
    darkModeToggle.checked = darkModeEnabled;

    darkModeToggle.addEventListener("change", () => {
        document.body.classList.toggle("dark-mode", darkModeToggle.checked);
        localStorage.setItem("fintrackDarkMode", String(darkModeToggle.checked));
    });
}

/* -------------------- SUMMARY CARDS -------------------- */

function updateSummary() {
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalExpenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const balance = totalIncome - totalExpenses;

    document.getElementById("total-income").textContent = formatCurrency(totalIncome);
    document.getElementById("total-expenses").textContent = formatCurrency(totalExpenses);
    document.getElementById("balance").textContent = formatCurrency(balance);
}

/* -------------------- TRANSACTION LIST & DASHBOARD RECENTS -------------------- */

function renderTransactions() {
    const transactionList = document.getElementById("transaction-list");
    const recentList = document.getElementById("recent-transactions");
    const transactionEmpty = document.getElementById("transaction-empty");
    const recentEmpty = document.getElementById("recent-empty");

    const searchText = document.getElementById("search-transaction").value
        .toLowerCase().trim();
    const selectedType = document.getElementById("filter-type").value;
    const selectedCategory = document.getElementById("filter-category").value;

    const filtered = transactions
        .filter(item => {
            const description = String(item.description || "").toLowerCase();
            const category = String(item.category || "").toLowerCase();
            const matchesSearch = description.includes(searchText) ||
                                  category.includes(searchText);
            const matchesType = selectedType === "all" || item.type === selectedType;
            const matchesCategory = selectedCategory === "all" ||
                                    item.category === selectedCategory;
            return matchesSearch && matchesType && matchesCategory;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    transactionList.innerHTML = filtered.map(item => `
        <tr>
            <td class="transaction-description">${escapeHTML(item.description)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${formatDate(item.date)}</td>
            <td><span class="type-badge ${item.type}">
                ${item.type === "income" ? "Income" : "Expense"}
            </span></td>
            <td class="${item.type}-amount">
                ${item.type === "income" ? "+" : "-"} ${formatCurrency(item.amount)}
            </td>
            <td>
                <button class="edit-btn" data-action="edit" data-id="${escapeHTML(item.id)}">Edit</button>
                <button class="delete-btn" data-action="delete" data-id="${escapeHTML(item.id)}">Delete</button>
            </td>
        </tr>
    `).join("");

    transactionEmpty.style.display = filtered.length ? "none" : "block";

    const recent = [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5);

    recentList.innerHTML = recent.map(item => `
        <tr>
            <td class="transaction-description">${escapeHTML(item.description)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${formatDate(item.date)}</td>
            <td><span class="type-badge ${item.type}">
                ${item.type === "income" ? "Income" : "Expense"}
            </span></td>
            <td class="${item.type}-amount">
                ${item.type === "income" ? "+" : "-"} ${formatCurrency(item.amount)}
            </td>
        </tr>
    `).join("");

    recentEmpty.style.display = recent.length ? "none" : "block";
}

/* -------------------- ADD / EDIT TRANSACTIONS -------------------- */

const transactionForm = document.getElementById("transaction-form");
const submitButton = transactionForm.querySelector('button[type="submit"]');

function resetTransactionForm() {
    transactionForm.reset();
    document.getElementById("date").value = localDateString();
    document.getElementById("error-message").textContent = "";
    editingTransactionId = null;
    submitButton.textContent = "+ Add Transaction";
}

transactionForm.addEventListener("submit", event => {
    event.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const errorMessage = document.getElementById("error-message");

    if (!description || !document.getElementById("amount").value ||
        !type || !category || !date) {
        errorMessage.textContent = "Please fill in all the required fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be a positive number.";
        return;
    }

    const transactionData = { description, amount, type, category, date };

    if (editingTransactionId !== null) {
        transactions = transactions.map(item =>
            item.id === editingTransactionId
                ? { ...item, ...transactionData }
                : item
        );
    } else {
        transactions.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            ...transactionData
        });
    }

    saveTransactions();
    resetTransactionForm();
    refreshAllViews();
});

document.getElementById("transaction-list").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const item = transactions.find(transaction => transaction.id === button.dataset.id);
    if (!item) return;

    if (button.dataset.action === "edit") {
        editingTransactionId = item.id;
        document.getElementById("description").value = item.description;
        document.getElementById("amount").value = item.amount;
        document.getElementById("type").value = item.type;
        document.getElementById("category").value = item.category;
        document.getElementById("date").value = item.date;
        document.getElementById("error-message").textContent = "";
        submitButton.textContent = "Update Transaction";
        showPage("transactions");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (button.dataset.action === "delete") {
        if (!confirm(`Are you sure you want to delete "${item.description}"?`)) return;

        transactions = transactions.filter(transaction => transaction.id !== item.id);
        if (editingTransactionId === item.id) resetTransactionForm();
        saveTransactions();
        refreshAllViews();
    }
});

document.getElementById("search-transaction").addEventListener("input", renderTransactions);
document.getElementById("filter-type").addEventListener("change", renderTransactions);
document.getElementById("filter-category").addEventListener("change", renderTransactions);

/* -------------------- DASHBOARD CHARTS (VANILLA JS) -------------------- */

function renderDashboardCharts() {
    const periodSelect = document.getElementById("dashboard-period");
    const monthsToShow = periodSelect ? Number(periodSelect.value) : 6;
    const chartContainer = document.getElementById("income-expense-chart");
    const categoryContainer = document.getElementById("category-chart");
    if (!chartContainer || !categoryContainer) return;

    const now = new Date();
    const months = [];
    for (let offset = monthsToShow - 1; offset >= 0; offset--) {
        const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        const monthItems = transactions.filter(item => {
            const d = new Date(`${item.date}T00:00:00`);
            return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        });
        const income = monthItems.filter(item => item.type === "income")
            .reduce((sum, item) => sum + Number(item.amount), 0);
        const expense = monthItems.filter(item => item.type === "expense")
            .reduce((sum, item) => sum + Number(item.amount), 0);
        months.push({
            label: date.toLocaleDateString("en-IN", { month: "short" }),
            income,
            expense
        });
    }

    const maxValue = Math.max(1, ...months.flatMap(item => [item.income, item.expense]));
    chartContainer.innerHTML = `
        <div class="chart-bars">
            ${months.map(item => `
                <div class="chart-column">
                    <div class="bar-pair">
                        <div class="chart-bar income" title="Income: ${formatCurrency(item.income)}"
                             style="height:${Math.max(3, item.income / maxValue * 145)}px"></div>
                        <div class="chart-bar expense" title="Expenses: ${formatCurrency(item.expense)}"
                             style="height:${Math.max(3, item.expense / maxValue * 145)}px"></div>
                    </div>
                    <span class="chart-label">${item.label}</span>
                </div>
            `).join("")}
        </div>`;

    const currentMonthItems = getMonthTransactions();
    const categoryTotals = {};
    currentMonthItems.filter(item => item.type === "expense").forEach(item => {
        categoryTotals[item.category] = (categoryTotals[item.category] || 0) + Number(item.amount);
    });
    const entries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    const largest = Math.max(1, ...entries.map(entry => entry[1]));

    categoryContainer.innerHTML = entries.length ? entries.map(([category, amount]) => `
        <div class="category-row">
            <span>${escapeHTML(category)}</span>
            <div class="category-track">
                <div class="category-fill" style="width:${amount / largest * 100}%"></div>
            </div>
            <span class="category-value">${formatCurrency(amount)}</span>
        </div>
    `).join("") : '<p class="chart-placeholder">No expenses recorded this month.</p>';
}

const dashboardPeriod = document.getElementById("dashboard-period");
if (dashboardPeriod) {
    dashboardPeriod.addEventListener("change", renderDashboardCharts);
}

/* -------------------- ANALYTICS -------------------- */

function renderAnalytics() {
    const now = new Date();
    const monthlyTransactions = getMonthTransactions(now);
    const monthlyIncome = monthlyTransactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);
    const monthlyExpenses = monthlyTransactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);
    const savingsRate = monthlyIncome > 0
        ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100
        : 0;

    document.getElementById("savings-rate").textContent = `${savingsRate.toFixed(1)}%`;
    document.getElementById("total-transactions").textContent = transactions.length;

    const labels = [];
    const incomeData = [];
    const expenseData = [];

    for (let offset = 5; offset >= 0; offset--) {
        const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        labels.push(date.toLocaleDateString("en-IN", { month: "short" }));

        const monthItems = transactions.filter(item => {
            const d = new Date(`${item.date}T00:00:00`);
            return d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        });
        incomeData.push(monthItems.filter(item => item.type === "income")
            .reduce((sum, item) => sum + Number(item.amount), 0));
        expenseData.push(monthItems.filter(item => item.type === "expense")
            .reduce((sum, item) => sum + Number(item.amount), 0));
    }

    const incomeCanvas = document.getElementById("analytics-income-expense-chart");
    if (incomeCanvas && typeof Chart !== "undefined") {
        if (incomeExpenseChart) incomeExpenseChart.destroy();
        incomeExpenseChart = new Chart(incomeCanvas.getContext("2d"), {
            type: "bar",
            data: {
                labels,
                datasets: [
                    { label: "Income", data: incomeData, backgroundColor: "#A78BFA", borderRadius: 6 },
                    { label: "Expenses", data: expenseData, backgroundColor: "#F4A6C1", borderRadius: 6 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    const categoryTotals = {};
    monthlyTransactions.filter(item => item.type === "expense").forEach(item => {
        categoryTotals[item.category || "Other"] =
            (categoryTotals[item.category || "Other"] || 0) + Number(item.amount);
    });

    const categoryLabels = Object.keys(categoryTotals);
    const categoryValues = Object.values(categoryTotals);
    const expenseCanvas = document.getElementById("analytics-expense-category-chart");

    if (expenseCanvas && typeof Chart !== "undefined") {
        if (expenseCategoryChart) expenseCategoryChart.destroy();
        expenseCategoryChart = new Chart(expenseCanvas.getContext("2d"), {
            type: "doughnut",
            data: {
                labels: categoryLabels.length ? categoryLabels : ["No expenses yet"],
                datasets: [{
                    data: categoryValues.length ? categoryValues : [1],
                    backgroundColor: ["#A78BFA", "#F4A6C1", "#8DD3C7", "#F6C177",
                        "#9BB7F0", "#C3A6E8", "#E7A6A1"],
                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } }
            }
        });
    }

    const insight = document.getElementById("monthly-insights");
    if (!monthlyIncome && !monthlyExpenses) {
        insight.textContent = "No transactions recorded this month. Start adding transactions to see your financial insights.";
    } else if (monthlyIncome > monthlyExpenses) {
        insight.textContent = `Your income is ${formatCurrency(monthlyIncome)} and your expenses are ${formatCurrency(monthlyExpenses)} this month. You have saved ${formatCurrency(monthlyIncome - monthlyExpenses)}, which is ${savingsRate.toFixed(1)}% of your income.`;
    } else if (monthlyIncome === monthlyExpenses) {
        insight.textContent = "Your income and expenses are equal this month. Try reducing non-essential expenses to start saving.";
    } else {
        insight.textContent = `Your expenses exceed your income by ${formatCurrency(monthlyExpenses - monthlyIncome)} this month. Review your spending categories to identify where you can save.`;
    }
}

/* -------------------- FINANCIAL CALENDAR -------------------- */

function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    const monthTitle = document.getElementById("calendar-month");
    const details = document.getElementById("calendar-transactions");
    if (!grid || !monthTitle || !details) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    monthTitle.textContent = calendarDate.toLocaleDateString("en-IN", {
        month: "long", year: "numeric"
    });

    grid.querySelectorAll(".calendar-date").forEach(cell => cell.remove());

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let blank = 0; blank < firstDay; blank++) {
        const empty = document.createElement("div");
        empty.className = "calendar-date empty";
        grid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateKey = localDateString(date);
        const dayItems = transactions.filter(item => item.date === dateKey);
        const hasIncome = dayItems.some(item => item.type === "income");
        const hasExpense = dayItems.some(item => item.type === "expense");

        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-date";
        if (dateKey === localDateString()) button.classList.add("today");
        if (dateKey === selectedCalendarDate) button.classList.add("selected");

        button.innerHTML = `
            <span>${day}</span>
            <div class="calendar-indicators">
                ${hasIncome ? '<span class="income"></span>' : ""}
                ${hasExpense ? '<span class="expense"></span>' : ""}
            </div>`;
        button.setAttribute("aria-label", `${dateKey}, ${dayItems.length} transactions`);
        button.addEventListener("click", () => {
            selectedCalendarDate = dateKey;
            renderCalendar();
            renderCalendarDetails(dateKey);
        });
        grid.appendChild(button);
    }

    if (selectedCalendarDate) renderCalendarDetails(selectedCalendarDate);
    else details.innerHTML = '<p class="empty-message">Select a date to view its transactions.</p>';
}

function renderCalendarDetails(dateKey) {
    const details = document.getElementById("calendar-transactions");
    const items = transactions.filter(item => item.date === dateKey);

    if (!items.length) {
        details.innerHTML = `<p class="empty-message">No transactions recorded on ${formatDate(dateKey)}.</p>`;
        return;
    }

    details.innerHTML = `
        <h3>Transactions on ${formatDate(dateKey)}</h3>
        <div class="table-wrapper">
            <table>
                <thead><tr><th>Description</th><th>Category</th><th>Type</th><th>Amount</th></tr></thead>
                <tbody>
                    ${items.map(item => `
                        <tr>
                            <td>${escapeHTML(item.description)}</td>
                            <td>${escapeHTML(item.category)}</td>
                            <td><span class="type-badge ${item.type}">${item.type === "income" ? "Income" : "Expense"}</span></td>
                            <td class="${item.type}-amount">${formatCurrency(item.amount)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>`;
}

document.getElementById("previous-month").addEventListener("click", () => {
    calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
    renderCalendar();
});
document.getElementById("next-month").addEventListener("click", () => {
    calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
    renderCalendar();
});

/* -------------------- MONTHLY BUDGETS -------------------- */

const budgetForm = document.getElementById("budget-form");
budgetForm.addEventListener("submit", event => {
    event.preventDefault();

    const category = document.getElementById("budget-category").value;
    const amount = Number(document.getElementById("budget-amount").value);
    const error = document.getElementById("budget-error");

    if (!category || !document.getElementById("budget-amount").value) {
        error.textContent = "Please complete all budget fields.";
        return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
        error.textContent = "Budget amount must be greater than zero.";
        return;
    }

    const existing = budgets.find(item => item.category === category);
    if (existing) {
        existing.amount = amount;
    } else {
        budgets.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            category,
            amount
        });
    }

    saveBudgets();
    budgetForm.reset();
    error.textContent = "";
    renderBudgets();
});

function renderBudgets() {
    const list = document.getElementById("budget-list");
    if (!list) return;

    if (!budgets.length) {
        list.innerHTML = '<p class="empty-message">No budgets created yet.</p>';
        return;
    }

    const currentMonthExpenses = getMonthTransactions()
        .filter(item => item.type === "expense");

    list.innerHTML = budgets.map(budget => {
        const spent = currentMonthExpenses
            .filter(item => item.category === budget.category)
            .reduce((sum, item) => sum + Number(item.amount), 0);
        const limit = Number(budget.amount);
        const percentage = limit > 0 ? spent / limit * 100 : 0;
        const width = Math.min(percentage, 100);
        const remaining = limit - spent;

        return `
            <div class="budget-item">
                <div class="budget-top">
                    <h4>${escapeHTML(budget.category)}</h4>
                    <span>${formatCurrency(spent)} / ${formatCurrency(limit)}</span>
                </div>
                <div class="budget-progress">
                    <div class="budget-progress-fill ${percentage > 100 ? "over-budget" : ""}"
                         style="width:${width}%"></div>
                </div>
                <div class="budget-status">
                    <span>${percentage.toFixed(1)}% used</span>
                    <span>${remaining >= 0
                        ? `${formatCurrency(remaining)} remaining`
                        : `${formatCurrency(Math.abs(remaining))} over budget`}</span>
                </div>
                <div style="text-align:right;margin-top:10px">
                    <button type="button" class="delete-btn" data-delete-budget="${escapeHTML(budget.id)}">Remove</button>
                </div>
            </div>`;
    }).join("");
}

document.getElementById("budget-list").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-budget]");
    if (!button) return;
    budgets = budgets.filter(item => item.id !== button.dataset.deleteBudget);
    saveBudgets();
    renderBudgets();
});

/* -------------------- CSV EXPORT & CLEAR DATA -------------------- */

function exportTransactionsCSV() {
    if (!transactions.length) {
        alert("There are no transactions to export yet.");
        return;
    }

    const columns = ["Description", "Amount", "Type", "Category", "Date"];
    const rows = transactions.map(item => [
        item.description, item.amount, item.type, item.category, item.date
    ]);
    const csv = [columns, ...rows].map(row =>
        row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fintrack-transactions-${localDateString()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

document.querySelectorAll("[data-export-csv]").forEach(button => {
    button.addEventListener("click", exportTransactionsCSV);
});

document.getElementById("clear-transactions").addEventListener("click", () => {
    if (!transactions.length) {
        alert("There are no transactions to clear.");
        return;
    }
    if (!confirm("Are you sure you want to permanently delete all transactions? This cannot be undone.")) return;

    transactions = [];
    editingTransactionId = null;
    saveTransactions();
    resetTransactionForm();
    selectedCalendarDate = null;
    refreshAllViews();
});

/* -------------------- REFRESH & INITIALIZE -------------------- */

function refreshAllViews() {
    updateSummary();
    renderTransactions();
    renderDashboardCharts();
    renderAnalytics();
    renderCalendar();
    renderBudgets();
}

displayCurrentDate();
displayProfile();
document.getElementById("date").value = localDateString();
updateSummary();
renderTransactions();
renderDashboardCharts();
renderBudgets();

console.log("FinTrack is ready!");

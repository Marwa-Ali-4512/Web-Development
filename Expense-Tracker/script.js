const STORAGE_KEY = "pennywise_expenses_v1";
let expenses = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let editingId = null;

const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("expenseTitle");
const amountInput = document.getElementById("expenseAmount");
const categoryInput = document.getElementById("expenseCategory");
const dateInput = document.getElementById("expenseDate");
const rows = document.getElementById("expenseRows");

const today = new Date();
dateInput.value = today.toISOString().slice(0, 10);
document.getElementById("monthLabel").textContent =
  today.toLocaleDateString("en", { month: "long", year: "numeric" });

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function formatMoney(value) {
  return "Rs " + Number(value).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function renderSummary() {
  const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const monthTotal = expenses
    .filter(item => item.date.slice(0, 7) === today.toISOString().slice(0, 7))
    .reduce((sum, item) => sum + Number(item.amount), 0);

  document.getElementById("totalAmount").textContent = formatMoney(total);
  document.getElementById("monthAmount").textContent = formatMoney(monthTotal);
  document.getElementById("transactionCount").textContent = expenses.length;
}

function renderBreakdown() {
  const container = document.getElementById("categoryBreakdown");
  container.innerHTML = "";
  const totals = {};
  expenses.forEach(item => {
    totals[item.category] = (totals[item.category] || 0) + Number(item.amount);
  });

  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const grandTotal = sorted.reduce((sum, item) => sum + item[1], 0);

  if (sorted.length === 0) {
    container.innerHTML = '<p class="no-breakdown">Your category summary will appear here after you add expenses.</p>';
    return;
  }

  sorted.forEach(([category, amount]) => {
    const row = document.createElement("div");
    row.className = "category-row";
    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = category;
    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${grandTotal ? (amount / grandTotal) * 100 : 0}%`;
    track.append(fill);
    const total = document.createElement("span");
    total.className = "category-total";
    total.textContent = formatMoney(amount);
    row.append(name, track, total);
    container.append(row);
  });
}

function renderExpenses() {
  const selectedCategory = document.getElementById("categoryFilter").value;
  const visible = expenses
    .filter(item => selectedCategory === "all" || item.category === selectedCategory)
    .sort((a, b) => b.date.localeCompare(a.date));

  rows.innerHTML = "";
  document.getElementById("emptyState").classList.toggle("hidden", visible.length > 0);

  visible.forEach(item => {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.title;
    const category = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = "category-tag";
    tag.textContent = item.category;
    category.append(tag);
    const date = document.createElement("td");
    date.textContent = item.date;
    const amount = document.createElement("td");
    amount.className = "amount";
    amount.textContent = formatMoney(item.amount);
    const actions = document.createElement("td");
    const edit = document.createElement("button");
    edit.className = "delete-btn";
    edit.textContent = "✎";
    edit.title = "Edit expense";
    edit.addEventListener("click", () => startEdit(item.id));
    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "×";
    remove.title = "Delete expense";
    remove.addEventListener("click", () => deleteExpense(item.id));
    actions.append(edit, remove);
    tr.append(name, category, date, amount, actions);
    rows.append(tr);
  });

  renderSummary();
  renderBreakdown();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (!title || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    alert("Please enter a name, a valid amount, and a date.");
    return;
  }

  if (editingId) {
    const expense = expenses.find(item => item.id === editingId);
    if (expense) {
      expense.title = title;
      expense.amount = amount;
      expense.category = categoryInput.value;
      expense.date = dateInput.value;
    }
  } else {
    expenses.push({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title,
      amount,
      category: categoryInput.value,
      date: dateInput.value
    });
  }

  saveExpenses();
  resetForm();
  renderExpenses();
});

function startEdit(id) {
  const item = expenses.find(expense => expense.id === id);
  if (!item) return;
  editingId = id;
  titleInput.value = item.title;
  amountInput.value = item.amount;
  categoryInput.value = item.category;
  dateInput.value = item.date;
  document.getElementById("formHeading").textContent = "Edit expense";
  document.getElementById("saveButton").textContent = "Save changes";
  document.getElementById("cancelEdit").classList.remove("hidden");
  titleInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  editingId = null;
  form.reset();
  dateInput.value = today.toISOString().slice(0, 10);
  document.getElementById("formHeading").textContent = "Add an expense";
  document.getElementById("saveButton").textContent = "+ Add expense";
  document.getElementById("cancelEdit").classList.add("hidden");
}

function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  expenses = expenses.filter(item => item.id !== id);
  if (editingId === id) resetForm();
  saveExpenses();
  renderExpenses();
}

document.getElementById("cancelEdit").addEventListener("click", resetForm);
document.getElementById("categoryFilter").addEventListener("change", renderExpenses);

renderExpenses();
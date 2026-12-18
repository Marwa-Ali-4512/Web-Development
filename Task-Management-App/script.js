const STORAGE_KEY = "taskflow_tasks_v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter = "all";
let editingId = null;

const form = document.getElementById("taskForm");
const titleInput = document.getElementById("taskTitle");
const priorityInput = document.getElementById("taskPriority");
const dueInput = document.getElementById("taskDue");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateStats() {
  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("totalStat").textContent = tasks.length;
  document.getElementById("pendingStat").textContent = tasks.length - completed;
  document.getElementById("completedStat").textContent = completed;
  document.getElementById("allCount").textContent = tasks.length;
}

function renderTasks() {
  const search = searchInput.value.trim().toLowerCase();
  let visibleTasks = tasks.filter(task => {
    const matchesFilter = currentFilter === "all" ||
      (currentFilter === "pending" && !task.completed) ||
      (currentFilter === "completed" && task.completed);
    return matchesFilter && task.title.toLowerCase().includes(search);
  });

  taskList.innerHTML = "";
  emptyState.classList.toggle("hidden", visibleTasks.length > 0);
  document.getElementById("taskCountLabel").textContent =
    `${visibleTasks.length} ${visibleTasks.length === 1 ? "task" : "tasks"}`;

  visibleTasks.forEach(task => {
    const item = document.createElement("article");
    item.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task complete");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const info = document.createElement("div");
    info.className = "task-info";
    const title = document.createElement("div");
    title.className = `task-title ${task.completed ? "done" : ""}`;
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    meta.textContent = task.dueDate ? `Due ${task.dueDate}` : "No due date";
    info.append(title, meta);

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = task.priority;

    const actions = document.createElement("div");
    actions.className = "task-actions";
    const edit = document.createElement("button");
    edit.className = "icon-btn";
    edit.textContent = "✎";
    edit.title = "Edit task";
    edit.addEventListener("click", () => startEdit(task.id));
    const remove = document.createElement("button");
    remove.className = "icon-btn";
    remove.textContent = "×";
    remove.title = "Delete task";
    remove.addEventListener("click", () => deleteTask(task.id));
    actions.append(edit, remove);
    item.append(checkbox, info, priority, actions);
    taskList.append(item);
  });
  updateStats();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  if (editingId) {
    const task = tasks.find(item => item.id === editingId);
    if (task) {
      task.title = title;
      task.priority = priorityInput.value;
      task.dueDate = dueInput.value;
    }
  } else {
    tasks.unshift({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title,
      priority: priorityInput.value,
      dueDate: dueInput.value,
      completed: false
    });
  }
  saveTasks();
  resetForm();
  renderTasks();
});

function startEdit(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  editingId = id;
  titleInput.value = task.title;
  priorityInput.value = task.priority;
  dueInput.value = task.dueDate || "";
  document.getElementById("submitBtn").textContent = "Save changes";
  document.getElementById("cancelEdit").classList.remove("hidden");
  titleInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  priorityInput.value = "Medium";
  document.getElementById("submitBtn").textContent = "+ Add task";
  document.getElementById("cancelEdit").classList.add("hidden");
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  tasks = tasks.filter(task => task.id !== id);
  if (editingId === id) resetForm();
  saveTasks();
  renderTasks();
}

document.getElementById("cancelEdit").addEventListener("click", resetForm);
searchInput.addEventListener("input", renderTasks);

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
    button.classList.add("active");
    const labels = { all: "All tasks", pending: "Pending tasks", completed: "Completed tasks" };
    document.getElementById("listTitle").textContent = labels[currentFilter];
    renderTasks();
  });
});

renderTasks();
const STORAGE_KEY = "restaurantMenuData";
const USERS_KEY = "restaurantMenuUsers";
const SESSION_KEY = "restaurantMenuSession";

// Seed Default Admin User
const defaultUsers = [
  { name: "Admin Manager", role: "Restaurant Manager", email: "admin@menupro.in", password: "admin123" }
];

if (!localStorage.getItem(USERS_KEY)) {
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
}

// ================= AUTHENTICATION LOGIC =================
function switchAuthTab(tab) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const alertBox = document.getElementById("authAlert");

  alertBox.classList.add("hidden");

  if (tab === "login") {
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    tabLogin.className = "py-2 rounded-md bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-sm";
    tabRegister.className = "py-2 rounded-md text-slate-600 dark:text-slate-300";
  } else {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    tabRegister.className = "py-2 rounded-md bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-sm";
    tabLogin.className = "py-2 rounded-md text-slate-600 dark:text-slate-300";
  }
}

function showAuthAlert(message, isError = true) {
  const alertBox = document.getElementById("authAlert");
  alertBox.innerText = message;
  alertBox.className = `text-sm px-4 py-2.5 rounded-lg font-medium ${
    isError ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
  }`;
  alertBox.classList.remove("hidden");
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const role = document.getElementById("regRole").value;
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;

  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  if (users.some(u => u.email === email)) {
    return showAuthAlert("An account with this email already exists.");
  }

  users.push({ name, role, email, password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  document.getElementById("registerForm").reset();
  switchAuthTab("login");
  showAuthAlert("Account created successfully! Please sign in.", false);
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return showAuthAlert("Invalid email or password.");
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, role: user.role, email: user.email }));
  checkSession();
}

function handleLogout() {
  localStorage.removeItem(SESSION_KEY);
  document.getElementById("loginForm").reset();
  checkSession();
}

function checkSession() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY));
  const authScreen = document.getElementById("authScreen");
  const appShell = document.getElementById("appShell");

  if (session) {
    authScreen.classList.add("hidden");
    appShell.classList.remove("hidden");
    document.getElementById("loggedUserName").innerText = session.name;
    document.getElementById("loggedUserRole").innerText = session.role;
    renderAll();
  } else {
    authScreen.classList.remove("hidden");
    appShell.classList.add("hidden");
  }
}

// ================= MENU MANAGEMENT LOGIC =================
const defaultData = {
  categories: ["Starters", "Main Course", "Breads & Rice", "Desserts", "Beverages"],
  items: [
    { id: 1, name: "Paneer Tikka", category: "Starters", diet: "Veg", price: 240, status: "Chef Special" },
    { id: 2, name: "Chicken Chettinad", category: "Main Course", diet: "Non-Veg", price: 320, status: "Available" },
    { id: 3, name: "Butter Naan", category: "Breads & Rice", diet: "Veg", price: 65, status: "Available" },
    { id: 4, name: "Mutton Biryani", category: "Breads & Rice", diet: "Non-Veg", price: 380, status: "Chef Special" },
    { id: 5, name: "Gulab Jamun", category: "Desserts", diet: "Veg", price: 110, status: "Available" },
    { id: 6, name: "Filter Coffee", category: "Beverages", diet: "Veg", price: 50, status: "Sold Out" }
  ]
};

let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;
let categoryChartInstance = null;
let dietChartInstance = null;

function persistData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  renderAll();
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active", "bg-blue-600"));
    btn.classList.add("active", "bg-blue-600");

    const target = btn.dataset.section;
    document.querySelectorAll(".app-section").forEach(sec => sec.classList.add("hidden"));
    document.getElementById(`section-${target}`).classList.remove("hidden");
    document.getElementById("sidebar").classList.add("-translate-x-full");
  });
});

document.getElementById("mobileMenuBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("-translate-x-full");
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
});

document.getElementById("searchInput").addEventListener("input", renderMenuTable);
document.getElementById("filterCategory").addEventListener("change", renderMenuTable);
document.getElementById("filterDiet").addEventListener("change", renderMenuTable);

function renderDropdowns() {
  const filterCat = document.getElementById("filterCategory");
  const itemCat = document.getElementById("itemCategory");
  const currentFilter = filterCat.value;

  filterCat.innerHTML = `<option value="All">All Categories</option>` +
    appData.categories.map(c => `<option value="${c}">${c}</option>`).join("");
  filterCat.value = appData.categories.includes(currentFilter) ? currentFilter : "All";

  itemCat.innerHTML = appData.categories.map(c => `<option value="${c}">${c}</option>`).join("");
}

function renderMenuTable() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const catFilter = document.getElementById("filterCategory").value;
  const dietFilter = document.getElementById("filterDiet").value;

  const filtered = appData.items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search);
    const matchesCat = catFilter === "All" || item.category === catFilter;
    const matchesDiet = dietFilter === "All" || item.diet === dietFilter;
    return matchesSearch && matchesCat && matchesDiet;
  });

  const tbody = document.getElementById("menuTableBody");
  tbody.innerHTML = filtered.map(item => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
      <td class="py-3.5 px-6 font-medium text-slate-500">#${item.id}</td>
      <td class="py-3.5 px-6 font-semibold">${item.name}</td>
      <td class="py-3.5 px-6">${item.category}</td>
      <td class="py-3.5 px-6">
        <span class="px-2 py-0.5 rounded text-xs font-semibold ${item.diet === 'Veg' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
          ${item.diet}
        </span>
      </td>
      <td class="py-3.5 px-6 font-medium">₹${item.price}</td>
      <td class="py-3.5 px-6">
        <span class="px-2.5 py-0.5 rounded-full text-xs font-medium ${
          item.status === 'Available' ? 'bg-blue-100 text-blue-800' :
          item.status === 'Chef Special' ? 'bg-amber-100 text-amber-800' :
          'bg-slate-200 text-slate-700'
        }">${item.status}</span>
      </td>
      <td class="py-3.5 px-6 text-right space-x-2">
        <button onclick="openItemModal(${item.id})" class="text-blue-600 hover:underline text-xs font-semibold">Edit</button>
        <button onclick="deleteItem(${item.id})" class="text-rose-600 hover:underline text-xs font-semibold">Delete</button>
      </td>
    </tr>
  `).join("");
}

function openItemModal(id = null) {
  const modal = document.getElementById("itemModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");

  if (id) {
    const item = appData.items.find(i => i.id === id);
    document.getElementById("modalTitle").innerText = "Edit Menu Item";
    document.getElementById("editItemId").value = item.id;
    document.getElementById("itemName").value = item.name;
    document.getElementById("itemCategory").value = item.category;
    document.getElementById("itemDiet").value = item.diet;
    document.getElementById("itemPrice").value = item.price;
    document.getElementById("itemStatus").value = item.status;
  } else {
    document.getElementById("modalTitle").innerText = "Add Menu Item";
    document.getElementById("editItemId").value = "";
    document.getElementById("itemName").value = "";
    document.getElementById("itemPrice").value = "";
  }
}

function closeItemModal() {
  const modal = document.getElementById("itemModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function saveMenuItem() {
  const id = document.getElementById("editItemId").value;
  const name = document.getElementById("itemName").value.trim();
  const category = document.getElementById("itemCategory").value;
  const diet = document.getElementById("itemDiet").value;
  const price = Number(document.getElementById("itemPrice").value);
  const status = document.getElementById("itemStatus").value;

  if (!name || price <= 0) return alert("Enter a valid dish name and price.");

  if (id) {
    const idx = appData.items.findIndex(i => i.id === Number(id));
    appData.items[idx] = { id: Number(id), name, category, diet, price, status };
  } else {
    const nextId = appData.items.length ? Math.max(...appData.items.map(i => i.id)) + 1 : 1;
    appData.items.push({ id: nextId, name, category, diet, price, status });
  }

  closeItemModal();
  persistData();
}

function deleteItem(id) {
  appData.items = appData.items.filter(i => i.id !== id);
  persistData();
}

function addCategory() {
  const input = document.getElementById("newCategoryInput");
  const val = input.value.trim();
  if (val && !appData.categories.includes(val)) {
    appData.categories.push(val);
    input.value = "";
    persistData();
  }
}

function renderCategories() {
  const grid = document.getElementById("categoryGrid");
  grid.innerHTML = appData.categories.map(cat => {
    const count = appData.items.filter(i => i.category === cat).length;
    return `
      <div class="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <div>
          <h3 class="font-bold text-lg">${cat}</h3>
          <p class="text-sm text-slate-500">${count} dish(es) assigned</p>
        </div>
        <span class="text-2xl font-bold text-blue-600">${count}</span>
      </div>
    `;
  }).join("");
}

function toggleAvailability(id, newStatus) {
  const item = appData.items.find(i => i.id === id);
  if (item) {
    item.status = newStatus;
    persistData();
  }
}

function renderAvailability() {
  const list = document.getElementById("availabilityList");
  list.innerHTML = appData.items.map(item => `
    <div class="p-4 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <span class="font-semibold">${item.name}</span>
        <span class="text-xs text-slate-500 ml-2">(${item.category} • ₹${item.price})</span>
      </div>
      <select onchange="toggleAvailability(${item.id}, this.value)" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-sm">
        <option value="Available" ${item.status === 'Available' ? 'selected' : ''}>Available</option>
        <option value="Chef Special" ${item.status === 'Chef Special' ? 'selected' : ''}>Chef Special</option>
        <option value="Sold Out" ${item.status === 'Sold Out' ? 'selected' : ''}>Sold Out</option>
      </select>
    </div>
  `).join("");
}

function renderDashboard() {
  const total = appData.items.length;
  const avgPrice = total ? Math.round(appData.items.reduce((sum, i) => sum + i.price, 0) / total) : 0;
  const availableCount = appData.items.filter(i => i.status !== "Sold Out").length;

  document.getElementById("kpiTotalDishes").innerText = total;
  document.getElementById("kpiCategories").innerText = appData.categories.length;
  document.getElementById("kpiAvgPrice").innerText = `₹${avgPrice}`;
  document.getElementById("kpiAvailable").innerText = availableCount;

  const catCounts = appData.categories.map(c => appData.items.filter(i => i.category === c).length);
  const ctx1 = document.getElementById("categoryChart").getContext("2d");
  if (categoryChartInstance) categoryChartInstance.destroy();
  categoryChartInstance = new Chart(ctx1, {
    type: "bar",
    data: {
      labels: appData.categories,
      datasets: [{
        label: "Number of Dishes",
        data: catCounts,
        backgroundColor: "#1d4ed8",
        borderRadius: 6
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  const vegCount = appData.items.filter(i => i.diet === "Veg").length;
  const nonVegCount = appData.items.filter(i => i.diet === "Non-Veg").length;
  const ctx2 = document.getElementById("dietChart").getContext("2d");
  if (dietChartInstance) dietChartInstance.destroy();
  dietChartInstance = new Chart(ctx2, {
    type: "doughnut",
    data: {
      labels: ["Veg", "Non-Veg"],
      datasets: [{
        data: [vegCount, nonVegCount],
        backgroundColor: ["#10b981", "#f43f5e"]
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

function exportCSV(type) {
  const rows = type === "stock"
    ? appData.items.filter(i => i.status !== "Available")
    : appData.items;

  const headers = ["ID,Dish Name,Category,Dietary Type,Price (INR),Status"];
  const csvBody = rows.map(i => `${i.id},"${i.name}","${i.category}",${i.diet},${i.price},${i.status}`);
  const blob = new Blob([headers.concat(csvBody).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = type === "stock" ? "restaurant_stock_report.csv" : "restaurant_full_menu.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function renderAll() {
  renderDropdowns();
  renderMenuTable();
  renderCategories();
  renderAvailability();
  renderDashboard();
}

// Initialize Session Check on Page Load
checkSession();
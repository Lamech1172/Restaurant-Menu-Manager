import { useState, useEffect, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const INITIAL_ITEMS = [
  { id: 1, name: "Paneer Tikka", category: "Starters", diet: "Veg", price: 240, status: "Chef Special" },
  { id: 2, name: "Chicken Chettinad", category: "Main Course", diet: "Non-Veg", price: 320, status: "Available" },
  { id: 3, name: "Butter Naan", category: "Breads & Rice", diet: "Veg", price: 65, status: "Available" },
  { id: 4, name: "Mutton Biryani", category: "Breads & Rice", diet: "Non-Veg", price: 380, status: "Chef Special" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("menuProReact");
    return saved ? JSON.parse(saved) : INITIAL_ITEMS;
  });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [form, setForm] = useState({ name: "", category: "Starters", diet: "Veg", price: "", status: "Available" });

  useEffect(() => {
    localStorage.setItem("menuProReact", JSON.stringify(items));
  }, [items]);

  const categories = ["Starters", "Main Course", "Breads & Rice", "Desserts", "Beverages"];

  const filteredItems = useMemo(() => {
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) &&
        (categoryFilter === "All" || item.category === categoryFilter)
    );
  }, [items, search, categoryFilter]);

  const handleAddDish = (e) => {
    e.preventDefault();
    if (!form.name.trim() || Number(form.price) <= 0) return;
    setItems((prev) => [
      ...prev,
      { ...form, id: Date.now(), price: Number(form.price) },
    ]);
    setForm({ name: "", category: "Starters", diet: "Veg", price: "", status: "Available" });
  };

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const avgPrice = items.length
    ? Math.round(items.reduce((acc, cur) => acc + cur.price, 0) / items.length)
    : 0;

  const barData = {
    labels: categories,
    datasets: [
      {
        label: "Dishes Count",
        data: categories.map((cat) => items.filter((i) => i.category === cat).length),
        backgroundColor: "#1d4ed8",
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: ["Veg", "Non-Veg"],
    datasets: [
      {
        data: [
          items.filter((i) => i.diet === "Veg").length,
          items.filter((i) => i.diet === "Non-Veg").length,
        ],
        backgroundColor: ["#10b981", "#f43f5e"],
      },
    ],
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-700 text-white p-6 space-y-6 hidden md:block">
        <h1 className="text-2xl font-bold">MenuPro React</h1>
        <nav className="space-y-2">
          {["dashboard", "menu"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-4 py-2.5 rounded-lg capitalize font-medium ${
                activeTab === tab ? "bg-blue-600" : "hover:bg-blue-600/60"
              }`}
            >
              {tab === "menu" ? "Menu Items" : "Dashboard"}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 space-y-6">
        {activeTab === "dashboard" && (
          <>
            <h2 className="text-3xl font-bold">Dashboard & Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <p className="text-sm text-slate-500">Total Dishes</p>
                <p className="text-3xl font-bold text-blue-600">{items.length}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <p className="text-sm text-slate-500">Average Price</p>
                <p className="text-3xl font-bold text-blue-600">₹{avgPrice}</p>
              </div>
              <div className="bg-white p-5 rounded-xl shadow-sm border">
                <p className="text-sm text-slate-500">Chef Specials</p>
                <p className="text-3xl font-bold text-amber-600">
                  {items.filter((i) => i.status === "Chef Special").length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="font-bold mb-4">Menu Category Distribution</h3>
                <Bar data={barData} />
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border max-w-md">
                <h3 className="font-bold mb-4">Veg vs Non-Veg Ratio</h3>
                <Doughnut data={doughnutData} />
              </div>
            </div>
          </>
        )}

        {activeTab === "menu" && (
          <>
            <h2 className="text-3xl font-bold">Manage Menu Items</h2>

            {/* Quick Add Form */}
            <form onSubmit={handleAddDish} className="bg-white p-4 rounded-xl shadow-sm border grid grid-cols-1 md:grid-cols-5 gap-3">
              <input
                type="text"
                placeholder="Dish Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="border px-3 py-2 rounded-lg"
                required
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border px-3 py-2 rounded-lg"
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                value={form.diet}
                onChange={(e) => setForm({ ...form, diet: e.target.value })}
                className="border px-3 py-2 rounded-lg"
              >
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
              <input
                type="number"
                placeholder="Price (₹)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="border px-3 py-2 rounded-lg"
                required
              />
              <button type="submit" className="bg-blue-700 text-white rounded-lg font-medium px-4 py-2">
                + Add Dish
              </button>
            </form>

            {/* Filter Bar */}
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Search menu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border bg-white px-3 py-2 rounded-lg flex-1"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border bg-white px-3 py-2 rounded-lg"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-blue-50 text-xs uppercase text-blue-800">
                  <tr>
                    <th className="p-4">Dish</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Price</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td className="p-4 font-semibold">{item.name}</td>
                      <td className="p-4">{item.category}</td>
                      <td className="p-4">{item.diet}</td>
                      <td className="p-4">₹{item.price}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-rose-600 text-sm font-semibold hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
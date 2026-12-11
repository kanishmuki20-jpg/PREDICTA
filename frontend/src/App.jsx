
import { useState, useEffect } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Plus,
  BarChart3,
  Target,
  CalendarDays,
  Trash2
} from "lucide-react";

import Navbar from "./components/ui/Navbar";
import Sidebar from "./components/ui/Sidebar";
import TaskCard from "./components/ui/TaskCard";
import ForecastForm from "./components/ui/ForecastForm.jsx";
import ErrorBoundary from "./components/ui/ErrorBoundary.jsx";
import ActivityFeed from "./components/ui/ActivityFeed";
import NotificationChat from "./components/ui/NotificationChat";

import Register from "./pages/Register";
import Login from "./pages/Login";
import AIChat from "./pages/AIChat";

import api from "./api.js";

// Protected Route
function ProtectedRoute() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    api.get("/users/profile")
      .then(() => setIsAuthenticated(true))
      .catch(() => setIsAuthenticated(false));
  }, []);

  if (isAuthenticated === null) {
    return <div className="p-10 text-center">Checking login...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout />;
}

// Main Layout
function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex flex-col md:flex-row">
        <Sidebar />
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </div>
    </div>
  );
}

// Dashboard
function Dashboard() {
  const [showTask, setShowTask] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [forecast, setForecast] = useState(null);
  const [forecastError, setForecastError] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskMessage, setTaskMessage] = useState("");

  // Load dashboard data
  useEffect(() => {
    api.get("/users/profile")
      .then((response) => {
        setBusinessName(response.data.user.businessName || "");
      })
      .catch((error) => console.log(error));

    api.get("/forecast")
      .then((response) => {
        setForecast(response.data);
      })
      .catch((error) => {
        console.log("Forecast error:", error);
        setForecastError(true);
      });

    loadTasks();
  }, []);

  // Get tasks from database
  const loadTasks = async () => {
    try {
      const response = await api.get("/tasks");
      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Task loading error:", error);
    }
  };

  // Create new task
  const handleAddTask = async (e) => {
    e.preventDefault();

    if (!taskTitle.trim()) {
      setTaskMessage("Please enter a task title");
      return;
    }

    setTaskLoading(true);
    setTaskMessage("");

    try {
      const response = await api.post("/tasks", {
        title: taskTitle,
        description: taskDescription,
        status: "Pending"
      });

      setTasks((previous) => [response.data, ...previous]);

      setTaskTitle("");
      setTaskDescription("");
      setShowTask(false);
      setTaskMessage("Task added successfully!");
    } catch (error) {
      setTaskMessage(
        error.response?.data?.message || "Unable to add task"
      );
    } finally {
      setTaskLoading(false);
    }
  };

  // Update task status
  const handleStatusChange = async (taskId, status) => {
    try {
      const response = await api.put(`/tasks/${taskId}`, { status });

      setTasks((previous) =>
        previous.map((task) =>
          task._id === taskId ? response.data : task
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update task");
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await api.delete(`/tasks/${taskId}`);

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete task");
    }
  };

  const stats = [
    {
      title: "Total Sales",
      value: "1,250",
      subtitle: "Sales overview",
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Expected Revenue",
      value: forecast
        ? `₹${Number(forecast.revenue).toLocaleString("en-IN")}`
        : forecastError ? "Unavailable" : "Loading...",
      subtitle: "Forecast prediction",
      icon: DollarSign,
      color: "bg-green-100 text-green-600"
    },
    {
      title: "Market Growth",
      value: "Growing",
      subtitle: "Market performance",
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-600"
    },
    {
      title: "Business Target",
      value: "On Track",
      subtitle: "Business progress",
      icon: Target,
      color: "bg-orange-100 text-orange-600"
    }
  ];

  const chartData = [
    { month: "Jan", height: "40%" },
    { month: "Feb", height: "55%" },
    { month: "Mar", height: "45%" },
    { month: "Apr", height: "70%" },
    { month: "May", height: "60%" },
    { month: "Jun", height: "85%" },
    { month: "Jul", height: "75%" },
    { month: "Aug", height: "95%" }
  ];

  return (
    <main className="flex-1 min-w-0 bg-gray-50 p-4 md:p-8">

      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <p className="text-sm text-blue-600 font-medium mb-2">
            BUSINESS OVERVIEW
          </p>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            {businessName ? `Welcome to ${businessName}!` : "Welcome to Predicta!"}
          </h1>

          <p className="text-gray-500 mt-2">
            Monitor your business performance and forecasts.
          </p>
        </div>

        <button
          onClick={() => {
            setShowTask(!showTask);
            setTaskMessage("");
          }}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
        >
          <Plus size={19} />
          {showTask ? "Close Task" : "Add Task"}
        </button>
      </div>

      {taskMessage && (
        <p className="mb-4 text-sm text-blue-600">{taskMessage}</p>
      )}

      {showTask && (
        <form
          onSubmit={handleAddTask}
          className="bg-white rounded-2xl border p-6 mb-8 space-y-4 shadow-sm"
        >
          <h2 className="text-xl font-bold text-gray-800">
            Create New Task
          </h2>

          <input
            type="text"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Enter task title"
            className="w-full border rounded-xl p-3"
            required
          />

          <textarea
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
            placeholder="Enter task description"
            className="w-full border rounded-xl p-3"
            rows="3"
          />

          <button
            type="submit"
            disabled={taskLoading}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
          >
            {taskLoading ? "Saving..." : "Save Task"}
          </button>
        </form>
      )}

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white p-5 rounded-2xl border shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className="text-2xl font-bold text-gray-800 mt-3">
                    {item.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>

              <p className="text-xs text-gray-400 mt-4">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Revenue Overview
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Illustrative monthly performance
              </p>
            </div>

            <BarChart3 className="text-blue-600" size={22} />
          </div>

          <div className="flex items-end justify-between gap-3 h-52 border-b pb-2">
            {chartData.map((item) => (
              <div
                key={item.month}
                className="flex flex-col items-center justify-end h-full flex-1 gap-2"
              >
                <div
                  className="w-full max-w-12 bg-blue-500 rounded-t-lg"
                  style={{ height: item.height }}
                />
                <span className="text-xs text-gray-400">{item.month}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-400 mt-4">
            Sample visualization. Connect actual sales records for live chart data.
          </p>
        </div>

        {/* Business Summary */}
        <div className="bg-white rounded-2xl p-6 border shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-5">
            Business Summary
          </h2>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Business Growth</p>
                <p className="font-semibold">Growing</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Users className="text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Customer Insights</p>
                <p className="font-semibold">Business Analysis</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarDays className="text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">Forecast Status</p>
                <p className="font-semibold">
                  {forecast ? "Available" : "Pending"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 p-4 bg-blue-50 rounded-xl">
            <p className="text-sm font-semibold text-blue-700">
              Predicta Smart Insights
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Use business forecasts and analytics to understand your performance.
            </p>
          </div>
        </div>
      </div>

      {/* Saved Tasks */}
      <div className="bg-white rounded-2xl p-6 border shadow-sm mb-8">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-gray-800">
            My Business Tasks
          </h2>
          <span className="text-sm text-gray-500">
            {tasks.length} Tasks
          </span>
        </div>

        {tasks.length === 0 ? (
          <p className="text-gray-500">
            No tasks added yet. Click Add Task to create your first task.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <div key={task._id} className="relative">
                <TaskCard
                  title={task.title}
                  description={task.description || "No description"}
                  status={task.status || "Pending"}
                />

                <div className="flex items-center justify-between mt-3 gap-2">
                  <select
                    value={task.status || "Pending"}
                    onChange={(e) =>
                      handleStatusChange(task._id, e.target.value)
                    }
                    className="border rounded-lg p-2 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Business Activities */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-5">
          Business Activities
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <TaskCard
            title="Revenue Forecast"
            description={
              forecast
                ? `Expected revenue: ₹${Number(forecast.revenue).toLocaleString("en-IN")}`
                : forecastError
                  ? "Forecast unavailable"
                  : "Loading forecast..."
            }
            status="Growing"
          />

          <TaskCard
            title="Sales Analysis"
            description="Total sales: 1,250"
            status="On Track"
          />

          <TaskCard
            title="Market Trends"
            description="Market growth analysis"
            status="In Progress"
          />

          <TaskCard
            title="Business Report"
            description="Monthly business report"
            status="Completed"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border shadow-sm mb-8">
        <h2 className="text-xl font-bold mb-5">Recent Activities</h2>
        <ActivityFeed />
      </div>

      <div className="bg-white rounded-2xl p-6 border shadow-sm">
        <h2 className="text-xl font-bold mb-5">Workspace Notifications</h2>
        <NotificationChat />
      </div>
    </main>
  );
}

// Forecast
function Forecast() {
  return (
    <main className="flex-1 min-w-0 bg-gray-50 p-6 md:p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">
        Business Forecast
      </h1>
      <p className="text-gray-500 mb-6">
        Generate business revenue predictions.
      </p>
      <ForecastForm />
    </main>
  );
}

// Analytics
function Analytics() {
  return (
    <main className="flex-1 min-w-0 bg-gray-50 p-6 md:p-8">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-gray-500 mt-2">Business Sales Analytics</p>
    </main>
  );
}

// Reports
function Reports() {
  return (
    <main className="flex-1 min-w-0 bg-gray-50 p-6 md:p-8">
      <h1 className="text-2xl font-bold">Reports</h1>
      <p className="text-gray-500 mt-2">Business Reports</p>
    </main>
  );
}

// Business Profile Settings
function Settings() {
  const [form, setForm] = useState({
    businessName: "",
    businessType: "",
    startingRevenue: 0,
    monthlySales: 0
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/users/profile")
      .then((response) => {
        const user = response.data.user;

        setForm({
          businessName: user.businessName || "",
          businessType: user.businessType || "",
          startingRevenue: user.startingRevenue || 0,
          monthlySales: user.monthlySales || 0
        });
      })
      .catch(() => setMessage("Unable to load business details"));
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await api.put("/users/business-profile", {
        ...form,
        startingRevenue: Number(form.startingRevenue),
        monthlySales: Number(form.monthlySales)
      });

      setMessage("Business profile saved successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to save business profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 min-w-0 bg-gray-50 p-6 md:p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800">Business Profile</h1>

        <p className="text-gray-500 mt-2 mb-8">
          Enter your business information for Predicta analytics.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border p-6 md:p-8 space-y-5 shadow-sm"
        >
          <div>
            <label className="block font-medium mb-2">Business Name</label>
            <input
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
              placeholder="Example: ABC Bakery"
              className="w-full border rounded-xl p-3"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-2">Business Type</label>
            <select
              name="businessType"
              value={form.businessType}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
              required
            >
              <option value="">Select business type</option>
              <option value="Food & Bakery">Food & Bakery</option>
              <option value="Retail">Retail</option>
              <option value="Technology">Technology</option>
              <option value="Clothing">Clothing</option>
              <option value="Services">Services</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">
              Starting Revenue (₹)
            </label>
            <input
              type="number"
              min="0"
              name="startingRevenue"
              value={form.startingRevenue}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">
              Monthly Sales (₹)
            </label>
            <input
              type="number"
              min="0"
              name="monthlySales"
              value={form.monthlySales}
              onChange={handleChange}
              className="w-full border rounded-xl p-3"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Business Profile"}
          </button>

          {message && (
            <p className="text-sm text-blue-600">{message}</p>
          )}
        </form>
      </div>
    </main>
  );
}

// App
function App() {
  return (
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<ProtectedRoute />}>
        <Route index element={<Dashboard />} />
        <Route path="forecast" element={<Forecast />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="ai-chat" element={<AIChat />} />
      </Route>
    </Routes>
  );
}

export default App;

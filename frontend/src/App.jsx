
import { useState, useEffect } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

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
      .then(() => {
        setIsAuthenticated(true);
      })
      .catch(() => {
        setIsAuthenticated(false);
      });
  }, []);

  if (isAuthenticated === null) {
    return <p className="p-6">Checking login...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout />;
}

// Main Layout
function MainLayout() {
  return (
    <div>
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
  const [forecast, setForecast] = useState(null);

  useEffect(() => {
    console.log("Predicta Dashboard Loaded");

    api.get("/forecast")
      .then((response) => {
        setForecast(response.data);
      })
      .catch((error) => {
        console.log("Error Fetching Forecast", error);
      });
  }, []);

  return (
    <main className="flex-1 bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-3">
        Business Dashboard
      </h1>

      <p className="text-gray-500 mb-4">
        Welcome to Predicta Dashboard
      </p>

      <button
        onClick={() => setShowTask(!showTask)}
        className="bg-blue-600 text-white px-4 py-2 rounded mb-4"
      >
        Add Task
      </button>

      {showTask && (
        <TaskCard
          title="New Business Task"
          description="New task added successfully"
          status="Pending"
        />
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <TaskCard
          title="Revenue Forecast"
          description={
            forecast
              ? `Expected revenue: $${forecast.revenue}`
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

      <ActivityFeed />

      <NotificationChat />
    </main>
  );
}

// Forecast
function Forecast() {
  return (
    <main className="flex-1 bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-4">
        Business Forecast
      </h1>
      <ForecastForm />
    </main>
  );
}

// Analytics
function Analytics() {
  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p>Business Sales Analytics</p>
    </main>
  );
}

// Reports
function Reports() {
  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <p>Business Reports</p>
    </main>
  );
}

// Settings
function Settings() {
  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p>Predicta Settings</p>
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

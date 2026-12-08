
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { 
  Building2, 
  DollarSign, 
  Calendar, 
  CheckSquare, 
  ArrowUpRight, 
  Users, 
  Clock 
} from "lucide-react";
import { supabase } from "../../config/supabaseClient";
import OperationsManager from "./OperationsManager";

export default function HostDashboardOverview() {
  const context = useOutletContext() || {};
  const properties = context.properties || [];
  const bookings = context.bookings || [];
  const showToast = context.showToast || ((msg) => alert(msg));

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    activeBookings: 0,
    totalProperties: 0,
    pendingTasksCount: 0,
  });

  // Fetch host operational tasks
  useEffect(() => {
    async function loadTasks() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: tasksData, error } = await supabase
          .from("tasks")
          .select("*")
          .eq("host_id", String(user.id))
          .order("created_at", { ascending: false });

        if (!error && tasksData) setTasks(tasksData);
      } catch (err) {
        console.error("Error loading tasks:", err);
      }
    }

    loadTasks();
  }, []);

  // Compute live statistics whenever bookings, properties, or tasks change
  useEffect(() => {
    
const grossRevenue = bookings
  .filter((b) => {
    const status = (b.reservation_status || "").toLowerCase();
    return status === "confirmed" || status === "completed";
  })
  .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0);

const activeCount = bookings.filter((b) => {
  const status = (b.reservation_status || "").toLowerCase();
  return status === "confirmed" || status === "pending";
}).length;

const pendingTasks = tasks.filter(
  (t) => (t.status || "").toLowerCase() !== "completed"
).length;

setStats({
  totalEarnings: grossRevenue,
  activeBookings: activeCount,
  totalProperties: properties.length,
  pendingTasksCount: pendingTasks,
});

  }, [bookings, properties, tasks]);

  return (
    <div className="dashboard-overview-container">
      {/* Metric Cards Grid */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Total Earnings</span>
            <div className="metric-icon-bg green">
              <DollarSign size={18} />
            </div>
          </div>
          <h2 className="metric-value">${stats.totalEarnings.toLocaleString()}</h2>
          <span className="metric-footer positive">
            <ArrowUpRight size={14} /> +12% from last month
          </span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Active Bookings</span>
            <div className="metric-icon-bg blue">
              <Calendar size={18} />
            </div>
          </div>
          <h2 className="metric-value">{stats.activeBookings}</h2>
          <span className="metric-footer neutral">Confirmed & Pending stays</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Listed Properties</span>
            <div className="metric-icon-bg purple">
              <Building2 size={18} />
            </div>
          </div>
          <h2 className="metric-value">{stats.totalProperties}</h2>
          <span className="metric-footer neutral">Active listings</span>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Pending Tasks</span>
            <div className="metric-icon-bg orange">
              <CheckSquare size={18} />
            </div>
          </div>
          <h2 className="metric-value">{stats.pendingTasksCount}</h2>
          <span className="metric-footer warning">Turnovers required</span>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="dashboard-main-grid">
        <div className="dashboard-left-col">
          <OperationsManager
            properties={properties}
            tasks={tasks}
            setTasks={setTasks}
            showToast={showToast}
          />
        </div>

        <div className="dashboard-right-col">
          <div className="overview-side-card">
            <div className="side-card-header">
              <Users size={18} className="icon-blue" />
              <h4>Upcoming Turnovers</h4>
            </div>
            <div className="turnover-list">
              <div className="turnover-item">
                <div className="turnover-info">
                  <strong>Standard Cleaning & Reset</strong>
                  <p>Villa Horizon • Today</p>
                </div>
                <span className="status-pill pending">
                  <Clock size={12} /> Pending
                </span>
              </div>
              <div className="turnover-item">
                <div className="turnover-info">
                  <strong>Key Restock & Linen Service</strong>
                  <p>Downtown Loft • Tomorrow</p>
                </div>
                <span className="status-pill scheduled">Scheduled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function HostEarning(props) {
  const context = useOutletContext() || {};
  const bookings = props.bookings || context.bookings || [];

  const financialSummary = useMemo(() => {
    const grossRevenue = bookings
      .filter((b) => {
        const s = (b.status || '').toLowerCase();
        return s === 'confirmed' || s === 'completed';
      })
      .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0);

    const platformFees = grossRevenue * 0.10;
    const netEarnings = grossRevenue - platformFees;

    const pendingPayouts = bookings
      .filter((b) => (b.status || '').toLowerCase() === 'pending')
      .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0);

    return { grossRevenue, platformFees, netEarnings, pendingPayouts };
  }, [bookings]);

  const handleExportCSV = () => {
    if (!bookings.length) {
      alert("No booking data available to export.");
      return;
    }

    const headers = ["Booking ID", "Property", "Status", "Total Price ($)"];
    const rows = bookings.map((b) => [
      b.id,
      `"${b.properties?.title || b.properties?.name || b.property_name || 'Property'}"`,
      b.status || 'Pending',
      b.total_price || 0,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `host_earnings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="host-earning-container">
      <div className="host-earning-header">
        <div>
          <h2 className="host-earning-title">Earnings & Payouts</h2>
          <p className="host-earning-subtitle">
            Track gross booking revenue, platform fees, and net payouts.
          </p>
        </div>
        <button onClick={handleExportCSV} className="btn-secondary">
          <Download className="icon-xs" />
          <span>Export Payouts CSV</span>
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Gross Revenue</p>
          <p className="stat-value text-default">
            ${financialSummary.grossRevenue.toLocaleString()}
          </p>
        </div>

        <div className="stat-card">
          <p className="stat-label">Platform Fees (10%)</p>
          <p className="stat-value text-danger">
            -${financialSummary.platformFees.toLocaleString()}
          </p>
        </div>

        <div className="stat-card">
          <p className="stat-label">Net Earnings</p>
          <p className="stat-value text-success">
            ${financialSummary.netEarnings.toLocaleString()}
          </p>
        </div>

        <div className="stat-card">
          <p className="stat-label">Pending Payouts</p>
          <p className="stat-value text-warning">
            ${financialSummary.pendingPayouts.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
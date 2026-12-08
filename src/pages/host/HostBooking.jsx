
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../../config/supabaseClient';


export default function HostBooking(props) {
  const context = useOutletContext() || {};

  const bookings = props.bookings || context.bookings || [];
  const setBookings = props.setBookings || context.setBookings;
  const showToast = props.showToast || context.showToast;
  const refetchHostData =
    props.refetchHostData || context.refetchHostData;

  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const handleAction = async (id, newStatus) => {
    console.log('Reservation action clicked:', { id, newStatus });

    if (!setBookings) {
      console.error('setBookings is unavailable.');
      showToast?.(
        'Unable to update reservation: booking state is unavailable.',
        'error'
      );
      return;
    }

    const normalizedStatus = newStatus.trim().toLowerCase();

    try {
      setActionLoadingId(id);
       const { data, error } = await supabase
  .from('bookings')
  .update({
    status: normalizedStatus,
    reservation_status: normalizedStatus,
  })
  .eq('id', id)
  .select();

if (error) {
  console.error('Supabase booking update failed:', error);
  throw error;
}

if (!data || data.length === 0) {
  throw new Error(
    'No booking was updated. Check the Supabase UPDATE and SELECT permissions.'
  );
}

const updatedBooking = data[0];

console.log('Supabase booking updated:', updatedBooking);
      // Update the booking immediately on the page.
      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          String(booking.id) === String(id)
            ? { ...booking, ...data }
            : booking
        )
      );

      // Refresh dashboard data if the callback is available.
      if (refetchHostData) {
        await refetchHostData();
      }

      showToast?.(
        `Reservation ${normalizedStatus} successfully.`,
        'success'
      );
    } catch (err) {
      console.error('Failed to update reservation:', err);

      showToast?.(
        `Failed to update booking: ${err.message}`,
        'error'
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const safeBookings = Array.isArray(bookings) ? bookings : [];

  const filteredBookings = safeBookings.filter((booking) => {
    const currentStatus = (
      booking.status ||
      booking.reservation_status ||
      'pending'
    )
      .trim()
      .toLowerCase();

    const statusMatch =
      filter === 'All' ||
      currentStatus === filter.trim().toLowerCase();

    const title = String(
      booking.properties?.title ||
      booking.properties?.name ||
      booking.property_name ||
      `Property #${booking.property_id}`
    );

    const searchMatch = title
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    return statusMatch && searchMatch;
  });


  return (
    <div className="host-container">
      <div className="booking-header">
        <div>
          <h2 className="host-title">Reservations</h2>
          <p className="host-subtitle">
            Accept or decline requests and view stay histories.
          </p>
        </div>

        <div className="booking-controls">
          <div className="search-box">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search reservations..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="search-input"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="filter-select"
          >
            <option value="All">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <div className="table-scroll-wrapper">
          <table className="booking-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Dates</th>
                <th>Guests</th>
                <th>Payout</th>
                <th>Status</th>
                <th className="text-align-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-table-cell">
                    No reservations found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => {
                  const currentStatus = (
                    booking.status ||
                    booking.reservation_status ||
                    'pending'
                  ).trim().toLowerCase();

                  const propertyTitle =
                    booking.properties?.title ||
                    booking.properties?.name ||
                    booking.property_name ||
                    `Property #${booking.property_id}`;

                  return (
                    <tr key={booking.id} className="table-row">
                      <td className="property-title-cell">
                        {propertyTitle}
                      </td>

                      <td className="dates-cell">
                        {booking.check_in} → {booking.check_out}
                      </td>

                      <td>
                        {booking.guests_count || booking.guests || 1} Guests
                      </td>

                      <td className="payout-cell">
                        ${Number(booking.total_price || 0).toLocaleString()}
                      </td>

                      <td>
                        <span
                          className={`badge-status ${
                            currentStatus === 'confirmed'
                              ? 'badge-confirmed'
                              : currentStatus === 'pending'
                              ? 'badge-pending'
                              : 'badge-default'
                          }`}
                        >
                          {currentStatus.charAt(0).toUpperCase() +
                            currentStatus.slice(1)}
                        </span>
                      </td>
                     
                     <td className="action-cell">
                        {currentStatus === 'pending' ? (
                          <div className="action-button-group">
                            <button
                              type="button"
                              onClick={() => handleAction(booking.id, 'confirmed')}
                              className="btn-accept"
                              disabled={actionLoadingId === booking.id}
                            >
                              {actionLoadingId === booking.id ? 'Updating...' : 'Accept'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleAction(booking.id, 'cancelled')}
                              className="btn-decline"
                              disabled={actionLoadingId === booking.id}
                            >
                              {actionLoadingId === booking.id ? 'Updating...' : 'Decline'}
                            </button>
                          </div>
                        ) : (
                          <span className="booking-status-label">
                            {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
                          </span>
                        )}
                      </td>
                                          
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

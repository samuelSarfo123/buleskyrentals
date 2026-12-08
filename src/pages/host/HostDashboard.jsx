import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Building, Calendar, DollarSign, MessageSquare, CheckSquare, Star,
  Sparkles, Bell, User, ArrowUpRight, AlertCircle, CheckCircle
} from 'lucide-react';
import { supabase } from '../../config/supabaseClient';

const navigation = [
  { to: '/host', label: 'Overview', icon: Sparkles, end: true },
  { to: '/host/properties', label: 'My properties', icon: Building },
  { to: '/host/reservations', label: 'Reservations', icon: Calendar },
  { to: '/host/earnings', label: 'Earnings & payouts', icon: DollarSign },
  { to: '/host/messages', label: 'Guest messages', icon: MessageSquare },
  { to: '/host/operations', label: 'Calendar & tasks', icon: CheckSquare },
  { to: '/host/reviews', label: 'Reviews & metrics', icon: Star },
];

const pageTitles = {
  '/host': 'Host overview',
  '/host/properties': 'My properties',
  '/host/reservations': 'Reservation management',
  '/host/earnings': 'Earnings & payouts',
  '/host/messages': 'Guest messages',
  '/host/operations': 'Calendar & tasks',
  '/host/reviews': 'Reviews & performance',
};

export default function HostDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [propertiesError, setPropertiesError] = useState('');
  
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [blockedDates, setBlockedDates] = useState([
    '2026-10-26',
    '2026-10-27',
  ]);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Master Fetch: Loads Properties, Bookings, Reviews, and Messages reliably
  const fetchHostData = useCallback(async () => {
    try {
      setPropertiesLoading(true);
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) return;
      console.log('Browser authenticated user ID:', user?.id);
console.log('Browser auth error:', authError);
      // 1. Fetch properties owned by current host
      const { data: hostProperties, error: propError } = await supabase
        .from('properties')
        .select('*')
        .eq('host_id', user.id);

      if (propError) {
        setPropertiesError(propError.message);
      } else {
        setProperties(hostProperties || []);
        setPropertiesError('');
      }

      const activeProps = hostProperties || [];
      const hostPropertyIds = activeProps.map((p) => p.id).filter(Boolean);

      // 2. Fetch Bookings directly by host_id
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('*')
        .eq('host_id', user.id)
        .order('created_at', { ascending: false });
      if (!bookingError && bookingData) {
        const enrichedBookings = bookingData.map((booking) => {
          const matchedProp = activeProps.find((p) => String(p.id) === String(booking.property_id));
          return {
            ...booking,
            properties: matchedProp
              ? { title: matchedProp.title || matchedProp.name, name: matchedProp.name || matchedProp.title }
              : booking.properties || { title: booking.property_name || `Property #${booking.property_id}` }
          };
        });
        setBookings(enrichedBookings);
      }

      // 3. Fetch Reviews matching host properties or host_id
      let reviewQuery = supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (hostPropertyIds.length > 0) {
        reviewQuery = reviewQuery.in('property_id', hostPropertyIds);
      } else {
        reviewQuery = reviewQuery.eq('host_id', user.id);
      }

      const { data: reviewData } = await reviewQuery;
      if (reviewData) setReviews(reviewData);

      // 4. Fetch Messages addressed to host
      const { data: messageData } = await supabase
        .from('messages')
        .select('*')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false });

      if (messageData) setMessages(messageData);

    } catch (error) {
      console.error('Error loading host data:', error.message);
    } finally {
      setPropertiesLoading(false);
    }
  }, []);

  // Initial Load & Realtime Subscriptions
  useEffect(() => {
    fetchHostData();

    const channel = supabase
      .channel('host-dashboard-notifications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, fetchHostData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, fetchHostData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, fetchHostData)
      .subscribe((status, err) => {
       console.log("Host dashboard Realtime status:", status);
      if (err) {
        console.error("Realtime subscription error:", err);
      }
  });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchHostData]);

  const outletContext = {
    properties,
    setProperties,
    propertiesLoading,
    propertiesError,
    bookings,
    setBookings,
    messages,
    setMessages,
    tasks,
    setTasks,
    reviews,
    setReviews,
    blockedDates,
    setBlockedDates,
    showToast,
    refetchHostData: fetchHostData,
  };

  const title = pageTitles[location.pathname] || 'Host management';

  
const pendingBookings = bookings.filter((booking) => {
  const status = (
    booking.status || booking.reservation_status || ''
  ).trim().toLowerCase();

  return ['pending', 'pending confirmation'].includes(status);
}).length;


  const unreadMessages = messages.filter((message) => message.is_read === false).length;

  return (
    <div className="host-layout">
      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          className={`host-toast ${
            toast.type === 'error' ? 'host-toast--error' : 'host-toast--success'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="host-sidebar">
        <NavLink to="/" className="host-brand" aria-label="BlueSky home">
          <span className="host-brand-mark">
            <Sparkles size={21} />
          </span>
          <span>
            <strong>BlueSky</strong>
            <small>Host management</small>
          </span>
        </NavLink>

        <p className="host-menu-label">WORKSPACE</p>

        <nav className="host-nav" aria-label="Host navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/host/reservations'
                ? pendingBookings
                : item.to === '/host/messages'
                ? unreadMessages
                : null;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `host-nav-link${isActive ? ' active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {badge > 0 && <span className="host-nav-badge">{badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="host-sidebar-bottom">
          <div className="host-help-card">
            <span className="host-help-icon">
              <ArrowUpRight size={17} />
            </span>
            <strong>Need a hand?</strong>
            <p>Visit the help centre for host tips and support.</p>
            <NavLink to="/support">
              Host support <ArrowUpRight size={14} />
            </NavLink>
          </div>

          <NavLink to="/" className="host-back-home">
            ← Back to BlueSky
          </NavLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="host-main">
        <header className="host-topbar">
          <div>
            <p className="host-eyebrow">BLUESKY · HOST WORKSPACE</p>
            <h1>{title}</h1>
          </div>

          <div className="host-topbar-actions">
            {/* Notification Menu */}
            <div className="host-notifications">
              <button
                className="host-icon-button"
                type="button"
                aria-label={`Notifications: ${pendingBookings} pending bookings and ${unreadMessages} unread messages`}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={19} />
                {pendingBookings + unreadMessages > 0 && (
                  <span className="host-notification-dot" />
                )}
              </button>

              {notificationsOpen && (
                <div className="host-notification-panel">
                  <h3>Notifications</h3>
                  <p>{pendingBookings} pending booking(s)</p>
                  <p>{unreadMessages} unread message(s)</p>

                  {bookings
                    .filter((booking) =>
                      ['pending', 'pending confirmation'].includes(
                        (booking.reservation_status || booking.status || '')
                          .trim()
                          .toLowerCase()
                      )
                    )
                    .slice(0, 5)
                    .map((booking) => (
                      <button
                        type="button"
                        className="host-notification-item"
                        key={booking.id}
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate('/host/reservations');
                        }}
                      >
                        <strong>Booking request</strong>
                        <span>
                          {booking.properties?.title ||
                            booking.property_name ||
                            `Property #${booking.property_id}`}
                        </span>
                      </button>
                    ))}

                  {messages
                    .filter((message) => message.is_read === false)
                    .slice(0, 5)
                    .map((message) => (
                      <button
                        type="button"
                        className="host-notification-item"
                        key={message.id}
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate('/host/messages');
                        }}
                      >
                        <strong>New message</strong>
                        <span>{message.message_text}</span>
                      </button>
                    ))}

                  {pendingBookings === 0 && unreadMessages === 0 && (
                    <p>You're all caught up!</p>
                  )}
                </div>
              )}
            </div>

            {/* Profile Button */}
            <NavLink to="/host/profile" className="host-profile-button">
              <span className="host-avatar">
                <User size={17} />
              </span>
              <span>Host profile</span>
            </NavLink>
          </div>
        </header>

        {/* Dashboard Content Outlet */}
        <section className="host-content">
          <Outlet context={outletContext} />
        </section>
      </main>
    </div>
  );
}
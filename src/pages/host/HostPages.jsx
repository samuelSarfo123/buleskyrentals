import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from '../../config/supabaseClient';

import HostProperties from './HostProperties';
import HostBooking from './HostBooking';
import HostEarning from './HostEarning';
import HostInbox from './HostInbox';
import OperationsManager from './OperationsManager';
import HostReviews from './HostReviews';

export default function HostPages() {
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllHostData() {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // 1. Fetch properties owned by host
        const { data: props, error: propError } = await supabase
          .from('properties')
          .select('*')
          .eq('host_id', user.id);

        if (propError) console.error('Error fetching properties:', propError);

        const loadedProps = props || [];
        setProperties(loadedProps);

        const propIds = loadedProps.map((p) => p.id).filter(Boolean);

        // 2. Fetch bookings directly by host_id
        const { data: books, error: bookError } = await supabase
          .from('bookings')
          .select('*')
          .eq('host_id', user.id)
          .order('created_at', { ascending: false });

        if (bookError) console.error('Error fetching bookings:', bookError);

        if (books) {
          const enrichedBookings = books.map((booking) => {
            const matchedProp = loadedProps.find((p) => String(p.id) === String(booking.property_id));
            return {
              ...booking,
              properties: matchedProp
                ? { title: matchedProp.title || matchedProp.name, name: matchedProp.name || matchedProp.title }
                : { title: booking.property_name || `Property #${booking.property_id}` }
            };
          });
          setBookings(enrichedBookings);
        }

        // 3. Fetch reviews by property_id list or host_id
        let reviewQuery = supabase
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false });

        if (propIds.length > 0) {
          reviewQuery = reviewQuery.in('property_id', propIds);
        } else {
          reviewQuery = reviewQuery.eq('host_id', user.id);
        }

        const { data: revs } = await reviewQuery;
        if (revs) setReviews(revs);

        // 4. Fetch host messages
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('recipient_id', user.id)
          .order('created_at', { ascending: false });

        if (msgs) setMessages(msgs);

      } catch (err) {
        console.error('Error fetching host data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAllHostData();
  }, []);

  if (loading) {
    return <div className="p-8 text-sky-400 text-sm">Loading workspace data...</div>;
  }

  return (
    <div className="p-6">
      <Routes>
        <Route index element={<Navigate to="properties" replace />} />
        <Route path="properties" element={<HostProperties properties={properties} setProperties={setProperties} />} />
        <Route path="reservations" element={<HostBooking bookings={bookings} setBookings={setBookings} />} />
        <Route path="earnings" element={<HostEarning bookings={bookings} properties={properties} />} />
        <Route path="messages" element={<HostInbox messages={messages} setMessages={setMessages} />} />
        <Route path="operations" element={<OperationsManager properties={properties} tasks={tasks} setTasks={setTasks} blockedDates={blockedDates} setBlockedDates={setBlockedDates} />} />
        <Route path="reviews" element={<HostReviews reviews={reviews} />} />
      </Routes>
    </div>
  );
}
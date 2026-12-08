
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { Send, MessageSquare, User, Building, Clock } from "lucide-react";
import { supabase } from "../../config/supabaseClient";


const normalizeId = (value) =>
  String(value ?? "").trim().toLowerCase();

const fallbackShowToast = (message) => {
  window.alert(message);
};

const getPropertyName = (message) =>
  message.properties?.name ||
  message.property_name ||
  (message.property_id
    ? `Property #${message.property_id}`
    : "Property Inquiry");

const sortMessages = (messages) =>
  [...messages].sort(
    (a, b) =>
      new Date(a.created_at) - new Date(b.created_at)
  );

export default function HostInbox(props) {
  const context = useOutletContext() || {};

  const showToast =
    props.showToast ||
    context.showToast ||
    fallbackShowToast;

  const showToastRef = useRef(showToast);

  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  const [rawMessages, setRawMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedThreadKey, setSelectedThreadKey] =
    useState(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const chatScrollRef = useRef(null);

  // Fetch messages involving the authenticated user.
  const fetchMessages = useCallback(async (userId) => {
    if (!userId) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from("messages")
        .select(`
          id,
          sender_id,
          recipient_id,
          property_id,
          booking_id,
          message_text,
          created_at,
          is_read,
          properties (
            name
          )
        `)
        .or(
          `recipient_id.eq.${userId},sender_id.eq.${userId}`
        )
        .order("created_at", { ascending: true });

      if (error) throw error;

      setRawMessages(data || []);

      return data || [];
    } catch (err) {
      console.error("Failed to fetch host messages:", err);

      showToastRef.current(
        `Could not load messages: ${err.message}`,
        "error"
      );

      return [];
    }
  }, []);

  // Authenticate and load the inbox.
  useEffect(() => {
    let cancelled = false;

    async function initInbox() {
      try {
        setLoading(true);

        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error) throw error;

        if (!user) {
          if (!cancelled) {
            setCurrentUser(null);
            setRawMessages([]);
          }

          return;
        }

        if (cancelled) return;

        setCurrentUser(user);
        await fetchMessages(user.id);
      } catch (err) {
        console.error("Host inbox initialization failed:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initInbox();

    return () => {
      cancelled = true;
    };
  }, [fetchMessages]);

  // Subscribe to new messages involving this user.
  useEffect(() => {
    if (!currentUser?.id) return;

    let refreshTimeout;

    const myId = normalizeId(currentUser.id);

    const channel = supabase
      .channel(`messages-inbox-${myId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const message = payload.new;

          const senderId = normalizeId(message.sender_id);
          const recipientId = normalizeId(message.recipient_id);

          if (senderId === myId || recipientId === myId) {
            clearTimeout(refreshTimeout);

            refreshTimeout = setTimeout(() => {
              fetchMessages(currentUser.id);
            }, 200);
          }
        }
      )
      .subscribe((status, err) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error("Host inbox Realtime connection issue:", status, err);
        }
      });

    return () => {
      clearTimeout(refreshTimeout);
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, fetchMessages]);

  // Group messages into conversations.
  const threads = useMemo(() => {
    if (!currentUser?.id) return [];

    const myId = normalizeId(currentUser.id);
    const grouped = new Map();

    rawMessages.forEach((message) => {
      const senderId = normalizeId(message.sender_id);
      const recipientId = normalizeId(message.recipient_id);

      // Ignore missing IDs and self-addressed messages.
      if (
        !senderId ||
        !recipientId ||
        senderId === recipientId
      ) {
        return;
      }

      // Only include conversations involving this user.
      if (senderId !== myId && recipientId !== myId) {
        return;
      }

      const partnerId =
        senderId === myId ? recipientId : senderId;

      const threadKey = message.booking_id
        ? `booking-${message.booking_id}-property-${
            message.property_id || "general"
          }-user-${partnerId}`
        : `prop-${message.property_id || "general"}-user-${partnerId}`;

      const propertyName = getPropertyName(message);

      if (!grouped.has(threadKey)) {
        grouped.set(threadKey, {
          key: threadKey,
          partnerId,
          propertyId: message.property_id,
          bookingId: message.booking_id,
          propertyName,
          messages: [],
          latestTimestamp: message.created_at,
        });
      }

      const thread = grouped.get(threadKey);

      if (
        !thread.messages.some(
          (existingMessage) => existingMessage.id === message.id
        )
      ) {
        thread.messages.push(message);
      }

      if (
        new Date(message.created_at) >=
        new Date(thread.latestTimestamp)
      ) {
        thread.latestTimestamp = message.created_at;
        thread.propertyName = propertyName;
      }
    });

    return Array.from(grouped.values())
      .map((thread) => ({
        ...thread,
        messages: sortMessages(thread.messages),
      }))
      .sort(
        (a, b) =>
          new Date(b.latestTimestamp) -
          new Date(a.latestTimestamp)
      );
  }, [rawMessages, currentUser?.id]);

  const activeThread = useMemo(() => {
    if (!threads.length) return null;

    return (
      threads.find(
        (thread) => thread.key === selectedThreadKey
      ) || threads[0]
    );
  }, [threads, selectedThreadKey]);

  // Clear selection if its conversation no longer exists.
  useEffect(() => {
    if (
      selectedThreadKey &&
      !threads.some((thread) => thread.key === selectedThreadKey)
    ) {
      setSelectedThreadKey(null);
    }
  }, [threads, selectedThreadKey]);

  // Scroll to the latest message.
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop =
        chatScrollRef.current.scrollHeight;
    }
  }, [activeThread]);

  // Send a reply from the host to the selected guest.
  const handleSendMessage = async (event) => {
    event.preventDefault();

    const messageText = replyText.trim();

    if (
      !messageText ||
      !activeThread ||
      !currentUser ||
      sending
    ) {
      return;
    }

    const senderId = normalizeId(currentUser.id);
    const recipientId = normalizeId(activeThread.partnerId);

    if (!recipientId || recipientId === senderId) {
      showToastRef.current(
        "Invalid conversation partner ID.",
        "error"
      );
      return;
    }

    try {
      setSending(true);

      const newMessagePayload = {
        sender_id: senderId,
        recipient_id: recipientId,
        property_id: activeThread.propertyId,
        booking_id: activeThread.bookingId ?? null,
        message_text: messageText,
        is_read: false,
      };

      const { data, error } = await supabase
        .from("messages")
        .insert([newMessagePayload])
        .select(`
          id,
          sender_id,
          recipient_id,
          property_id,
          booking_id,
          message_text,
          created_at,
          is_read,
          properties (
            name
          )
        `);

      if (error) throw error;

      if (data?.length) {
        const newMessage = data[0];

        setRawMessages((previousMessages) => {
          if (
            previousMessages.some(
              (message) => message.id === newMessage.id
            )
          ) {
            return previousMessages;
          }

          return [...previousMessages, newMessage];
        });

        setReplyText("");
      } else {
        await fetchMessages(currentUser.id);
        setReplyText("");
      }
    } catch (err) {
      console.error("Error sending host reply:", err);

      showToastRef.current(
        `Could not send message: ${err.message}`,
        "error"
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="inbox-loading-state">
        <p>Loading messages...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="inbox-placeholder">
        <MessageSquare
          size={40}
          className="placeholder-icon"
        />
        <p>Please sign in to view your messages.</p>
      </div>
    );
  }

  return (
    <div className="inbox-container">
      <div className="inbox-sidebar">
        <div className="inbox-sidebar-header">
          <MessageSquare
            className="icon-header-blue"
            size={20}
          />
          <span>Guest Conversations</span>
        </div>

        <div className="inbox-thread-list">
          {threads.length === 0 ? (
            <p className="inbox-empty-text">
              No conversations found between different users.
            </p>
          ) : (
            threads.map((thread) => {
              const isActive = activeThread?.key === thread.key;

              const lastMessage =
                thread.messages[thread.messages.length - 1];

              return (
                <div
                  key={thread.key}
                  onClick={() => setSelectedThreadKey(thread.key)}
                  className={`inbox-thread-card ${
                    isActive ? "active" : ""
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();
                      setSelectedThreadKey(thread.key);
                    }
                  }}
                >
                  <div className="thread-card-top">
                    <span className="thread-property-name">
                      <Building size={14} />
                      {thread.propertyName}
                    </span>

                    <span className="thread-timestamp">
                      {new Date(
                        thread.latestTimestamp
                      ).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>

                  <p className="thread-preview-text">
                    {lastMessage?.message_text}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="inbox-chat-view">
        {activeThread ? (
          <>
            <div className="chat-header-bar">
              <div>
                <h3>{activeThread.propertyName}</h3>

                <span className="chat-partner-id">
                  <User size={13} />
                  Guest ID: {activeThread.partnerId}
                </span>
              </div>
            </div>

            <div
              className="chat-messages-scroll"
              ref={chatScrollRef}
            >
              {activeThread.messages.map((message) => {
                const isSentByMe =
                  normalizeId(message.sender_id) ===
                  normalizeId(currentUser.id);

                return (
                  <div
                    key={message.id}
                    className={`chat-bubble-wrapper ${
                      isSentByMe ? "sent" : "received"
                    }`}
                  >
                    <div
                      className={`chat-bubble ${
                        isSentByMe ? "sent" : "received"
                      }`}
                    >
                      <p className="chat-bubble-text">
                        {message.message_text}
                      </p>

                      <span className="chat-bubble-time">
                        <Clock size={11} />
                        {new Date(
                          message.created_at
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="chat-input-bar"
            >
              <input
                type="text"
                placeholder="Type your message..."
                value={replyText}
                onChange={(event) =>
                  setReplyText(event.target.value)
                }
                className="chat-input-field"
                disabled={sending}
              />

              <button
                type="submit"
                disabled={sending || !replyText.trim()}
                className="btn-send-message"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="inbox-placeholder">
            <MessageSquare
              size={40}
              className="placeholder-icon"
            />
            <p>
              Select a conversation thread to view guest messages.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
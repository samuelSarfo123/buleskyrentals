import React, { useState, useEffect, useRef } from "react";
import { Send, X, Clock } from "lucide-react";
import { supabase } from "../config/supabaseClient";

export default function ContactHostChatModal({ property, currentUser, onClose }) {
  
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(true);
  const chatScrollRef = useRef(null);

  // 1. Always declare targetHostId top-level
  const targetHostId =
    property?.host_id || property?.user_id || property?.hostId;

  // 2. Fetch Chat History
  const fetchChatHistory = async () => {
    if (!currentUser?.id || !property?.id || !targetHostId) {
      setLoadingChat(false);
      return;
    }

    try {
      setLoadingChat(true);
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("property_id", String(property.id))
        .or(
          `and(sender_id.eq.${currentUser.id},recipient_id.eq.${targetHostId}),and(sender_id.eq.${targetHostId},recipient_id.eq.${currentUser.id})`
        )
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (data) {
        setMessages(data);
      }
    } catch (err) {
      console.error("Error fetching chat history:", err.message);
    } finally {
      setLoadingChat(false);
    }
  };

  // 3. Realtime Subscription & Initial Load
  useEffect(() => {
    fetchChatHistory();

    if (!property?.id || !currentUser?.id) return;

    const channel = supabase
      .channel(`property-chat-${property.id}-${currentUser.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `property_id=eq.${property.id}`,
        },
        (payload) => {
          const newMsg = payload.new;
          const myId = String(currentUser.id).trim().toLowerCase();
          const hostId = String(targetHostId).trim().toLowerCase();
          const sId = String(newMsg.sender_id).trim().toLowerCase();
          const rId = String(newMsg.recipient_id).trim().toLowerCase();

          const isForThisChat =
            (sId === myId && rId === hostId) || (sId === hostId && rId === myId);

          if (isForThisChat) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === newMsg.id)) return prev;
              return [...prev, newMsg];
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [property?.id, currentUser?.id, targetHostId]);

  // 4. Auto-scroll on new messages
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 5. Send Message Handler
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || sending) return;

    if (String(currentUser.id) === String(targetHostId)) {
    alert("You are logged in as this property's host. Please use a guest account to test guest-to-host messaging.");
    return;
  }
   
    

    if (!targetHostId) {
      alert("This property does not have an assigned host.");
      return;
    }

  

    try {
      setSending(true);

      const payload = {
        sender_id: String(currentUser.id),
        recipient_id: String(targetHostId),
        property_id: String(property.id),
        booking_id: null,
        message_text: messageText.trim(),
        is_read: false,
      };

      const { data, error } = await supabase
        .from("messages")
        .insert([payload])
        .select();

      if (error) throw error;

      if (data && data[0]) {
        setMessages((prev) => {
          if (prev.some((msg) => msg.id === data[0].id)) return prev;
          return [...prev, data[0]];
        });
        setMessageText("");
      }
    } catch (err) {
      console.error("Failed to send message:", err.message);
      alert(`Error sending message: ${err.message}`);
    } finally {
      setSending(false);
    }
  };

  // Normalize IDs for comparison
  const currentUserId = String(currentUser?.id || "").trim().toLowerCase();

  return (
    <div className="contact-modal-backdrop" onClick={onClose}>
      <div
        className="contact-modal-card chat-modal-version"
        onClick={(e) => e.stopPropagation()}
        style={{
          display: "flex",
          flexDirection: "column",
          maxHeight: "85vh",
          overflow: "hidden",
        }}
      >
        <div className="contact-modal-header">
          <div>
            <h3>Chat with Host</h3>
            <p className="modal-subtitle">
              Inquiring about {property?.name || property?.title || "Property"}
            </p>
          </div>
          <button onClick={onClose} type="button" className="btn-modal-close">
            <X size={20} />
          </button>
        </div>

        {/* Message Area */}
        <div
          className="chat-modal-messages-scroll"
          ref={chatScrollRef}
          style={{ flex: 1, overflowY: "auto", padding: "1rem" }}
        >
          {loadingChat ? (
            <p className="chat-modal-placeholder">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="chat-modal-placeholder">
              No previous messages. Ask the host anything about check-in, house rules, or amenities!
            </p>
          ) : (
            messages.map((msg) => {
              // Direct ID check inside loop
              const senderId = String(msg.sender_id || "").trim().toLowerCase();
              const isSentByMe = Boolean(currentUserId && senderId === currentUserId);

              return (
                <div
                  key={msg.id || Math.random()}
                  style={{
                    display: "flex",
                    width: "100%",
                    justifyContent: isSentByMe ? "flex-end" : "flex-start",
                    marginBottom: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "75%",
                      padding: "0.65rem 0.9rem",
                      borderRadius: "0.875rem",
                      backgroundColor: isSentByMe ? "#0284c7" : "#e2e8f0",
                      color: isSentByMe ? "#ffffff" : "#0f172a",
                    }}
                  >
                    <p style={{ margin: 0, wordBreak: "break-word" }}>
                      {msg.message_text}
                    </p>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.2rem",
                        justifyContent: "flex-end",
                        fontSize: "0.65rem",
                        marginTop: "0.3rem",
                        opacity: 0.75,
                      }}
                    >
                      <Clock size={10} />
                      {msg.created_at
                        ? new Date(msg.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Just now"}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSendMessage}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1rem",
            borderTop: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
          }}
        >
          <input
            id="guest-chat-input"
            name="guestChatMessage"
            type="text"
            placeholder="Type your message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            autoComplete="off"
            disabled={sending}
            style={{
              flex: 1,
              padding: "0.6rem 0.85rem",
              borderRadius: "0.5rem",
              border: "1px solid #cbd5e1",
              fontSize: "0.9rem",
              outline: "none",
            }}
          />
          <button
            type="submit"
            disabled={sending || !messageText.trim()}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0.6rem 0.85rem",
              borderRadius: "0.5rem",
              backgroundColor: "#0284c7",
              color: "#ffffff",
              border: "none",
              cursor: sending || !messageText.trim() ? "not-allowed" : "pointer",
              opacity: sending || !messageText.trim() ? 0.6 : 1,
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
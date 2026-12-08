import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { Star, MessageCircle, Send } from "lucide-react";
import { supabase } from "../../config/supabaseClient";

export default function HostReviews(props) {
  const outletContext = useOutletContext() || {};
  
  // Read reviews from props or context if pre-loaded
  const contextReviews = props.reviews || outletContext.reviews;
  const hostId = props.hostId || outletContext.hostId;
  const showToast = props.showToast || outletContext.showToast;

  const [reviews, setReviews] = useState(contextReviews || []);
  const [loading, setLoading] = useState(!contextReviews);
  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Sync state if parent context updates
  useEffect(() => {
    if (contextReviews) {
      setReviews(contextReviews);
      setLoading(false);
    }
  }, [contextReviews]);

  useEffect(() => {
    async function initHostReviews() {
      if (contextReviews && contextReviews.length > 0) return;

      try {
        setLoading(true);

        let activeHostId = hostId;
        if (!activeHostId) {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) activeHostId = user.id;
        }

        if (activeHostId) {
          await fetchHostReviews(activeHostId);
        }
      } catch (err) {
        console.error("Initialization error:", err.message);
      } finally {
        setLoading(false);
      }
    }

    initHostReviews();
  }, [hostId, contextReviews]);

const fetchHostReviews = async (currentHostId) => {
    try {
      // 1. Fetch properties owned by this host
      const { data: hostProperties } = await supabase
        .from("properties")
        .select("id, name, title, host_id")
        .eq("host_id", String(currentHostId));

      const activeProps = hostProperties || [];

      // If this host has no properties listed, set reviews to empty and stop
      if (activeProps.length === 0) {
        setReviews([]);
        return;
      }

      const propertyMap = {};
      const propertyIds = activeProps.map((p) => {
        const cleanId = String(p.id).trim();
        propertyMap[cleanId] = p.name || p.title || `Property #${p.id}`;
        return cleanId;
      });

      // 2. Fetch reviews matching the host's property IDs
      const { data: reviewsData, error: reviewsError } = await supabase
        .from("reviews")
        .select("*")
        .in("property_id", propertyIds)
        .order("created_at", { ascending: false });

      if (reviewsError) throw reviewsError;

      const formattedReviews = (reviewsData || []).map((rev) => ({
        ...rev,
        propertyName:
          propertyMap[String(rev.property_id).trim()] ||
          rev.property_name ||
          `Property #${rev.property_id}`,
      }));

      setReviews(formattedReviews);
    } catch (err) {
      console.error("Error fetching host reviews:", err.message);
    }
  };

  // Submit host reply handler
  const handleSendReply = async (reviewId) => {
    if (!replyText.trim() || submitting) return;

    try {
      setSubmitting(true);

      const { error } = await supabase
        .from("reviews")
        .update({ host_reply: replyText.trim() })
        .eq("id", reviewId);

      if (error) throw error;

      // Update local state instantly
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, host_reply: replyText.trim() } : r
        )
      );

      setReplyText("");
      setReplyingId(null);
      if (showToast) showToast("Reply posted successfully!", "success");
    } catch (err) {
      console.error("Failed to post reply:", err.message);
      if (showToast) showToast(`Error: ${err.message}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="host-reviews-loading">Loading reviews...</div>;
  }

  return (
    <div className="host-reviews-container">
      <h2 className="host-reviews-title">Guest Feedback & Reviews</h2>

      <div className="host-reviews-list">
        {reviews.length === 0 ? (
          <p className="host-reviews-empty">No guest reviews submitted yet.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="host-review-card">
              {/* Header */}
              <div className="host-review-header">
                <span className="host-review-property">
                  {r.propertyName || r.properties?.title || `Property #${r.property_id}`}
                </span>
                <div className="host-review-rating">
                  <Star className="rating-star-icon" size={14} />
                  <span>{r.rating} / 5</span>
                </div>
              </div>

              {/* Guest Comment */}
              <p className="host-review-comment">{r.comment}</p>

              {/* Host Reply Section */}
              {r.host_reply ? (
                <div className="host-reply-box">
                  <strong>Your Reply:</strong>
                  <p>{r.host_reply}</p>
                </div>
              ) : replyingId === r.id ? (
                /* Reply Input Form */
                <div className="host-reply-form">
                  <textarea
                    rows="2"
                    placeholder="Write a response to this guest..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="host-reply-textarea"
                  />
                  <div className="host-reply-actions">
                    <button
                      type="button"
                      onClick={() => setReplyingId(null)}
                      className="btn-reply-cancel"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendReply(r.id)}
                      disabled={submitting || !replyText.trim()}
                      className="btn-reply-submit"
                    >
                      <Send size={14} />
                      <span>{submitting ? "Posting..." : "Post Reply"}</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Toggle Reply Button */
                <button
                  type="button"
                  onClick={() => {
                    setReplyingId(r.id);
                    setReplyText("");
                  }}
                  className="btn-toggle-reply"
                >
                  <MessageCircle size={14} />
                  <span>Reply to Guest</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";

export default function PropertyReviews({ propertyId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch reviews on mount or propertyId change
  useEffect(() => {
    async function fetchReviews() {
      setLoading(true);

      try {
        const { data, error } = await supabase
          .from("reviews")
          .select("*")
          .eq("property_id", propertyId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        setReviews(data || []);
      } catch (error) {
        console.error("Error fetching reviews:", error.message);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    }

    if (propertyId) {
      fetchReviews();
    } else {
      setReviews([]);
      setLoading(false);
    }
  },  [propertyId]);

  // Submit new review
 async function handleSubmitReview(e) {
    e.preventDefault();

    if (!userName.trim() || !comment.trim()) {
      return alert("Please fill out all fields.");
    }

    setSubmitting(true);

    try {
      const { data, error } = await supabase
        .from("reviews")
        .insert([
          {
            property_id: propertyId,
            user_name: userName.trim(),
            rating: Number(rating),
            comment: comment.trim(),
          },
        ])
        .select();

      if (error) throw error;

      if (data?.length > 0) {
        setReviews((prev) => [data[0], ...prev]);
        setUserName("");
        setComment("");
        setRating(5);
      }
    } catch (error) {
      console.error("Error posting review:", error.message);
      alert("Failed to post review.");
    } finally {
      setSubmitting(false);
    }
  }


  // Calculate average rating
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  return (
<section className="stay-reviews__container">
      {/* Header and rating statistics */}
      <div className="stay-reviews__header">
        <div>
          <h2 className="stay-reviews__title">Guest Reviews</h2>
          <p className="stay-reviews__subtitle">
            See what previous guests thought about their stay
          </p>
        </div>

        <div className="stay-reviews__score-badge">
          <span className="stay-reviews__score-number">★ {avgRating}</span>
          <span className="stay-reviews__score-text">
            ({reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      {/* Guest review form */}
      <div className="stay-reviews__card">
        <h3 className="stay-reviews__form-title">Leave a Review</h3>

        <form onSubmit={handleSubmitReview} className="stay-reviews__form">
          <div className="stay-reviews__form-group">
            <input
              type="text"
              aria-label="Your full name"
              autoComplete="name"
              placeholder="Your Full Name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="stay-reviews__input"
              required
            />

            <select aria-label="Your rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="stay-reviews__select"
            >
              <option value={5}>⭐⭐⭐⭐⭐ (5 / 5)</option>
              <option value={4}>⭐⭐⭐⭐ (4 / 5)</option>
              <option value={3}>⭐⭐⭐ (3 / 5)</option>
              <option value={2}>⭐⭐ (2 / 5)</option>
              <option value={1}>⭐ (1 / 5)</option>
            </select>
          </div>

          <textarea aria-label="Your review"
            placeholder="Share your experience with this property..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="stay-reviews__textarea"
            rows={4}
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="stay-reviews__submit-btn"
          >
            {submitting ? "Posting Review..." : "Submit Review"}
          </button>
        </form>
      </div>

      {/* Guest reviews and host responses */}
      <div className="stay-reviews__reviews-list">
        {loading ? (
          <p className="stay-reviews__status-text">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="stay-reviews__status-text">
            No reviews yet. Be the first guest to leave a review!
          </p>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="stay-reviews__review-card">
              <div className="stay-reviews__review-header">
                <div className="stay-reviews__avatar">
                  {rev.user_name
                    ? rev.user_name.charAt(0).toUpperCase()
                    : "G"}
                </div>

                <div>
                  <h4 className="stay-reviews__user-name">
                    {rev.user_name || "Guest"}
                  </h4>

                  <span className="stay-reviews__date">
                    {rev.created_at
                      ? new Date(rev.created_at).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )
                      : ""}
                  </span>
                </div>

                <div className="stay-reviews__stars">
                  {"★".repeat(Math.max(0, Math.min(5, Math.floor(Number(rev.rating) || 0))))}
                </div>
              </div>

              {/* Original guest comment */}
              <p className="stay-reviews__comment">{rev.comment}</p>

              {/* Host response: only shown when the host has replied */}
              {rev.host_reply?.trim() && (
                <div className="stay-reviews__host-reply">
                  <div className="stay-reviews__host-reply-heading">
                    <span className="stay-reviews__host-reply-icon">↳</span>
                    <strong>Host response</strong>
                  </div>

                  <p className="stay-reviews__host-reply-text">{rev.host_reply}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  )
};
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { crmService } from '../../services/crmService';

export default function GuestReviewPage() {
  const { token } = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await crmService.getPublicReviewRequest(token);
        if (res.success) {
          setDetails(res.data);
          if (res.data.status === 'completed') {
            setSubmitted(true);
            setRating(res.data.rating || 5);
          }
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || 'This review link is invalid or expired.');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await crmService.submitPublicReview(token, {
        rating,
        comment: comment.trim() || undefined,
      });
      if (res.success) {
        setSubmitted(true);
        toast.success('Thank you for your feedback!');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Couldn't submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-neutral-light/40">
      <div className="w-full max-w-lg rounded-[32px] bg-white border border-neutral-border/40 shadow-sm p-8 sm:p-10">
        {loading ? (
          <p className="text-center text-sm font-bold text-gray-400 py-10">Loading review invitation...</p>
        ) : error ? (
          <div className="text-center space-y-4 py-6">
            <AlertCircle size={44} className="mx-auto text-rose-500" />
            <h1 className="text-xl font-black text-[#111827]">Link Unavailable</h1>
            <p className="text-sm text-gray-500">{error}</p>
            <Link
              to="/"
              className="inline-block mt-2 px-6 py-3 rounded-2xl bg-[#14532D] text-white text-xs font-black uppercase tracking-wider"
            >
              Back to Home
            </Link>
          </div>
        ) : submitted ? (
          <div className="text-center space-y-4 py-6">
            <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
            <h1 className="text-2xl font-black text-[#111827]">Thank You!</h1>
            <p className="text-sm text-gray-500">
              We truly appreciate your {rating}-star rating and look forward to welcoming you again at Itahari Namuna Hotel.
            </p>
            <Link
              to="/"
              className="inline-block mt-2 px-6 py-3 rounded-2xl bg-[#14532D] text-white text-xs font-black uppercase tracking-wider"
            >
              Visit Homepage
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-[#14532D]">
                Itahari Namuna Hotel
              </p>
              <h1 className="text-2xl font-black text-[#111827] mt-1">
                How was your stay{details?.guest?.firstName ? `, ${details.guest.firstName}` : ''}?
              </h1>
              {details?.booking && (
                <p className="text-xs text-gray-500 mt-1">
                  Booking {details.booking.bookingNumber} · {details.booking.roomName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
                Your Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-2 rounded-xl hover:bg-amber-50 transition-colors"
                  >
                    <Star
                      size={28}
                      className={star <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
                Comments (optional)
              </label>
              <textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us what stood out during your stay..."
                className="w-full rounded-2xl border border-neutral-border/50 p-4 text-sm font-medium focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-2xl bg-[#14532D] text-white text-xs font-black uppercase tracking-wider hover:bg-[#1F7A3A] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

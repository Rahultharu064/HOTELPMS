import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Star,
  Quote,
  MessageSquare,
  Plus,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import { Autoplay, Pagination, Navigation, Keyboard, A11y } from 'swiper/modules';
// @ts-ignore
import 'swiper/css';
// @ts-ignore
import 'swiper/css/pagination';
import { motion } from 'framer-motion';
import { reviewService, type Review } from '../../../../services/reviewService';
import { Button } from '../../../ui/Button';
import { SubmitReviewModal } from './SubmitReviewModal';
import { ApiStatus } from '../../../ui/ApiStatus';
import { SectionHeading } from '../layout/SectionHeading';

const ReviewsSection: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await reviewService.getAllReviews({ status: 'approved', limit: 12 });
      if (res.success) {
        setReviews(res.data.reviews);
      }
    } catch (err: unknown) {
      console.error('Failed to fetch reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const toggleAutoplay = () => {
    const swiper = swiperRef.current;
    if (!swiper?.autoplay) return;
    if (isPlaying) {
      swiper.autoplay.stop();
      setIsPlaying(false);
    } else {
      swiper.autoplay.start();
      setIsPlaying(true);
    }
  };

  return (
    <section ref={sectionRef} className="section-padding bg-white relative overflow-hidden">
      <SubmitReviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Dynamic Background decor */}
      <div className="absolute top-0 right-0 w-150 h-150 bg-primary-gold/5 rounded-full blur-[130px] -mr-80 -mt-80 opacity-60 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-150 h-150 bg-primary-green/5 rounded-full blur-[130px] -ml-80 -mb-80 opacity-60 pointer-events-none" />

      <div className="container-custom relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <SectionHeading
            badge="Guest Experiences"
            badgeIcon={MessageSquare}
            title={
              <>
                Voices of <span className="italic text-primary-green">Excellence</span>
              </>
            }
            subtitle="Authentic stories from travelers who chose us — every review reflects the warmth, care, and luxury that define our hospitality."
            accent="green"
          />

          {reviews.length > 1 && !loading && !error && (
            <div className="flex items-center gap-2.5 self-start md:self-end pb-2">
              <button
                type="button"
                onClick={toggleAutoplay}
                aria-label={isPlaying ? 'Pause testimonial slider' : 'Play testimonial slider'}
                title={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
                className="h-11 px-4 rounded-full border border-[#E8E6DF] bg-white text-primary-dark hover:border-primary-green/40 hover:bg-primary-green/5 transition-all flex items-center gap-2 text-xs font-bold shadow-sm cursor-pointer"
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span className="hidden sm:inline">{isPlaying ? 'Auto' : 'Paused'}</span>
              </button>
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Previous testimonial"
                className="w-11 h-11 rounded-full border border-[#E8E6DF] bg-white text-primary-dark hover:bg-primary-green hover:text-white hover:border-primary-green transition-all flex items-center justify-center shadow-sm cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next testimonial"
                className="w-11 h-11 rounded-full border border-[#E8E6DF] bg-white text-primary-dark hover:bg-primary-green hover:text-white hover:border-primary-green transition-all flex items-center justify-center shadow-sm cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <ApiStatus status="loading" skeletonCount={3} skeletonVariant="card" />
        ) : error ? (
          <ApiStatus status="error" errorMessage={error} onRetry={fetchReviews} />
        ) : reviews.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            viewport={{ once: true }}
            className="relative"
          >
            <Swiper
              modules={[Autoplay, Pagination, Navigation, Keyboard, A11y]}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={(swiper) => {
                setActiveIndex(swiper.realIndex);
              }}
              spaceBetween={28}
              slidesPerView={1}
              speed={750}
              loop={reviews.length > 3}
              grabCursor
              keyboard={{ enabled: true }}
              autoplay={{
                delay: 3800,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              pagination={{
                clickable: true,
                dynamicBullets: reviews.length > 5,
              }}
              breakpoints={{
                640: { slidesPerView: 2, spaceBetween: 24 },
                1024: { slidesPerView: 3, spaceBetween: 28 },
              }}
              className="testimonials-swiper pb-14 pt-2"
            >
              {reviews.map((rev, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <SwiperSlide key={rev.id} className="h-auto">
                    <motion.div
                      whileHover={{ y: -6 }}
                      transition={{ duration: 0.25 }}
                      className={`group flex h-full min-h-[290px] flex-col rounded-[28px] border bg-white p-7 transition-all duration-500 sm:p-8 ${
                        isActive
                          ? 'border-primary-green/25 shadow-[0_16px_42px_rgba(30,77,56,0.12)]'
                          : 'border-[#E8E6DF] shadow-[0_10px_35px_rgba(30,77,56,0.06)] hover:border-primary-green/20 hover:shadow-[0_18px_42px_rgba(30,77,56,0.12)]'
                      }`}
                    >
                      <div className="mb-6 flex items-center justify-between">
                        <Quote
                          size={28}
                          className="text-primary-green/25 transition-transform duration-300 group-hover:scale-110"
                          fill="currentColor"
                        />
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              size={13}
                              className={
                                starIdx < rev.rating
                                  ? 'text-primary-gold fill-primary-gold'
                                  : 'text-neutral-border'
                              }
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-neutral-text-secondary text-[14px] leading-relaxed mb-6 font-medium italic opacity-90 flex-1">
                        "{rev.comment || 'A wonderful experience!'}"
                      </p>

                      {rev.proofImage && (
                        <div className="mb-6 group/img relative overflow-hidden rounded-2xl border border-neutral-border/30">
                          <img
                            src={rev.proofImage}
                            alt="Review Proof"
                            className="w-full h-32 object-cover transition-transform duration-500 group-hover/img:scale-110 cursor-pointer"
                            onClick={() => window.open(rev.proofImage, '_blank')}
                          />
                          <div className="absolute top-2 right-2 bg-primary-dark/80 backdrop-blur-md text-white text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity">
                            Click to expand
                          </div>
                          {rev.rating <= 3 && (
                            <div className="absolute top-2 left-2 bg-red-500 text-white text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded-full shadow-lg">
                              Evidence Provided
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center gap-4 pt-6 border-t border-neutral-border/30">
                        <div className="relative shrink-0">
                          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-md bg-primary-green/10 flex items-center justify-center text-primary-green font-bold text-lg">
                            {rev.guest?.firstName?.charAt(0) || 'G'}
                            {rev.guest?.lastName?.charAt(0) || ''}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-primary-dark text-sm tracking-tight truncate">
                            {rev.guest?.firstName} {rev.guest?.lastName}
                          </h4>
                          <p className="text-neutral-text-secondary text-[10px] uppercase tracking-widest font-extrabold mt-0.5 truncate">
                            {rev.roomType?.name || 'Valued Guest'}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </motion.div>
        ) : (
          <ApiStatus
            status="empty"
            emptyTitle="No Reviews Yet"
            emptyDescription="Be the first to share your experience with us!"
            emptyEmoji="💬"
          />
        )}

        <div className="mt-10 text-center">
          <Button
            onClick={() => setIsModalOpen(true)}
            variant="secondary"
            className="rounded-full px-8 h-12 font-bold shadow-lg shadow-primary-dark/10"
          >
            <Plus className="h-4 w-4 mr-2" /> Share Your Experience
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;

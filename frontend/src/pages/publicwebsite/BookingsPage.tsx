import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../../components/ui/Button";
import { Check, Download, Calendar, Users, CreditCard, ShieldCheck, Mail, Phone, Globe, MessageSquare, Info, Upload, Loader2, Ticket, Tag, X, Clock, AlertCircle, Sparkles } from "lucide-react";
import { BookingPageSkeleton } from "../../components/ui/skeletons/PageSkeletons";
import { roomService } from "../../services/roomService";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { couponService } from "../../services/couponService";
import { rateService } from "../../services/rateService";
import type { CouponValidationResult } from "../../services/couponService";
import type { RatePlan, StayQuote } from "../../services/rateService";
import type { Room } from "../../services/roomService";
import { toast } from "react-hot-toast";
import { useCurrency } from "../../context/CurrencyContext";

const steps = ["Guest Details", "Stay Details", "Payment", "Confirmation"];

const ScrollReveal = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
  >
    {children}
  </motion.div>
);

import { getImageUrl } from "../../services/api";


export const BookingsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { format } = useCurrency();
  const roomParam = searchParams.get('room');
  
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);

  // Rate plans, server quote, inventory hold & idempotency
  const [ratePlans, setRatePlans] = useState<RatePlan[]>([]);
  const [selectedRatePlanId, setSelectedRatePlanId] = useState<number | null>(null);
  const [earlyCheckInRequested, setEarlyCheckInRequested] = useState(false);
  const [lateCheckOutRequested, setLateCheckOutRequested] = useState(false);
  const [serverQuote, setServerQuote] = useState<StayQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string>('');
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [holdToken, setHoldToken] = useState<string | null>(null);
  const [holdExpiresAt, setHoldExpiresAt] = useState<number | null>(null);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState<number>(0);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? `bk-${crypto.randomUUID()}`
      : `bk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    nationality: 'Nepal',
    idType: 'national_id',
    idNumber: '',
    idProofImage: '',
    checkIn: '',
    checkOut: '',
    adults: 1,
    children: 0,
    specialRequests: '',
    paymentMethod: 'esewa' as 'esewa' | 'khalti' | 'cash'
  });

  // Fallback local calculation while server quote loads, overridden by authoritative serverQuote
  const calculation = useMemo(() => {
    if (serverQuote) {
      return {
        nights: serverQuote.nights,
        roomTotal: serverQuote.baseRoomTotal,
        extraPersonCharge: serverQuote.extraPersonCharge,
        earlyCheckInFee: serverQuote.earlyCheckInFee,
        lateCheckOutFee: serverQuote.lateCheckOutFee,
        tax: serverQuote.taxAmount,
        serviceFee: serverQuote.serviceChargeAmount,
        grandTotal: serverQuote.preDiscountTotal,
      };
    }
    if (!selectedRoom || !formData.checkIn || !formData.checkOut) {
      return {
        nights: 1,
        roomTotal: 0,
        extraPersonCharge: 0,
        earlyCheckInFee: 0,
        lateCheckOutFee: 0,
        tax: 0,
        serviceFee: 0,
        grandTotal: 0,
      };
    }
    const start = new Date(formData.checkIn);
    const end = new Date(formData.checkOut);
    const diff = end.getTime() - start.getTime();
    const nights = Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    const basePrice = Number(selectedRoom.basePrice);
    const roomTotal = basePrice * nights;
    const serviceFee = Math.round(roomTotal * 0.1);
    const tax = Math.round(roomTotal * 0.13);
    const grandTotal = roomTotal + serviceFee + tax;
    return {
      nights,
      roomTotal,
      extraPersonCharge: 0,
      earlyCheckInFee: 0,
      lateCheckOutFee: 0,
      tax,
      serviceFee,
      grandTotal,
    };
  }, [serverQuote, selectedRoom, formData.checkIn, formData.checkOut]);

  // Promo code state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResult | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const discount = serverQuote ? serverQuote.discountAmount : (appliedCoupon?.discountAmount || 0);
  const finalTotal = serverQuote ? serverQuote.grandTotal : Math.max(0, calculation.grandTotal - discount);

  // A stale discount must never carry over to different stay details.
  useEffect(() => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  }, [selectedRoom?.id, formData.checkIn, formData.checkOut, selectedRatePlanId]);

  // Load public rate plans for the selected room type
  useEffect(() => {
    if (!selectedRoom?.roomTypeId) return;
    rateService
      .listPublicRatePlans(selectedRoom.roomTypeId)
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setRatePlans(res.data);
          const def = res.data.find((p) => p.isDefault) || res.data[0];
          if (def && !selectedRatePlanId) {
            setSelectedRatePlanId(def.id);
          }
        }
      })
      .catch(() => {});
  }, [selectedRoom?.roomTypeId]);

  // Authoritative server-side quote whenever stay parameters change
  useEffect(() => {
    if (!selectedRoom || !formData.checkIn || !formData.checkOut) {
      setServerQuote(null);
      setQuoteError('');
      return;
    }
    const start = new Date(formData.checkIn);
    const end = new Date(formData.checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      setServerQuote(null);
      return;
    }

    const timer = setTimeout(async () => {
      setQuoteLoading(true);
      setQuoteError('');
      try {
        const res = await rateService.quoteStay({
          roomId: selectedRoom.id,
          checkIn: start.toISOString(),
          checkOut: end.toISOString(),
          adults: Number(formData.adults),
          children: Number(formData.children),
          ratePlanId: selectedRatePlanId,
          earlyCheckInRequested,
          lateCheckOutRequested,
          couponCode: appliedCoupon?.code,
          includeTaxesAndFees: true,
        });
        if (res.success) {
          setServerQuote(res.data);
        }
      } catch (err: any) {
        setServerQuote(null);
        setQuoteError(err?.response?.data?.message || 'Selected dates or occupancy are not eligible');
      } finally {
        setQuoteLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [
    selectedRoom?.id,
    formData.checkIn,
    formData.checkOut,
    formData.adults,
    formData.children,
    selectedRatePlanId,
    earlyCheckInRequested,
    lateCheckOutRequested,
    appliedCoupon?.code,
  ]);

  // Live countdown for temporary checkout inventory hold
  useEffect(() => {
    if (!holdExpiresAt) {
      setHoldSecondsLeft(0);
      return;
    }
    const tick = () => {
      const diff = Math.max(0, Math.floor((holdExpiresAt - Date.now()) / 1000));
      setHoldSecondsLeft(diff);
      if (diff === 0 && holdToken) {
        setHoldToken(null);
        setHoldExpiresAt(null);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [holdExpiresAt, holdToken]);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) {
      setCouponError('Please enter a promo code');
      return;
    }
    if (!selectedRoom || !formData.checkIn || !formData.checkOut) {
      setCouponError('Please pick your stay dates first');
      return;
    }

    setCouponLoading(true);
    setCouponError('');
    try {
      const amount = calculation.roomTotal + calculation.serviceFee + calculation.tax;
      const res = await couponService.validateCoupon(code, amount);
      if (res.success) {
        setAppliedCoupon(res.data);
        toast.success(`Promo code applied — you saved ${format(res.data.discountAmount)}`);
      }
    } catch (error: any) {
      setAppliedCoupon(null);
      setCouponError(error?.response?.data?.message || error?.message || 'This promo code is not valid');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  useEffect(() => {
    const fetchRoom = async () => {
      if (roomParam) {
        try {
          setLoadingRoom(true);
          const res = await roomService.getRoomById(Number(roomParam));
          if (res.success) {
            setSelectedRoom(res.data);
          }
        } catch (error) {
          toast.error("Failed to load room details");
        } finally {
          setLoadingRoom(false);
        }
      } else {
        setLoadingRoom(false);
      }
    };
    fetchRoom();
  }, [roomParam]);

  useEffect(() => {
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    if (checkIn || checkOut) {
      setFormData(prev => ({
        ...prev,
        checkIn: checkIn || prev.checkIn,
        checkOut: checkOut || prev.checkOut
      }));
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be under 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, idProofImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = () => {
    if (step === 0) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
        toast.error("Please fill in all traveler details");
        return false;
      }
      if (!formData.idType || !formData.idNumber) {
         toast.error("Government ID details are required for security");
         return false;
      }
      if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
        toast.error("Please enter a valid email");
        return false;
      }
    } else if (step === 1) {
      if (!formData.checkIn || !formData.checkOut) {
        toast.error("Please select stay dates");
        return false;
      }
      const start = new Date(formData.checkIn);
      const end = new Date(formData.checkOut);
      if (start < new Date(new Date().setHours(0,0,0,0))) {
        toast.error("Check-in cannot be in the past");
        return false;
      }
      if (end <= start) {
        toast.error("Check-out must be after check-in");
        return false;
      }
      if (quoteError) {
        toast.error(quoteError);
        return false;
      }
    }
    return true;
  };

  const handleNext = async () => {
    if (!validateStep()) return;

    // Step 1 -> Step 2 (Payment): lock room with a temporary 10-minute checkout inventory hold
    if (step === 1 && selectedRoom) {
      try {
        setIsSubmitting(true);
        const holdRes = await rateService.createHold({
          roomId: selectedRoom.id,
          ratePlanId: selectedRatePlanId,
          checkIn: new Date(formData.checkIn).toISOString(),
          checkOut: new Date(formData.checkOut).toISOString(),
          adults: Number(formData.adults),
          children: Number(formData.children),
          guestEmail: formData.email,
          existingHoldToken: holdToken || undefined,
          ttlMinutes: 10,
        });
        if (holdRes.success) {
          setHoldToken(holdRes.data.hold.holdToken);
          setHoldExpiresAt(new Date(holdRes.data.hold.expiresAt).getTime());
          setServerQuote(holdRes.data.quote);
          // Fresh idempotency key for this checkout hold
          setIdempotencyKey(
            typeof crypto !== 'undefined' && crypto.randomUUID
              ? `bk-${crypto.randomUUID()}`
              : `bk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
          );
          toast.success("Room reserved for 10 minutes while you complete payment");
        }
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Room is no longer available for these dates");
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    setStep(s => Math.min(s + 1, 3));
    window.scrollTo(0, 0);
  };

  const handlePrev = () => {
    if (step === 2 && holdToken) {
      rateService.releaseHold(holdToken).catch(() => {});
      setHoldToken(null);
      setHoldExpiresAt(null);
    }
    setStep(s => Math.max(s - 1, 0));
  };

  const handleConfirmBooking = async () => {
    if (!selectedRoom) return;
    
    try {
      setIsSubmitting(true);
      const payload = {
        idempotencyKey,
        holdToken: holdToken || undefined,
        ratePlanId: selectedRatePlanId,
        earlyCheckInRequested,
        lateCheckOutRequested,
        guestDetails: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          nationality: formData.nationality,
          idType: formData.idType,
          idNumber: formData.idNumber,
          idProofImage: formData.idProofImage,
        },
        roomId: selectedRoom.id,
        checkIn: new Date(formData.checkIn).toISOString(),
        checkOut: new Date(formData.checkOut).toISOString(),
        adults: Number(formData.adults),
        children: Number(formData.children),
        specialRequests: formData.specialRequests,
        couponCode: appliedCoupon?.code,
        payment: {
          amount: finalTotal,
          method: formData.paymentMethod,
          transactionId: formData.paymentMethod === 'cash' ? "CASH-" + Date.now() : undefined
        }
      };

      const res = await bookingService.createBooking(payload);
      if (res.success) {
        const booking = res.data;
        
        // Handle Online Payment Initiation
        if (formData.paymentMethod === 'esewa' || formData.paymentMethod === 'khalti') {
          try {
             toast.loading(`Initiating ${formData.paymentMethod} Payment...`, { id: 'payment-progress' });
             const paymentRes = await paymentService.initiatePayment({
               bookingId: booking.id,
               amount: finalTotal,
               method: formData.paymentMethod,
               returnUrl: window.location.origin
             });

             if (paymentRes.success) {
                const { method, paymentPayload } = paymentRes.data;

                if (method === 'esewa') {
                   // Redirect to eSewa
                   toast.success("Redirecting to eSewa...", { id: 'payment-progress' });
                   
                    const form = document.createElement("form");
                    form.setAttribute("method", "POST");
                    form.setAttribute("action", paymentPayload.url);

                    for (const key in paymentPayload) {
                      if (key !== 'url') {
                        const input = document.createElement("input");
                        input.setAttribute("type", "hidden");
                        input.setAttribute("name", key);
                        input.setAttribute("value", paymentPayload[key]);
                        form.appendChild(input);
                      }
                    }

                    document.body.appendChild(form);
                    form.submit();
                    return; // Stop here as we are redirecting
                } else if (method === 'khalti') {
                   toast.success("Redirecting to Khalti Secure Checkout...", { id: 'payment-progress' });
                   window.location.href = paymentPayload.url;
                   return;
                }
             }
          } catch (pErr) {
             toast.error("Payment initiation failed, but booking created as pending. Contact front desk.", { id: 'payment-progress' });
             setBookingResult(booking);
             setStep(3);
          }
        } else {
          setBookingResult(booking);
          setStep(3);
          toast.success("Booking confirmed successfully!");
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Booking failed. Please check availability and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingRoom) {
    return <BookingPageSkeleton />;
  }

  if (!selectedRoom && !roomParam) {
     return (
       <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-neutral-light p-6">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl">
             <Info className="h-10 w-10 text-primary-gold" />
          </div>
          <div className="text-center max-w-sm">
             <h2 className="text-2xl font-black text-primary-dark mb-2">No Room Selected</h2>
             <p className="text-neutral-text-secondary font-medium mb-8">Please choose a room from our collection before proceeding to booking.</p>
             <Button variant="primary" className="w-full h-14 rounded-2xl shadow-xl" asChild>
                <Link to="/rooms">Browse Our Rooms</Link>
             </Button>
          </div>
       </div>
     );
  }

  return (
    <main className="bg-neutral-light min-h-screen pb-[calc(10rem+env(safe-area-inset-bottom))] lg:pb-24">
      {/* Premium Header */}
      <div className="pt-16 pb-16 lg:pt-24 lg:pb-24 relative overflow-hidden bg-white border-b border-neutral-border">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary-green/5 to-transparent pointer-events-none" />
        <div className="container-custom relative z-10">
          <motion.span 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-primary-gold font-bold text-xs uppercase tracking-[0.2em] block mb-4"
          >
            Book a room
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-primary-dark tracking-tight"
          >
            Complete your <span className="text-primary-green">booking</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-neutral-text-secondary mt-4 font-medium max-w-xl text-base leading-relaxed"
          >
            Enter your details, choose dates, and pay securely online.
          </motion.p>
        </div>
      </div>

      <div className="container-custom py-12 lg:py-20">
        {/* Step indicator */}
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 mb-16">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-2xl flex items-center justify-center text-sm font-black transition-all duration-500 transform ${
                  i === step ? "bg-primary-green text-white shadow-xl shadow-primary-green/30 scale-110" : 
                  i < step ? "bg-primary-green/20 text-primary-green" : 
                  "bg-white text-neutral-text-secondary border border-neutral-border/50"
                }`}>
                  {i < step ? <Check className="h-5 w-5" strokeWidth={3} /> : i + 1}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest hidden sm:block ${i <= step ? "text-primary-dark" : "text-neutral-text-secondary/60"}`}>{s}</span>
                {i < steps.length - 1 && <div className="h-px w-8 md:w-12 bg-neutral-border/60 mx-1" />}
              </div>
            ))}
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-10 lg:gap-16">
          {/* Form area */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div 
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="relative overflow-hidden rounded-2xl border border-neutral-border bg-white p-4 shadow-soft sm:rounded-3xl sm:p-6 md:p-10"
              >
                <div className="absolute top-0 left-0 right-0 h-2 bg-neutral-light" />
                <div
                  className="absolute top-0 left-0 h-2 bg-primary-green transition-all duration-700 booking-progress-bar"
                  ref={el => { if (el) el.style.setProperty('--progress-width', `${((step + 1) / steps.length) * 100}%`); }}
                  aria-hidden="true"
                />


                {step === 0 && (
                  <div className="space-y-8">
                    <div className="mb-2 flex items-center gap-3 sm:gap-4">
                       <div className="h-12 w-12 rounded-2xl bg-primary-green/10 flex items-center justify-center text-primary-green"><Users size={24} /></div>
                       <div>
                          <h2 className="text-xl font-semibold tracking-tight text-primary-dark sm:text-2xl">Guest information</h2>
                          <p className="mt-1 text-xs font-medium text-neutral-text-secondary">Lead guest details</p>
                       </div>
                    </div>
                    
                    <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">First Name</label>
                        <input name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none" placeholder="John" title="First Name" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Last Name</label>
                        <input name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none" placeholder="Doe" title="Last Name" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1 flex items-center gap-2"><Mail size={12} /> Email Address</label>
                        <input name="email" type="email" value={formData.email} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none" placeholder="john@example.com" title="Email Address" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1 flex items-center gap-2"><Phone size={12} /> Contact Number</label>
                        <input name="phone" value={formData.phone} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none" placeholder="+977-XXXXXXXXXX" title="Contact Number" />
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1 flex items-center gap-2"><Globe size={12} /> Nationality</label>
                        <input name="nationality" value={formData.nationality} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none" placeholder="Nepal" title="Nationality" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Government ID Type</label>
                        <select name="idType" value={formData.idType} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none appearance-none" title="Government ID Type">
                           <option value="national_id">National ID</option>
                           <option value="passport">Passport</option>
                           <option value="driving_license">Driving License</option>
                           <option value ="citizenship" >Citizenship Card</option>
                           <option value ="other" >Other</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Government ID Number</label>
                        <input name="idNumber" value={formData.idNumber} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none" placeholder="AB1234567" title="Government ID Number" />
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Upload Government ID Proof</label>
                        <div className="w-full relative flex items-center justify-center h-20 border-2 border-dashed border-neutral-border rounded-2xl hover:border-primary-green hover:bg-neutral-light/50 transition-colors cursor-pointer overflow-hidden bg-neutral-light/30">
                           <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="Upload Government ID Proof" />
                           {formData.idProofImage ? (
                               <div className="flex items-center gap-3 text-primary-green z-0 font-bold text-sm">
                                  <Check size={16} /> ID Proof Attached Successfully
                               </div>
                           ) : (
                               <div className="flex items-center gap-3 text-neutral-text-secondary z-0 font-bold text-sm">
                                  <Upload size={16} /> Click to browse or drag image (Max 5MB)
                               </div>
                           )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {step === 1 && (
                  <div className="space-y-8">
                     <div className="flex items-center gap-4 mb-2">
                       <div className="h-12 w-12 rounded-2xl bg-primary-gold/10 flex items-center justify-center text-primary-gold"><Calendar size={24} /></div>
                       <div>
                          <h2 className="text-3xl font-black text-primary-dark tracking-tight">Your Stay</h2>
                          <p className="text-xs font-bold text-neutral-text-secondary uppercase tracking-widest mt-1">Dates and guests</p>
                       </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Check-in Date</label>
                        <input type="date" name="checkIn" value={formData.checkIn} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none cursor-pointer" title="Check-in Date" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Check-out Date</label>
                        <input type="date" name="checkOut" value={formData.checkOut} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none cursor-pointer" title="Check-out Date" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Total Adults</label>
                        <select name="adults" value={formData.adults} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none cursor-pointer appearance-none" title="Number of Adults">
                           {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{v} {v === 1 ? 'Adult' : 'Adults'}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1">Children</label>
                        <select name="children" value={formData.children} onChange={handleInputChange} className="w-full h-14 px-6 rounded-2xl border-none text-sm font-bold bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none cursor-pointer appearance-none" title="Number of Children">
                           {[0, 1, 2, 3, 4].map(v => <option key={v} value={v}>{v} {v === 1 ? 'Child' : 'Children'}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* Rate Plans */}
                    {ratePlans.length > 0 && (
                      <div className="space-y-3">
                        <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                          <Sparkles size={12} /> Select Rate Plan
                        </label>
                        <div className="grid sm:grid-cols-3 gap-4">
                          {ratePlans.map((plan) => {
                            const selected = selectedRatePlanId === plan.id;
                            return (
                              <button
                                key={plan.id}
                                type="button"
                                onClick={() => setSelectedRatePlanId(plan.id)}
                                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                                  selected
                                    ? 'border-primary-green bg-primary-green/5 shadow-sm'
                                    : 'border-neutral-border/50 hover:border-primary-green/30'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-black text-primary-dark">{plan.name}</span>
                                  {selected && <Check size={14} className="text-primary-green" strokeWidth={3} />}
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-primary-gold mt-1">
                                  {plan.mealPlan.replace('_', ' ')}
                                </p>
                                <p className="text-[11px] text-neutral-text-secondary mt-1.5 line-clamp-2">
                                  {plan.cancellationPolicy?.name || 'Flexible'}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Early Check-in & Late Check-out */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <label className="flex items-center justify-between p-4 rounded-2xl bg-neutral-light cursor-pointer">
                        <div>
                          <p className="text-xs font-black text-primary-dark">Early Check-in</p>
                          <p className="text-[11px] text-neutral-text-secondary">Subject to availability</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={earlyCheckInRequested}
                          onChange={(e) => setEarlyCheckInRequested(e.target.checked)}
                          className="h-4 w-4 accent-primary-green"
                        />
                      </label>
                      <label className="flex items-center justify-between p-4 rounded-2xl bg-neutral-light cursor-pointer">
                        <div>
                          <p className="text-xs font-black text-primary-dark">Late Check-out</p>
                          <p className="text-[11px] text-neutral-text-secondary">Extend departure time</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={lateCheckOutRequested}
                          onChange={(e) => setLateCheckOutRequested(e.target.checked)}
                          className="h-4 w-4 accent-primary-green"
                        />
                      </label>
                    </div>

                    {quoteError && (
                      <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                        <AlertCircle size={16} className="shrink-0" />
                        <span>{quoteError}</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1 flex items-center gap-2"><MessageSquare size={12} /> Special Requests</label>
                      <textarea name="specialRequests" value={formData.specialRequests} onChange={handleInputChange} className="w-full h-32 px-6 py-4 rounded-2xl border-none text-sm font-medium bg-neutral-light focus:bg-white focus:ring-2 focus:ring-primary-green transition-all outline-none resize-none" placeholder="E.g. Anniversary setup, Late check-in, Airport pickup request..." title="Special Requests" />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-primary-green/10 flex items-center justify-center text-primary-green"><CreditCard size={24} /></div>
                        <div>
                          <h2 className="text-3xl font-black text-primary-dark tracking-tight">Payment</h2>
                          <p className="text-xs font-bold text-neutral-text-secondary uppercase tracking-widest mt-1">Choose how you'll pay</p>
                        </div>
                      </div>
                      {holdToken && holdSecondsLeft > 0 && (
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                          <Clock size={14} />
                          Room held for {String(Math.floor(holdSecondsLeft / 60)).padStart(2, '0')}:
                          {String(holdSecondsLeft % 60).padStart(2, '0')}
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {[
                        { id: 'esewa', name: 'eSewa', hint: 'Nepal\'s #1 Wallet' },
                        { id: 'khalti', name: 'Khalti', hint: 'Secure Pay' },
                        { id: 'cash', name: 'Pay at Counter', hint: 'Reserve only' }
                      ].map((method) => (
                        <button 
                          key={method.id} 
                          onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id as any }))}
                          className={`p-6 rounded-[32px] border-2 flex flex-col items-center text-center transition-all duration-300 relative group ${
                            formData.paymentMethod === method.id 
                            ? 'border-primary-green bg-primary-green/5 shadow-xl shadow-primary-green/5 scale-105' 
                            : 'border-neutral-border/40 hover:border-primary-green/30 hover:bg-neutral-light'
                          }`}
                        >
                          {formData.paymentMethod === method.id && (
                             <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-primary-green text-white flex items-center justify-center shadow-lg transform animate-in zoom-in">
                               <Check className="h-4 w-4" strokeWidth={4} />
                             </div>
                          )}
                          <div className={`w-12 h-12 rounded-2xl mb-3 flex items-center justify-center transition-colors ${formData.paymentMethod === method.id ? 'bg-primary-green text-white' : 'bg-neutral-light text-neutral-text-secondary'}`}>
                             {method.id === 'esewa' || method.id === 'khalti' ? <CreditCard size={24} /> : <Users size={24} />}
                          </div>
                          <span className="block font-black text-primary-dark text-sm mb-1">{method.name}</span>
                          <span className="text-[10px] font-bold text-neutral-text-secondary uppercase tracking-widest">{method.hint}</span>
                        </button>
                      ))}
                    </div>

                    {formData.paymentMethod === 'esewa' && (
                      <div className="bg-primary-gold/10 p-6 rounded-[24px] border border-primary-gold/20 mb-6">
                        <div className="flex items-start gap-4">
                          <div className="h-10 w-10 mt-1 rounded-full bg-primary-gold/20 flex shrink-0 items-center justify-center text-primary-gold">
                            <Info size={20} />
                          </div>
                          <div>
                            <p className="font-black text-primary-dark mb-2">eSewa Sandbox Testing Credentials</p>
                            <div className="text-xs font-bold text-neutral-text-secondary space-y-1">
                               <p>eSewa ID: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">9806800001</span></p>
                               <p>Password: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">Nepal@123</span></p>
                               <p>MPIN: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">1122</span></p>
                               <p>Token: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">123456</span></p>
                            </div>
                            <p className="mt-2 text-[10px] uppercase font-black tracking-widest text-primary-gold">Input these details during the eSewa redirection</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {formData.paymentMethod === 'khalti' && (
                      <div className="bg-[#5C2D91]/10 p-6 rounded-[24px] border border-[#5C2D91]/20 mb-6">
                        <div className="flex items-start gap-4">
                          <div className="h-10 w-10 mt-1 rounded-full bg-[#5C2D91]/20 flex shrink-0 items-center justify-center text-[#5C2D91]">
                            <Info size={20} />
                          </div>
                          <div>
                            <p className="font-black text-primary-dark mb-2">Khalti Sandbox Testing Credentials</p>
                            <div className="text-xs font-bold text-neutral-text-secondary space-y-1">
                               <p>Khalti ID: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">9800000000 (Any Standard Nepali Number)</span></p>
                               <p>MPIN: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">0000</span></p>
                               <p>OTP: <span className="text-primary-dark font-mono bg-white px-2 py-0.5 rounded">987654</span></p>
                            </div>
                            <p className="mt-2 text-[10px] uppercase font-black tracking-widest text-[#5C2D91]">Input these details during Khalti Checkout verification</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="bg-primary-green/5 p-8 rounded-[32px] border border-primary-green/20 space-y-4">
                       <div className="flex items-center gap-4">
                         <div className="h-10 w-10 rounded-full bg-primary-green/10 flex items-center justify-center text-primary-green">
                           <ShieldCheck />
                         </div>
                         <div>
                            <p className="text-sm font-black text-primary-dark">Secure Payment</p>
                            <p className="text-xs font-medium text-neutral-text-secondary">Your payment and details are protected with bank-level encryption.</p>
                         </div>
                       </div>
                    </div>
                  </div>
                )}

                {step === 3 && bookingResult && (
                  <div className="text-center space-y-8 py-10">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", damping: 12 }}
                      className="h-24 w-24 rounded-[32px] bg-primary-green text-white flex items-center justify-center mx-auto shadow-2xl shadow-primary-green/40"
                    >
                      <Check className="h-12 w-12" strokeWidth={4} />
                    </motion.div>
                    
                    <div className="space-y-3">
                      <h2 className="text-4xl font-black text-primary-dark tracking-tighter">Stay Confirmed!</h2>
                      <p className="text-neutral-text-secondary font-medium">A confirmation has been sent to <span className="text-primary-green font-bold">{formData.email}</span></p>
                    </div>

                    <div className="bg-neutral-light/50 p-8 rounded-[40px] border border-neutral-border/50 max-w-sm mx-auto shadow-inner">
                       <p className="text-[10px] font-black text-neutral-text-secondary uppercase tracking-[0.3em] mb-3">Booking Reference</p>
                       <p className="font-mono font-black text-3xl text-primary-dark tracking-widest">{bookingResult.bookingNumber}</p>
                    </div>

                    <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center">
                       <Button variant="outline" className="h-14 rounded-2xl font-black text-xs uppercase tracking-widest border-neutral-border shadow-sm px-8">
                          <Download className="h-4 w-4 mr-3" /> Get Digital Receipt
                       </Button>
                       <Button onClick={() => navigate('/')} variant="primary" className="h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary-green/20 px-8">
                          Return to Home
                       </Button>
                    </div>
                  </div>
                )}

                {step < 3 && (
                  <div className="hidden items-center justify-between border-t border-neutral-border/50 pt-8 lg:mt-12 lg:flex lg:pt-10">
                    <Button 
                      variant="ghost" 
                      onClick={handlePrev} 
                      disabled={step === 0 || isSubmitting} 
                      className="px-10 h-14 rounded-2xl font-black text-xs uppercase tracking-widest text-neutral-text-secondary hover:bg-neutral-light transition-all"
                    >
                      Back
                    </Button>
                    
                    <Button 
                      variant="primary" 
                      onClick={step === 2 ? handleConfirmBooking : handleNext} 
                      disabled={isSubmitting}
                      className="px-12 h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-primary-green/20 relative group overflow-hidden"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-3">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Finalizing...</span>
                        </div>
                      ) : (
                        <span>{step === 2 ? "Confirm & Pay" : "Continue"}</span>
                      )}
                    </Button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Luxury Sidebar Summary */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-28">
              <ScrollReveal delay={0.2}>
                <div className="relative flex flex-col overflow-hidden rounded-2xl border border-neutral-border bg-white p-5 shadow-lg sm:rounded-3xl sm:p-7">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary-gold/5 rounded-bl-full pointer-events-none" />
                  
                  <h3 className="mb-5 flex items-center gap-3 text-lg font-semibold tracking-tight text-primary-dark sm:mb-8 sm:text-xl">
                    <div className="h-8 w-8 rounded-xl bg-primary-green text-white flex items-center justify-center"><Check size={16} strokeWidth={4} /></div>
                    Booking Summary
                  </h3>
                  
                  <div className="group relative mb-5 aspect-video overflow-hidden rounded-xl border border-neutral-border/50 shadow-soft sm:mb-8 sm:rounded-2xl">
                    {(() => {
                      const primaryImage = selectedRoom?.images?.find(img => img.isPrimary)?.url || selectedRoom?.images?.[0]?.url;
                      return (
                        <img 
                          src={getImageUrl(primaryImage) || "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&h=600&fit=crop"} 
                          alt={selectedRoom?.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                        />
                      );
                    })()}

                    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                       <span className="bg-white/95 backdrop-blur-md text-primary-dark text-[10px] font-black px-4 py-2 rounded-xl shadow-xl uppercase tracking-widest border border-white/20">
                          {selectedRoom?.roomNumber ? `No. ${selectedRoom.roomNumber}` : 'Selected Room'}
                       </span>
                    </div>
                  </div>
                  
                  <div className="mb-8 pb-8 border-b border-neutral-border/50">
                     <span className="text-[10px] font-black text-primary-gold uppercase tracking-[0.2em] mb-2 block">{selectedRoom?.roomType?.name || 'Room Type'}</span>
                     <h4 className="font-black text-2xl text-primary-dark leading-tight tracking-tight">{selectedRoom?.name || 'Your Room'}</h4>
                  </div>

                  <div className="space-y-5">
                    <div className="flex justify-between items-center text-sm">
                       <span className="text-neutral-text-secondary font-bold">
                         Room ({calculation.nights} {calculation.nights === 1 ? 'Night' : 'Nights'})
                         {quoteLoading && <Loader2 className="inline ml-1.5 h-3 w-3 animate-spin" />}
                       </span>
                       <span className="font-black text-primary-dark">{format(calculation.roomTotal)}</span>
                    </div>
                    {calculation.extraPersonCharge > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-neutral-text-secondary font-bold">Extra Guests</span>
                        <span className="font-black text-primary-dark">{format(calculation.extraPersonCharge)}</span>
                      </div>
                    )}
                    {calculation.earlyCheckInFee > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-neutral-text-secondary font-bold">Early Check-in</span>
                        <span className="font-black text-primary-dark">{format(calculation.earlyCheckInFee)}</span>
                      </div>
                    )}
                    {calculation.lateCheckOutFee > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-neutral-text-secondary font-bold">Late Check-out</span>
                        <span className="font-black text-primary-dark">{format(calculation.lateCheckOutFee)}</span>
                      </div>
                    )}
                    {serverQuote?.cancellationPolicy && (
                      <div className="rounded-xl bg-neutral-light px-3 py-2 text-[11px] font-bold text-neutral-text-secondary">
                        Policy: <span className="text-primary-dark">{serverQuote.cancellationPolicy.name}</span>
                      </div>
                    )}
                    
                    <div className="pt-5 mt-2 space-y-4 border-t border-neutral-border border-dashed">
                      <div className="flex justify-between items-center text-[13px]">
                         <span className="text-neutral-text-secondary font-bold italic">Service Fee</span>
                         <span className="font-bold text-primary-dark">{format(calculation.serviceFee)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[13px]">
                         <span className="text-neutral-text-secondary font-bold italic">Tax (13%)</span>
                         <span className="font-bold text-primary-dark">{format(calculation.tax)}</span>
                      </div>
                    </div>

                    {/* Promo code */}
                    <div className="pt-5 mt-2 border-t border-neutral-border border-dashed">
                      <label className="text-[11px] font-black text-neutral-text-secondary uppercase tracking-[0.2em] ml-1 flex items-center gap-2 mb-3">
                        <Ticket size={12} /> Promo code
                      </label>
                      {appliedCoupon ? (
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary-green/20 bg-primary-green/10 px-4 py-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <Check size={16} className="shrink-0 text-primary-green" strokeWidth={3} />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-black text-primary-green">Promo code applied</p>
                              <p className="truncate text-[10px] font-bold uppercase tracking-widest text-neutral-text-secondary">{appliedCoupon.code}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveCoupon}
                            title="Remove promo code"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral-text-secondary transition-colors hover:bg-white"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                                <Tag size={16} className="text-neutral-text-secondary" />
                              </div>
                              <input
                                value={couponInput}
                                onChange={(e) => { setCouponInput(e.target.value); if (couponError) setCouponError(''); }}
                                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleApplyCoupon(); } }}
                                placeholder="Enter code"
                                title="Promo code"
                                className="h-12 w-full rounded-2xl border border-neutral-border bg-neutral-light pl-10 pr-3 text-sm font-bold transition-all outline-none focus:bg-white focus:ring-2 focus:ring-primary-green"
                              />
                            </div>
                            <Button
                              onClick={handleApplyCoupon}
                              disabled={couponLoading}
                              className="h-12 rounded-2xl px-5 text-[11px] font-black uppercase tracking-widest"
                            >
                              {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                            </Button>
                          </div>
                          {couponError && <p className="mt-2 ml-1 text-xs font-bold text-red-500">{couponError}</p>}
                        </>
                      )}
                    </div>

                    <div className="-mx-5 mt-5 border-t border-neutral-border bg-neutral-light/50 px-5 pb-2 pt-5 sm:-mx-7 sm:mt-6 sm:px-7">
                       {discount > 0 && (
                         <div className="flex justify-between items-center mb-3 text-[13px]">
                            <span className="font-bold text-primary-green">Discount ({appliedCoupon?.code})</span>
                            <span className="font-bold text-primary-green">- {format(discount)}</span>
                         </div>
                       )}
                       <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-black text-neutral-text-secondary uppercase tracking-[0.2em]">Total</span>
                          <span className="text-2xl font-black text-primary-green tracking-tight">{format(finalTotal)}</span>
                       </div>
                       <p className="text-[9px] font-bold text-neutral-text-secondary/60 uppercase tracking-widest">Includes all fees and taxes</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile context floating bar */}
      {step < 3 && (
          <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-neutral-border bg-white px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_35px_rgba(0,0,0,0.08)] lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <div>
                 <p className="text-[10px] font-black text-neutral-text-secondary uppercase tracking-widest">Total Amount</p>
                 <p className="text-xl font-black text-primary-green">{format(finalTotal)}</p>
              </div>
              <div className="text-right">
                 <p className="text-[10px] font-black text-neutral-text-secondary uppercase tracking-widest">Step</p>
                 <p className="text-sm font-black text-primary-dark">{step + 1} of 4</p>
              </div>
           </div>
           <div className="flex gap-3">
             {step > 0 && (
               <Button variant="outline" className="h-12 min-w-24 rounded-lg px-4 text-sm font-semibold" onClick={handlePrev} disabled={isSubmitting}>
                 Back
               </Button>
             )}
             <Button variant="primary" className="h-12 flex-1 rounded-lg text-sm font-semibold shadow-md" onClick={step === 2 ? handleConfirmBooking : handleNext} disabled={isSubmitting}>
                {isSubmitting ? "Processing..." : step === 2 ? "Confirm booking" : "Continue"}
             </Button>
           </div>
        </div>
      )}
    </main>
  );
};
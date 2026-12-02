import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "../../components/ui/Button";
import { Tag, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { couponService } from "../../services/couponService";
import type { PublicOffer } from "../../services/couponService";
import { toast } from "react-hot-toast";
import { useCurrency } from "../../context/CurrencyContext";

const ScrollReveal = ({ children, delay = 0, className = "" }: { children: ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: delay / 1000 }}
    className={className}
  >
    {children}
  </motion.div>
);

const formatDiscount = (offer: PublicOffer, format: (n: number | string) => string) =>
  offer.discountType === "percentage"
    ? `${offer.discountValue}% OFF`
    : `${format(offer.discountValue)} OFF`;

const OffersSection = () => {
  const { format } = useCurrency();
  const [offers, setOffers] = useState<PublicOffer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOffers = async () => {
      try {
        const res = await couponService.getPublicOffers();
        if (res.success && res.data) {
          setOffers(res.data);
        }
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Couldn't load current offers");
      } finally {
        setLoading(false);
      }
    };
    loadOffers();
  }, []);

  return (
    <section className="py-20">
      <div className="container">
        <ScrollReveal className="text-center mb-12">
          <h2 className="text-h2 text-foreground mb-2">Special Offers</h2>
          <p className="text-muted-foreground">Exclusive deals for an unforgettable experience</p>
        </ScrollReveal>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : offers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">New offers are coming soon — please check back shortly.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {offers.map((o, i) => (
              <ScrollReveal key={o.id} delay={i * 100}>
                <div className="relative rounded-xl border bg-background p-6 card-hover overflow-hidden">
                  <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {o.code}
                  </span>
                  <div className="h-12 w-12 rounded-lg bg-accent/20 flex items-center justify-center mb-4">
                    <Tag className="h-5 w-5 text-accent" />
                  </div>
                  <p className="text-2xl font-bold text-primary mb-1">{formatDiscount(o, format)}</p>
                  <h3 className="font-semibold mb-2">{o.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{o.description}</p>
                  {o.expiresAt && (
                    <p className="text-xs text-muted-foreground mb-4">
                      Valid until {new Date(o.expiresAt).toLocaleDateString()}
                    </p>
                  )}
                  <Button size="sm" variant="outline">Learn More</Button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default OffersSection;

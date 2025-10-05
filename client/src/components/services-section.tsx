import { motion } from "framer-motion";
import { Phone, Sparkles, HandIcon, PaintbrushIcon, ScissorsIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

type Service = {
  id: string;
  name: string;
  category: string;
  durationMinutes: number;
  priceFrom: number;
  description: string | null;
  featured: boolean;
  active: boolean;
  sortOrder: number;
};

const categoryInfo = {
  featured: { name: "Featured", icon: Sparkles, description: "Special group bookings" },
  "mani-pedi": { name: "Mani / Pedi", icon: HandIcon, description: "Nail care services" },
  "nail-extension": { name: "Nail Extensions", icon: PaintbrushIcon, description: "Enhancements and extensions" },
  additional: { name: "Additional Services", icon: ScissorsIcon, description: "Add-ons and extras" },
  waxing: { name: "Waxing", icon: Sparkles, description: "Hair removal services" },
};

export default function ServicesSection() {
  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const response = await fetch("/api/services");
      if (!response.ok) throw new Error("Failed to fetch services");
      return response.json() as Promise<Service[]>;
    },
  });

  const groupedServices = services?.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = [];
    }
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, Service[]>) || {};

  return (
    <section id="services" className="py-20 bg-gradient-to-bl from-pure-white via-neutral-light to-spa-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16 scroll-reveal"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <motion.h2 
            className="text-4xl md:text-5xl font-bold mb-4"
            whileHover={{ scale: 1.02 }}
          >
            Our <span className="bg-gradient-to-r from-spa-blue to-spa-teal bg-clip-text text-transparent">Services</span>
          </motion.h2>
          <p className="text-xl text-text-medium max-w-2xl mx-auto">
            Professional nail care and waxing services in a clean, comfortable environment
          </p>
          <p className="text-sm text-text-light mt-2">
            All times shown in Winnipeg time (America/Winnipeg)
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-spa-blue border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-16">
            {Object.entries(groupedServices).map(([category, categoryServices]) => {
              const info = categoryInfo[category as keyof typeof categoryInfo];
              const IconComponent = info?.icon || Sparkles;

              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 bg-spa-blue/10 rounded-xl">
                      <IconComponent className="w-6 h-6 text-spa-blue" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-text-dark">{info?.name || category}</h3>
                      <p className="text-sm text-text-light">{info?.description}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryServices.map((service, index) => (
                      <motion.div
                        key={service.id}
                        className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-neutral-medium/20"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        viewport={{ once: true }}
                        whileHover={{ y: -4 }}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="text-lg font-semibold text-text-dark">{service.name}</h4>
                          <div className="flex flex-col items-end">
                            <span className="text-xs text-text-light">{service.durationMinutes} min</span>
                          </div>
                        </div>
                        
                        {service.description && (
                          <p className="text-sm text-text-medium mb-4">{service.description}</p>
                        )}
                        
                        <div className="flex justify-between items-center pt-4 border-t border-neutral-medium/20">
                          <span className="text-xl font-bold text-spa-blue">
                            from CA${(service.priceFrom / 100).toFixed(2)}
                          </span>
                          
                          {service.featured ? (
                            <a
                              href="tel:+12046677757"
                              className="px-4 py-2 bg-spa-teal text-white rounded-full text-sm font-semibold hover:bg-spa-blue-dark transition-colors inline-flex items-center gap-2"
                            >
                              <Phone size={16} />
                              Call to Book
                            </a>
                          ) : (
                            <Link href={`/book/${service.id}`} className="px-4 py-2 bg-spa-blue text-white rounded-full text-sm font-semibold hover:bg-spa-blue-dark transition-colors inline-block">
                              Book Service
                            </Link>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <motion.div 
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <motion.a 
            href="tel:+12046677757" 
            className="spa-gradient text-white px-8 py-4 rounded-full font-semibold text-lg inline-flex items-center gap-2 hover:shadow-lg transition-all duration-300"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <Phone size={20} />
            Call for Questions
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

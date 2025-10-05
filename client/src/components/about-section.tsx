import { motion } from "framer-motion";
import { Sparkles, HeartHandshake, ShieldCheck, ParkingCircle } from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Hygienic Care",
    description: "Sterilized tools and clean environment for your safety",
  },
  {
    icon: Sparkles,
    title: "Experienced Techs",
    description: "Skilled nail technicians with years of experience",
  },
  {
    icon: HeartHandshake,
    title: "Kid-Friendly",
    description: "Gentle care suitable for all ages",
  },
  {
    icon: ParkingCircle,
    title: "Easy Parking",
    description: "Convenient parking available for all clients",
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="py-20 bg-gradient-to-br from-pure-white via-neutral-light to-spa-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="bg-gradient-to-r from-spa-blue to-spa-teal bg-clip-text text-transparent">Gentle Nails</span>
          </h2>
          <p className="text-xl text-text-medium max-w-2xl mx-auto">
            At Gentle Nails by Royal Nails, we provide professional nail care and waxing services
            with comfort, cleanliness, and care at the heart of everything we do.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                className="text-center p-6 bg-white rounded-2xl shadow-lg"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-spa-blue/10 rounded-full flex items-center justify-center">
                  <IconComponent className="w-8 h-8 text-spa-blue" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-text-dark">{benefit.title}</h3>
                <p className="text-text-medium">{benefit.description}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          className="bg-gradient-to-r from-spa-blue to-spa-teal rounded-3xl p-8 md:p-12 text-white text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h3 className="text-3xl font-bold mb-4">Why Choose Gentle Nails?</h3>
          <p className="text-lg text-white/90 max-w-3xl mx-auto">
            We're committed to providing a clean, comfortable environment where you can relax
            and enjoy quality nail care. Our experienced technicians use only the best products
            and techniques to ensure you leave looking and feeling your best. Whether you're
            here for a quick manicure or a full spa treatment, we treat every client with
            gentle care and attention to detail.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

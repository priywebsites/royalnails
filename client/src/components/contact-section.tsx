import { motion } from "framer-motion";
import { MapPin, Phone, Clock } from "lucide-react";

const hours = [
  { day: "Monday", time: "10:00 AM – 6:00 PM" },
  { day: "Tuesday", time: "10:00 AM – 6:00 PM" },
  { day: "Wednesday", time: "10:00 AM – 6:00 PM" },
  { day: "Thursday", time: "10:00 AM – 6:00 PM" },
  { day: "Friday", time: "10:00 AM – 6:00 PM" },
  { day: "Saturday", time: "9:30 AM – 5:30 PM" },
  { day: "Sunday", time: "11:00 AM – 4:00 PM" },
];

export default function ContactSection() {
  return (
    <section id="contact" className="py-20 bg-gradient-to-bl from-spa-cream via-neutral-light to-pure-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Visit <span className="bg-gradient-to-r from-spa-blue to-spa-teal bg-clip-text text-transparent">Us</span>
          </h2>
          <p className="text-xl text-text-medium max-w-2xl mx-auto">
            Located in Winnipeg, MB. We're here to serve you!
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-spa-blue/10 rounded-xl">
                  <MapPin className="w-6 h-6 text-spa-blue" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-text-dark">Address</h3>
                  <p className="text-text-medium">
                    799 McLeod Ave<br />
                    Winnipeg, MB R2G 0Y4<br />
                    Canada
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-spa-teal/10 rounded-xl">
                  <Phone className="w-6 h-6 text-spa-teal" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2 text-text-dark">Phone</h3>
                  <a 
                    href="tel:+12046677757"
                    className="text-spa-blue hover:text-spa-blue-dark text-lg font-semibold"
                  >
                    +1 (204) 667-7757
                  </a>
                </div>
              </div>

              <motion.a
                href="tel:+12046677757"
                className="block w-full bg-spa-blue text-white text-center px-6 py-4 rounded-full font-semibold hover:bg-spa-blue-dark transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Call Now
              </motion.a>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 bg-spa-lavender/20 rounded-xl">
                  <Clock className="w-6 h-6 text-spa-blue" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-4 text-text-dark">
                    Hours <span className="text-sm font-normal text-text-light">(Winnipeg Time)</span>
                  </h3>
                  <div className="space-y-2">
                    {hours.map((schedule) => (
                      <div key={schedule.day} className="flex justify-between">
                        <span className="text-text-dark font-medium">{schedule.day}</span>
                        <span className="text-text-medium">{schedule.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="bg-white rounded-2xl overflow-hidden shadow-lg h-[600px]"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2569.9999999999995!2d-97.1167!3d49.9167!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z!5e0!3m2!1sen!2sca!4v1234567890123!5m2!1sen!2sca&q=799+McLeod+Ave,+Winnipeg,+MB+R2G+0Y4,+Canada"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Gentle Nails Location"
            ></iframe>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

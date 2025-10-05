import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Calendar, Clock, Phone, User, ChevronLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type Service = {
  id: string;
  name: string;
  category: string;
  durationMinutes: number;
  priceFrom: number;
  description: string | null;
  featured: boolean;
};

type TimeSlot = {
  start: string;
  end: string;
};

export default function BookingPage() {
  const { serviceId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { data: service, isLoading: serviceLoading } = useQuery({
    queryKey: ["service", serviceId],
    queryFn: async () => {
      const response = await fetch(`/api/services/${serviceId}`);
      if (!response.ok) throw new Error("Service not found");
      return response.json() as Promise<Service>;
    },
    enabled: !!serviceId,
  });

  const { data: slots, isLoading: slotsLoading } = useQuery({
    queryKey: ["slots", serviceId, selectedDate],
    queryFn: async () => {
      const response = await fetch(
        `/api/services/${serviceId}/available-slots?date=${selectedDate}`
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return response.json() as Promise<TimeSlot[]>;
    },
    enabled: !!serviceId && !!selectedDate,
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots", serviceId, selectedDate] });
      setIsSubmitted(true);
      toast({
        title: "Booking Confirmed!",
        description: "We've sent a confirmation SMS to your phone.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Booking Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    bookingMutation.mutate({
      serviceId: serviceId!,
      customerName,
      customerPhone,
      startTime: selectedSlot.start,
    });
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 2);
    return maxDate.toISOString().split("T")[0];
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/Winnipeg",
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "America/Winnipeg",
    });
  };

  if (serviceLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-spa-cream">
        <div className="w-12 h-12 border-4 border-spa-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-spa-cream">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-dark mb-4">Service not found</h1>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  if (service.featured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-spa-cream px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-xl text-center">
          <Phone className="w-16 h-16 text-spa-blue mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-text-dark mb-2">{service.name}</h1>
          <p className="text-text-medium mb-6">
            This service requires phone booking
          </p>
          <a
            href="tel:+12046677757"
            className="inline-block w-full bg-spa-blue text-white px-6 py-3 rounded-full font-semibold hover:bg-spa-blue-dark transition-colors"
          >
            Call +1 (204) 667-7757
          </a>
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mt-4 w-full"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Services
          </Button>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-spa-cream px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-2xl p-8 shadow-xl text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-text-dark mb-2">Booking Confirmed!</h1>
          <div className="bg-spa-cream rounded-lg p-4 mb-6 text-left">
            <p className="text-sm text-text-light mb-2">Service</p>
            <p className="font-semibold text-text-dark mb-4">{service.name}</p>
            <p className="text-sm text-text-light mb-2">Date & Time (Winnipeg)</p>
            <p className="font-semibold text-text-dark mb-4">
              {selectedSlot && formatDate(selectedSlot.start)}
              <br />
              {selectedSlot && formatTime(selectedSlot.start)}
            </p>
            <p className="text-sm text-text-light mb-2">Customer</p>
            <p className="font-semibold text-text-dark">{customerName}</p>
            <p className="text-sm text-text-medium">{customerPhone}</p>
          </div>
          <p className="text-sm text-text-medium mb-6">
            We've sent a confirmation SMS to {customerPhone}
          </p>
          <Button
            onClick={() => setLocation("/")}
            className="w-full bg-spa-blue hover:bg-spa-blue-dark"
          >
            Back to Home
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-spa-cream py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-6"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back to Services
        </Button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-spa-blue to-spa-teal p-6 text-white">
            <h1 className="text-3xl font-bold mb-2">{service.name}</h1>
            <div className="flex items-center gap-4 text-white/90">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {service.durationMinutes} min
              </span>
              <span>from CA${(service.priceFrom / 100).toFixed(2)}</span>
            </div>
            <p className="text-sm text-white/80 mt-2">
              All times shown in Winnipeg time (America/Winnipeg)
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <Label htmlFor="date" className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" />
                Select Date
              </Label>
              <Input
                type="date"
                id="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot(null);
                }}
                min={getMinDate()}
                max={getMaxDate()}
                required
                className="w-full"
              />
            </div>

            {selectedDate && (
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4" />
                  Available Times
                </Label>
                {slotsLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block w-8 h-8 border-4 border-spa-blue border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : slots && slots.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.start}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          selectedSlot?.start === slot.start
                            ? "border-spa-blue bg-spa-blue text-white"
                            : "border-neutral-medium hover:border-spa-blue"
                        }`}
                      >
                        {formatTime(slot.start)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-text-medium text-center py-8">
                    No available times for this date. Please select another date.
                  </p>
                )}
              </div>
            )}

            {selectedSlot && (
              <div className="space-y-4 pt-4 border-t">
                <div>
                  <Label htmlFor="name" className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4" />
                    Your Name
                  </Label>
                  <Input
                    type="text"
                    id="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    placeholder="Full name"
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4" />
                    Phone Number
                  </Label>
                  <Input
                    type="tel"
                    id="phone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    placeholder="+1 (204) 123-4567"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={bookingMutation.isPending}
                  className="w-full bg-spa-blue hover:bg-spa-blue-dark text-lg py-6"
                >
                  {bookingMutation.isPending ? "Booking..." : "Confirm Booking"}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

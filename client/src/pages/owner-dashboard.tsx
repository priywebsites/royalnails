import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { LogOut, Calendar, Phone, User, X, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Booking = {
  id: string;
  serviceId: string;
  customerName: string;
  customerPhone: string;
  startTime: string;
  endTime: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  timezone: string;
  notes: string | null;
  createdAt: string;
};

export default function OwnerDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const { data: owner } = useQuery({
    queryKey: ["owner"],
    queryFn: async () => {
      const response = await fetch("/api/owner/me");
      if (!response.ok) {
        if (response.status === 401) {
          setLocation("/owner/login");
        }
        throw new Error("Failed to fetch owner");
      }
      return response.json();
    },
  });

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["owner-bookings"],
    queryFn: async () => {
      const response = await fetch("/api/owner/bookings");
      if (!response.ok) throw new Error("Failed to fetch bookings");
      return response.json() as Promise<Booking[]>;
    },
    enabled: !!owner,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/owner/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Logged out successfully" });
      setLocation("/owner/login");
    },
  });

  const updateBookingMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`/api/owner/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update booking");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      toast({ title: "Booking updated successfully" });
    },
  });

  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString("en-US", {
      timeZone: "America/Winnipeg",
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const filteredBookings = bookings?.filter((booking) => {
    if (filterStatus === "all") return true;
    return booking.status === filterStatus;
  }) || [];

  const upcomingBookings = filteredBookings.filter(
    (b) => new Date(b.startTime) > new Date() && b.status !== "cancelled"
  );

  const todayBookings = filteredBookings.filter((b) => {
    const bookingDate = new Date(b.startTime);
    const today = new Date();
    return (
      bookingDate.toDateString() === today.toDateString() &&
      b.status !== "cancelled"
    );
  });

  return (
    <div className="min-h-screen bg-spa-cream">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-spa-blue to-spa-teal bg-clip-text text-transparent">
              Gentle Nails Dashboard
            </h1>
            {owner && (
              <div className="flex items-center gap-4">
                <span className="text-text-medium">Welcome, {owner.name}</span>
                <Button
                  variant="outline"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold text-text-dark mb-2">
              Today's Bookings
            </h3>
            <p className="text-4xl font-bold text-spa-blue">
              {todayBookings.length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold text-text-dark mb-2">
              Upcoming
            </h3>
            <p className="text-4xl font-bold text-spa-teal">
              {upcomingBookings.length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold text-text-dark mb-2">
              Total Bookings
            </h3>
            <p className="text-4xl font-bold text-text-dark">
              {bookings?.length || 0}
            </p>
          </motion.div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-text-dark">All Bookings</h2>
            <div className="flex items-center gap-4">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-20">
              <div className="inline-block w-12 h-12 border-4 border-spa-blue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-20">
              <Calendar className="w-16 h-16 text-neutral-medium mx-auto mb-4" />
              <p className="text-text-medium">No bookings found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking, index) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border border-neutral-medium/30 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="grid md:grid-cols-4 gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-text-light mb-1">
                        <Calendar className="w-4 h-4" />
                        Date & Time
                      </div>
                      <div className="font-semibold text-text-dark">
                        {formatDateTime(booking.startTime)}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-text-light mb-1">
                        <User className="w-4 h-4" />
                        Customer
                      </div>
                      <div className="font-semibold text-text-dark">
                        {booking.customerName}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-text-light mb-1">
                        <Phone className="w-4 h-4" />
                        Phone
                      </div>
                      <div className="text-text-dark">
                        {booking.customerPhone}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          booking.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : booking.status === "cancelled"
                            ? "bg-red-100 text-red-800"
                            : booking.status === "completed"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {booking.status}
                      </span>
                      {booking.status !== "cancelled" &&
                        booking.status !== "completed" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateBookingMutation.mutate({
                                id: booking.id,
                                status: "cancelled",
                              })
                            }
                            disabled={updateBookingMutation.isPending}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

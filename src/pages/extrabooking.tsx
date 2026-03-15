import { useState, useEffect } from "react";
import {
  collection,
  query,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  Search,
  Calendar,
  MapPin,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Truck,
  Phone,
  Hash,
  Check,
  X,
} from "lucide-react";
import { format } from "date-fns";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  console.log("booking", bookings);

  useEffect(() => {
    const q = query(collection(db, "booking-cylinder"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const bookingsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(bookingsData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching bookings:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const statusConfig = {
    pending: {
      color:
        "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-800",
      icon: Clock,
    },
    approved: {
      color: "bg-primary/10 text-primary border-primary/20",
      icon: CheckCircle,
    },
    rejected: {
      color: "bg-destructive/10 text-destructive border-destructive/20",
      icon: XCircle,
    },
    delivered: {
      color:
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800",
      icon: Truck,
    },
  };

  const paymentColors = {
    paid: "text-green-700 bg-green-100 dark:text-green-300 dark:bg-green-900/40",
    unpaid: "text-destructive bg-destructive/10",
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.bookingId?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All Status" ||
      b.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      console.log("Attempting to update status:", { bookingId, newStatus });
      const bookingRef = doc(db, "booking-cylinder", bookingId);
      await updateDoc(bookingRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      alert(`Success: Booking status updated to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update status", error);
      alert(`Error updating status: ${error.message}`);
    }
  };

  return (
    <div className="bg-card shadow-sm rounded-xl border border-border overflow-hidden min-h-[500px] flex flex-col">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Manage Bookings
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Review requests, approve orders, and track delivery status.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-input rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary bg-background text-foreground placeholder:text-muted-foreground transition-all"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-input rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground appearance-none pr-10 cursor-pointer"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.75rem center",
              backgroundSize: "1.25rem 1.25rem",
            }}
          >
            <option>All Status</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Delivered</option>
            <option>Rejected</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto">
        {loading ? (
          <div className="flex justify-center items-center h-64 text-muted-foreground">
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="flex justify-center items-center h-64 text-muted-foreground">
            <div className="text-center">
              <div className="text-muted-foreground mb-2 flex justify-center">
                <Calendar size={32} />
              </div>
              No bookings found matching your criteria.
            </div>
          </div>
        ) : (
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground text-xs uppercase font-medium tracking-wider">
              <tr>
                <th className="px-6 py-4">ID / Date</th>
                <th className="px-6 py-4">Customer Info</th>
                <th className="px-6 py-4">Type / Payment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {filteredBookings.map((booking) => {
                const normalizedStatus =
                  booking.status?.toLowerCase() || "pending";
                const config =
                  statusConfig[normalizedStatus] || statusConfig.pending;
                const StatusIcon = config.icon;
                const formattedDate = booking.requestedAt?.toDate
                  ? format(booking.requestedAt.toDate(), "MMM dd, yyyy")
                  : "Recently added";

                return (
                  <tr
                    key={booking.id}
                    className="hover:bg-muted/30 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">
                        #
                        {booking.bookingId?.slice(-6) ||
                          booking.id.slice(-6).toUpperCase()}
                      </div>
                      <div className="text-muted-foreground text-xs mt-1.5 flex items-center gap-1.5">
                        <Calendar size={12} /> {formattedDate}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">
                        {booking.userName || "Unknown User"}
                      </div>
                      <div className="text-muted-foreground text-[10px] font-mono mt-0.5 flex items-center gap-1">
                        <Hash size={10} /> {booking.connectionId || "No ID"}
                      </div>
                      <div className="text-muted-foreground text-xs flex items-center gap-1 mt-1 truncate max-w-xs">
                        <MapPin size={12} />{" "}
                        {booking.deliveryAddress || "No address provided"}
                      </div>
                      <div className="text-muted-foreground text-[10px] flex items-center gap-1 mt-1">
                        <Phone size={10} /> {booking.phone || "No phone"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="font-bold capitalize text-primary text-xs">
                        {booking.cylinderType || "standard"} Cylinder
                      </div>
                      <div
                        className={`mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tight ${paymentColors[booking.paymentStatus] || paymentColors.unpaid}`}
                      >
                        <CreditCard size={10} />{" "}
                        {booking.paymentMethod || "cash"} -{" "}
                        {booking.paymentStatus || "unpaid"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border capitalize ${config.color}`}
                      >
                        <StatusIcon size={14} />
                        {booking.status || "pending"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {(!booking.status || booking.status === "pending") && (
                          <div className="flex gap-1.5 mr-2 pr-2 border-r border-border">
                            <button
                              onClick={() =>
                                handleStatusChange(booking.id, "approved")
                              }
                              className="p-2 rounded-lg bg-green-500/10 text-green-600 hover:bg-green-500 hover:text-white transition-all"
                              title="Approve"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() =>
                                handleStatusChange(booking.id, "rejected")
                              }
                              className="p-2 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all"
                              title="Reject"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        )}
                        <select
                          className="text-xs border border-input rounded-lg py-2 px-3 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring font-bold h-10"
                          value={booking.status || "pending"}
                          onChange={(e) =>
                            handleStatusChange(booking.id, e.target.value)
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approve</option>
                          <option value="delivered">Deliver</option>
                          <option value="rejected">Reject</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

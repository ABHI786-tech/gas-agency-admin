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

  useEffect(() => {
    const q = query(collection(db, "booking-cylinder"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setBookings(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching bookings:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const statusConfig = {
    pending: {
      color: "bg-yellow-100 text-yellow-800",
      icon: Clock,
    },
    approved: {
      color: "bg-blue-100 text-blue-800",
      icon: CheckCircle,
    },
    delivered: {
      color: "bg-green-100 text-green-800",
      icon: Truck,
    },
    rejected: {
      color: "bg-red-100 text-red-800",
      icon: XCircle,
    },
  };

  const filteredBookings = bookings.filter((b) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      b.userId?.toLowerCase().includes(search) ||
      b.address?.toLowerCase().includes(search) ||
      b.cylinderType?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All Status" ||
      b.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const ref = doc(db, "booking-cylinder", bookingId);

      await updateDoc(ref, {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      alert("Status updated");
    } catch (err) {
      console.error(err);
      alert("Error updating status");
    }
  };

  return (
    <div className="bg-card shadow-sm rounded-xl border border-border overflow-hidden min-h-[500px] flex flex-col">
      {/* HEADER */}
      <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Manage Bookings</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Approve orders and manage deliveries
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={16}
            />

            <input
              type="text"
              placeholder="Search..."
              className="w-full border border-input rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary bg-background text-foreground placeholder:text-muted-foreground transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>  

          <select
            className="w-full border border-input rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground appearance-none pr-10 cursor-pointer"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.75rem center",
              backgroundSize: "1.25rem 1.25rem",
            }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Delivered</option>
            <option>Rejected</option>
          </select>
        </div>
      </div>

      {/* TABLE */}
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
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Cylinder</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border text-sm">
              {filteredBookings.map((booking) => {
                const status =
                  booking.status?.toLowerCase() || "pending";

                const config =
                  statusConfig[status] || statusConfig.pending;

                const StatusIcon = config.icon;

                const formattedDate = booking.createdAt?.toDate
                  ? format(booking.createdAt.toDate(), "MMM dd yyyy")
                  : "Recently";

                return (
                  <tr
                    key={booking.id}
                    className="hover:bg-muted/30 transition-colors group"
                  >
                    {/* ID */}
                    <td className="px-6 py-4">
                      <div className="font-medium">
                        #{booking.id.slice(-6).toUpperCase()}
                      </div>

                      <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <Calendar size={12} />
                        {formattedDate}
                      </div>
                    </td>

                    {/* ADDRESS */}
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin size={14} />
                        {booking.address}
                      </div>
                    </td>

                    {/* CYLINDER */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-blue-600">
                        {booking.cylinderType}
                      </div>

                      <div className="text-xs text-gray-500">
                        ₹{booking.amount}
                      </div>
                    </td>

                    {/* PAYMENT */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs">
                        <CreditCard size={12} />
                        {booking.paymentMethod}
                      </div>

                      <div className="text-xs mt-1 text-yellow-600">
                        {booking.paymentStatus}
                      </div>
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-4">
                      <div
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}
                      >
                        <StatusIcon size={12} />
                        {booking.status}
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            handleStatusChange(
                              booking.id,
                              "approved"
                            )
                          }
                          className="p-2 bg-green-700 rounded hover:bg-green-900 hover:text-white"
                        >
                          <Check size={14} />
                        </button>

                        <button
                          onClick={() =>
                            handleStatusChange(
                              booking.id,
                              "rejected"
                            )
                          }
                          className="p-2 bg-red-600 rounded hover:bg-red-900 hover:text-white"
                        >
                          <X size={14} />
                        </button>

                        {/* <select
                          className="border rounded px-2 py-1 text-xs"
                          value={booking.status}
                          onChange={(e) =>
                            handleStatusChange(
                              booking.id,
                              e.target.value
                            )
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="approved">
                            Approved
                          </option>
                          <option value="delivered">
                            Delivered
                          </option>
                          <option value="rejected">
                            Rejected
                          </option>
                        </select> */}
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
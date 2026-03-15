import {
  collection,
  query,
  onSnapshot,
  orderBy,
  limit,
  doc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  Users,
  FileText,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Check,
  X
} from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingBookings: 0,
    deliveredBookings: 0,
    lowCylinders: 0
  });
  console.log("stats", stats)

  const [recentBookings, setRecentBookings] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    let usersLoaded = false;
    let bookingsLoaded = false;

    const checkLoading = () => {
      if (usersLoaded && bookingsLoaded) {
        setLoading(false);
      }
    };

    /* ---------------- USERS QUERY ---------------- */

    const usersQuery = query(
      collection(db, "users"),
      orderBy("createdAt", "desc"),
      limit(6)
    );


    const unsubscribeUsers = onSnapshot(
      usersQuery,
      (snapshot) => {
        const usersList = [];
        let lowCount = 0;


        snapshot.forEach((doc) => {
          const data = doc.data();

          const cylindersRemaining = data.cylindersRemaining ?? 0;

          if (cylindersRemaining <= 2) lowCount++;

          usersList.push({
            id: doc.id,
            ...data
          });
        });

        setRecentUsers(usersList);

        setStats((prev) => ({
          ...prev,
          totalUsers: snapshot.size,
          lowCylinders: lowCount
        }));

        usersLoaded = true;
        checkLoading();
      },
      (error) => {
        console.error("Users fetch error:", error);
        usersLoaded = true;
        checkLoading();
      }
    );

    /* ---------------- BOOKINGS QUERY ---------------- */

    const bookingsQuery = query(
      collection(db, "booking-cylinder"),
      orderBy("requestedAt", "desc"),
      limit(5)
    );

    // console.log("bookingsQuery", bookingsQuery)

    const unsubscribeBookings = onSnapshot(
      bookingsQuery,
      (snapshot) => {

        const bookingsList = [];
        let pending = 0;
        let delivered = 0;

        snapshot.forEach((doc) => {
          const data = doc.data();

          if (data.status?.toLowerCase() === "pending") pending++;
          if (data.status?.toLowerCase() === "delivered") delivered++;

          bookingsList.push({
            id: doc.id,
            ...data
          });
        });

        setRecentBookings(bookingsList);
        console.log("bookingsList", bookingsList)
        console.log("setRecentBookings", recentBookings)


        setStats((prev) => ({
          ...prev,
          pendingBookings: pending,
          deliveredBookings: delivered
        }));

        bookingsLoaded = true;
        checkLoading();
      },
      (error) => {
        console.error("Bookings fetch error:", error);
        bookingsLoaded = true;
        checkLoading();
      }
    );

    return () => {
      unsubscribeUsers();
      unsubscribeBookings();
    };
  }, []);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      console.log('Dashboard: Updating status:', { bookingId, newStatus });
      const bookingRef = doc(db, 'booking-cylinder', bookingId);
      await updateDoc(bookingRef, { 
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      alert(`Dashboard: Status updated to ${newStatus}`);
    } catch (error) {
      console.error('Failed to update status', error);
      alert(`Dashboard Error: ${error.message}`);
    }
  };

  /* ---------------- UI CONFIG ---------------- */

  const statCards = [
    {
      name: "Total Users",
      stat: stats.totalUsers,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10"
    },
    {
      name: "Pending Bookings",
      stat: stats.pendingBookings,
      icon: FileText,
      color: "text-yellow-600",
      bg: "bg-yellow-100 dark:bg-yellow-900/30"
    },
    {
      name: "Delivered Cylinders",
      stat: stats.deliveredBookings,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-100 dark:bg-green-900/30"
    },
    {
      name: "Low Cylinders",
      stat: stats.lowCylinders,
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/10"
    }
  ];

  const statusStyle = (status) => {
    const s = status?.toLowerCase() || "pending";
    switch (s) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-blue-100 text-blue-700";
      case "delivered":
        return "bg-green-100 text-green-800";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const accountStatusConfig = {
    active: {
      label: "Active",
      icon: CheckCircle2,
      cls: "text-green-600 bg-green-100"
    },
    suspended: {
      label: "Suspended",
      icon: ShieldAlert,
      cls: "text-red-600 bg-red-100"
    },
    pending: {
      label: "Pending",
      icon: Clock,
      cls: "text-yellow-600 bg-yellow-100"
    }
  };

  return (
    <div className="space-y-6">

      {/* ---------------- STATS ---------------- */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

        {statCards.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.name}
              className="bg-card shadow-sm rounded-xl border border-border flex items-center p-5"
            >
              <div className={`p-3 rounded-xl ${item.bg} mr-4`}>
                <Icon className={item.color} size={24} />
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  {item.name}
                </p>

                <p className="text-2xl font-bold">
                  {loading ? "..." : item.stat}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------------- USERS + BOOKINGS ---------------- */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* -------- RECENT USERS -------- */}

        <div className="bg-card shadow-sm rounded-xl border border-border">

          <div className="px-6 py-5 border-b border-border flex justify-between items-center">

            <div>
              <h3 className="font-semibold text-lg">Recent Users</h3>
              <p className="text-sm text-muted-foreground">
                Latest registered customers
              </p>
            </div>

            <Link
              to="/users"
              className="text-primary text-sm flex items-center gap-1"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 text-center">Loading...</div>
          ) : (
            <ul className="divide-y">

              {recentUsers.map((user) => {

                const status = user.accountStatus || "pending";
                const cfg =
                  accountStatusConfig[status] ||
                  accountStatusConfig.pending;

                const StatusIcon = cfg.icon;

                const remaining = user.cylindersRemaining ?? 0;
                const allotted = user.cylindersAllotted ?? 12;

                const percent =
                  allotted > 0
                    ? (remaining / allotted) * 100
                    : 0;

                return (
                  <li
                    key={user.id}
                    className="flex items-center gap-4 px-6 py-4"
                  >
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="flex-1">

                      <div className="flex justify-between">

                        <p className="font-medium">
                          {user.name || "Unknown"}
                        </p>

                        <span
                          className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full ${cfg.cls}`}
                        >
                          <StatusIcon size={12} />
                          {cfg.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-1">

                        <span className="text-xs text-muted-foreground">
                          {user.phone || "No phone"}
                        </span>

                        <div className="flex items-center gap-1">

                          <div className="w-16 h-1.5 bg-muted rounded-full">
                            <div
                              className="bg-primary h-full rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  percent
                                )}%`
                              }}
                            />
                          </div>

                          <span className="text-xs">
                            {remaining}/{allotted}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* -------- RECENT BOOKINGS -------- */}

        <div className="bg-card shadow-sm rounded-xl border border-border">

          <div className="px-6 py-5 border-b border-border flex justify-between">

            <div>
              <h3 className="font-semibold text-lg">
                Recent Bookings
              </h3>

              <p className="text-sm text-muted-foreground">
                Latest 5 booking requests
              </p>
            </div>

            <Link
              to="/bookings"
              className="text-primary text-sm flex items-center gap-1"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 text-center">
              Loading bookings...
            </div>
          ) : (
            <table className="w-full text-sm">

              <thead className="bg-muted/40">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Customer</th>
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="px-6 py-3">
                      <div className="font-medium text-foreground">
                        {booking.userName || "Unknown"}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {booking.connectionId || "No ID"}
                      </div>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground tabular-nums">
                      {booking.requestedAt?.toDate
                        ? format(booking.requestedAt.toDate(), "MMM dd")
                        : "Today"}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-tighter rounded-full ${statusStyle(
                          booking.status
                        )}`}
                      >
                        {booking.status || "pending"}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {(!booking.status || booking.status === 'pending') && (
                          <div className="flex gap-1.5 mr-2 pr-2 border-r border-border">
                            <button 
                              onClick={() => handleStatusChange(booking.id, 'approved')}
                              className="p-1.5 rounded-lg bg-green-500/10 text-green-600 hover:bg-green-500 hover:text-white transition-all"
                              title="Approve"
                            >
                              <Check size={14} />
                            </button>
                            <button 
                              onClick={() => handleStatusChange(booking.id, 'rejected')}
                              className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all"
                              title="Reject"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                        <select 
                          value={booking.status || 'pending'}
                          onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                          className="text-[10px] font-bold bg-background border border-input rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-primary h-8"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approve</option>
                          <option value="delivered">Deliver</option>
                          <option value="rejected">Reject</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
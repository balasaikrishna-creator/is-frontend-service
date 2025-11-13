import { useState } from "react";
import { useAuth } from "../auth/AuthContext";

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"hotels" | "rooms" | "bookings">("hotels");
  const isAdmin = (user?.email || "").toLowerCase().includes("admin");

  if (!isAdmin) {
    return (
      <div className="container">
        <h2 className="page-title">Admin</h2>
        <div className="error-text">You do not have admin permissions.</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 className="page-title">Admin</h2>
      <div className="filters">
        <button onClick={() => setTab("hotels")} disabled={tab === "hotels"}>Hotels</button>
        <button onClick={() => setTab("rooms")} disabled={tab === "rooms"}>Rooms</button>
        <button onClick={() => setTab("bookings")} disabled={tab === "bookings"}>Bookings</button>
      </div>
      <div className="grid">
        {tab === "hotels" && (
          <div className="card"><div className="card-body"><div className="card-title-row"><div className="card-title">Manage Hotels</div></div><div className="card-meta">Add/edit/remove hotels (placeholder)</div></div></div>
        )}
        {tab === "rooms" && (
          <div className="card"><div className="card-body"><div className="card-title-row"><div className="card-title">Manage Rooms</div></div><div className="card-meta">Add/edit/remove rooms (placeholder)</div></div></div>
        )}
        {tab === "bookings" && (
          <div className="card"><div className="card-body"><div className="card-title-row"><div className="card-title">Manage Bookings</div></div><div className="card-meta">View/cancel bookings (placeholder)</div></div></div>
        )}
      </div>
    </div>
  );
}

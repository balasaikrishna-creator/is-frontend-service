import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { getUserBookings, updateBooking } from "../api/client";

export default function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isAdmin = (user?.email || "").toLowerCase().includes("admin");
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        let active = true;
        async function loadPending() {
            if (!user) {
                setPendingCount(0);
                localStorage.removeItem("pending_count");
                return;
            }
            try {
                const list = await getUserBookings(user.id);
                const pc = (list || []).filter(b => (b.status || '').toLowerCase() === 'pending').length;
                if (!active) return;
                setPendingCount(pc);
                if (pc > 0) localStorage.setItem('pending_count', String(pc));
                else localStorage.removeItem('pending_count');
            } catch {}
        }
        loadPending();
        return () => { active = false; };
    }, [user]);

    useEffect(() => {
        const handler = (e: BeforeUnloadEvent) => {
            const pc = Number(localStorage.getItem('pending_count') || '0');
            if (pc > 0) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, []);

    async function handleLogout() {
        try {
            if (user) {
                const list = await getUserBookings(user.id);
                const pending = (list || []).filter(b => (b.status || '').toLowerCase() === 'pending');
                if (pending.length > 0) {
                    const action = window.prompt(`You have ${pending.length} pending booking(s). Type 'confirm' to confirm them, 'cancel' to cancel them, or 'skip' to sign out without changes.`, 'confirm');
                    if (action && action.toLowerCase() === 'confirm') {
                        await Promise.all(pending.map(b => updateBooking(b.id, { status: 'Confirmed' })));
                    } else if (action && action.toLowerCase() === 'cancel') {
                        await Promise.all(pending.map(b => updateBooking(b.id, { status: 'Cancelled' })));
                    }
                }
            }
        } finally {
            logout();
            navigate('/login', { replace: true });
        }
    }

    return (
        <header style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 12,
            background: "linear-gradient(180deg, var(--accent) 0%, #4d5cff 100%)",
            color: "#fff",
            boxShadow: "0 6px 14px rgba(108,124,255,0.25)"
        }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Link
                    to={user ? "/" : "/login"}
                    style={{ textDecoration: "none", fontWeight: 700, color: '#fff' }}
                    onClick={(e) => {
                        if (user && location.pathname === "/") {
                            e.preventDefault();
                            window.dispatchEvent(new Event('refresh:hotels'));
                        }
                    }}
                >
                    IntelliStay
                </Link>
            </div>
            <div>
                {user ? (
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        <Link
                            to="/bookings"
                            style={{ textDecoration: "none", color: '#fff', position: 'relative' }}
                            onClick={(e) => {
                                if (location.pathname === "/bookings") {
                                    e.preventDefault();
                                    window.dispatchEvent(new Event('refresh:bookings'));
                                }
                            }}
                        >
                            Bookings
                            {pendingCount > 0 && (
                                <span style={{ marginLeft: 6, background: '#fff', color: '#1e293b', borderRadius: 12, padding: '0 6px', fontSize: 12, fontWeight: 700 }}>{pendingCount}</span>
                            )}
                        </Link>
                        {isAdmin && <Link to="/admin" style={{ textDecoration: "none", color: '#fff' }}>Admin</Link>}
                        <button onClick={() => navigate('/profile')} title="Profile" style={{ cursor: 'pointer' }}>👤</button>
                        <button onClick={handleLogout}>Logout</button>
                    </div>
                ) : (
                    <div style={{ display: "flex", gap: 12 }}>
                        <Link to="/login" style={{ color: '#fff' }}>Login</Link>
                        <Link to="/register" style={{ color: '#fff' }}>Register</Link>
                    </div>
                )}
            </div>
        </header>
    );
}

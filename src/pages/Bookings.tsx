import { useEffect, useState } from "react";
import type { Booking } from "../api/client";
import { deleteBookingById, getUserBookings, updateBooking } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookingsPage() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState<Set<number>>(new Set());

    async function loadBookings(uid: number) {
        setLoading(true);
        setError(null);
        try {
            const data = await getUserBookings(uid);
            setBookings(data);
        } catch {
            setError("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!user) return;
        loadBookings(user.id);
    }, [user]);

    useEffect(() => {
        function onRefresh() {
            if (user) loadBookings(user.id);
        }
        window.addEventListener('refresh:bookings', onRefresh);
        return () => window.removeEventListener('refresh:bookings', onRefresh);
    }, [user]);

    async function onSave(b: Booking) {
        const updated = await updateBooking(b.id, {
            check_in: b.check_in,
            check_out: b.check_out,
            guests: b.guests,
            status: b.status,
        });
        setBookings((prev) => prev.map((x) => (x.id === b.id ? updated : x)));
        setEditing((prev) => {
            const next = new Set(prev);
            next.delete(b.id);
            return next;
        });
    }

    async function onCancel(id: number) {
        await deleteBookingById(id);
        setBookings((prev) => prev.filter((x) => x.id !== id));
    }

    async function onCancelEdit(id: number) {
        if (!user) return;
        setLoading(true);
        try {
            const fresh = await getUserBookings(user.id);
            setBookings(fresh);
        } finally {
            setLoading(false);
            setEditing((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        }
    }

    return (
        <div style={{ padding: 16 }}>
            <h2
                className="page-title"
                style={{ cursor: user ? 'pointer' : undefined }}
                onClick={() => { if (user) loadBookings(user.id); }}
                tabIndex={0}
                onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && user) { e.preventDefault(); loadBookings(user.id); } }}
            >
                Bookings
            </h2>
            {loading && <div>Loading...</div>}
            {error && <div style={{ color: 'red' }}>{error}</div>}
            {bookings.length === 0 && !loading ? <div>No bookings</div> : null}
            <ul style={{ display: 'grid', gap: 12, padding: 0, listStyle: 'none' }}>
                {bookings.map((b) => (
                    <li key={b.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
                        <div style={{ display: 'grid', gap: 8 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Booking #{b.id} — status: {b.status}</span>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                        className="icon-btn"
                                        aria-label="Edit booking"
                                        title={editing.has(b.id) ? "Save" : "Edit"}
                                        onClick={() => {
                                            if (editing.has(b.id)) {
                                                onSave(b);
                                            } else {
                                                const next = new Set(editing);
                                                next.add(b.id);
                                                setEditing(next);
                                            }
                                        }}
                                        style={{ padding: 6 }}
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            {editing.has(b.id) ? (
                                                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                                            ) : (
                                                <>
                                                    <path d="M3 21h4l11-11-4-4L3 17v4z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
                                                    <path d="M14 7l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                                                </>
                                            )}
                                        </svg>
                                    </button>
                                    {(b.status || '').toLowerCase() === 'pending' && (
                                        <button
                                            className="icon-btn"
                                            aria-label="Confirm booking"
                                            title="Confirm booking"
                                            onClick={() => {
                                                updateBooking(b.id, { status: 'Confirmed' }).then((updated) => {
                                                    setBookings(prev => prev.map(x => x.id === b.id ? updated : x));
                                                });
                                            }}
                                            style={{ padding: 6 }}
                                        >
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </button>
                                    )}
                                    <button
                                        className="icon-btn"
                                        aria-label="Delete booking"
                                        title="Delete"
                                        onClick={() => onCancel(b.id)}
                                        style={{ padding: 6 }}
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M3 6h18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                                            <path d="M8 6V4h8v2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round"/>
                                            <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <label>Check-in <input type="date" value={b.check_in} disabled={!editing.has(b.id)} onChange={(e) => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, check_in: e.target.value } : x))} /></label>
                            <label>Check-out <input type="date" value={b.check_out} disabled={!editing.has(b.id)} onChange={(e) => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, check_out: e.target.value } : x))} /></label>
                            <label>Guests <input type="number" min={1} value={b.guests} disabled={!editing.has(b.id)} onChange={(e) => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, guests: Number(e.target.value) } : x))} /></label>
                            {editing.has(b.id) && (
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button onClick={() => onSave(b)}>Save</button>
                                    <button onClick={() => onCancelEdit(b.id)}>Cancel</button>
                                </div>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

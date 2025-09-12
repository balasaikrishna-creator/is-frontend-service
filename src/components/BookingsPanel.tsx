import { useEffect, useState } from "react";
import type { Booking } from "../api/client";
import { deleteBookingById, getUserBookings, updateBooking } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookingsPanel() {
	const { user } = useAuth();
	const [bookings, setBookings] = useState<Booking[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!user) return;
		setLoading(true);
		setError(null);
		getUserBookings(user.id)
			.then(setBookings)
			.catch(() => setError("Failed to load bookings"))
			.finally(() => setLoading(false));
	}, [user]);

	async function onSave(b: Booking) {
		const updated = await updateBooking(b.id, {
			check_in: b.check_in,
			check_out: b.check_out,
			guests: b.guests,
			status: b.status,
		});
		setBookings((prev) => prev.map((x) => (x.id === b.id ? updated : x)));
	}

	async function onCancel(id: number) {
		await deleteBookingById(id);
		setBookings((prev) => prev.filter((x) => x.id !== id));
	}

	return (
		<section style={{ marginTop: 24 }}>
			<h3>Your Bookings</h3>
			{loading && <div>Loading...</div>}
			{error && <div style={{ color: 'red' }}>{error}</div>}
			{bookings.length === 0 && !loading ? <div>No bookings yet</div> : null}
			<ul style={{ display: 'grid', gap: 12, padding: 0, listStyle: 'none' }}>
				{bookings.map((b) => (
					<li key={b.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
						<div style={{ display: 'grid', gap: 8 }}>
							<div>Booking #{b.id} — status: {b.status}</div>
							<label>Check-in <input type="date" value={b.check_in} onChange={(e) => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, check_in: e.target.value } : x))} /></label>
							<label>Check-out <input type="date" value={b.check_out} onChange={(e) => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, check_out: e.target.value } : x))} /></label>
							<label>Guests <input type="number" min={1} value={b.guests} onChange={(e) => setBookings(prev => prev.map(x => x.id === b.id ? { ...x, guests: Number(e.target.value) } : x))} /></label>
							<div style={{ display: 'flex', gap: 8 }}>
								<button onClick={() => onSave(b)}>Save</button>
								<button onClick={() => onCancel(b.id)} style={{ color: 'red' }}>Cancel Booking</button>
							</div>
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}



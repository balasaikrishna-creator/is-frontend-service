import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createBooking, getPaymentToken, listRooms, type Room, checkoutPayment } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function RoomsPage() {
	const { hotelId } = useParams<{ hotelId: string }>();
	const [rooms, setRooms] = useState<Room[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
	const [checkIn, setCheckIn] = useState("");
	const [checkOut, setCheckOut] = useState("");
	const [guests, setGuests] = useState("1");
	const navigate = useNavigate();
	const { user } = useAuth();

	useEffect(() => {
		if (!hotelId) return;
		setLoading(true);
		setError(null);
		listRooms(Number(hotelId))
			.then((data) => setRooms(data))
			.catch(() => setError("Failed to load rooms"))
			.finally(() => setLoading(false));
	}, [hotelId]);

	const canBook = useMemo(() => selectedRoomId && checkIn && checkOut && Number(guests) > 0, [selectedRoomId, checkIn, checkOut, guests]);

	async function onBookNow() {
		if (!user || !hotelId || !selectedRoomId) return;
		try {
			// Payment flow (simplified): get token, open prompt for nonce, checkout
			await getPaymentToken();
			const nonce = "fake-valid-nonce"; // as requested
			const price = rooms.find(r => r.id === selectedRoomId)?.price || 0;
			// In Braintree Sandbox, certain amounts (e.g., 2000.00, 2500.00) intentionally trigger declines.
			// Allow overriding the test amount via env to avoid sandbox decline triggers.
			const overrideAmount = (import.meta as any).env?.VITE_PAYMENT_TEST_AMOUNT as string | undefined;
			const amount = (overrideAmount && overrideAmount.trim().length > 0) ? overrideAmount : price.toFixed(2);
			await checkoutPayment(amount, nonce);
			await createBooking({
				user_id: user.id,
				hotel_id: Number(hotelId),
				room_id: selectedRoomId,
				check_in: checkIn,
				check_out: checkOut,
				guests: Number(guests),
				status: "Confirmed",
			});
			alert("Payment successful\nBooking successful");
			navigate("/", { replace: true });
		} catch (e: any) {
			const detail = e?.response?.data?.detail || e?.response?.data?.message || e?.message || 'Unknown error';
			console.error('Checkout/Booking failed:', e);
			alert(`Payment or booking failed: ${detail}`);
		}
	}

	return (
		<div style={{ padding: 16 }}>
			<h2>Rooms</h2>
			{loading && <div>Loading...</div>}
			{error && <div style={{ color: 'red' }}>{error}</div>}
			<ul style={{ display: 'grid', gap: 12, padding: 0, listStyle: 'none' }}>
				{rooms.map((r) => (
					<li key={r.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
						<label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
							<input type="radio" name="room" checked={selectedRoomId === r.id} onChange={() => setSelectedRoomId(r.id)} />
							<div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
								<strong>{r.name}</strong>
								<span>{r.room_type || 'Standard'} - ${r.price}</span>
							</div>
						</label>
					</li>
				))}
			</ul>

			<div style={{ display: 'grid', gap: 8, maxWidth: 360, marginTop: 16 }}>
				<label>Check-in <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></label>
				<label>Check-out <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} /></label>
				<label>Guests <input type="number" min={1} value={guests} onChange={(e) => setGuests(e.target.value)} /></label>
				<button onClick={onBookNow} disabled={!canBook}>Book Now</button>
			</div>
		</div>
	);
}



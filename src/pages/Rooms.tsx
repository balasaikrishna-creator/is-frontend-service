import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createBooking, getPaymentToken, listRooms, type Room, checkoutPayment } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import deluxeImg from "../../pictures/deluxe room.jpg";
import suiteImg from "../../pictures/suite room.jpg";
import standardImg from "../../pictures/standard room.jpg";

export default function RoomsPage() {
    const { hotelId } = useParams<{ hotelId: string }>();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [adults, setAdults] = useState("1");
    const [children, setChildren] = useState("0");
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

    function roomImage(r: Room) {
        const t = (r.room_type || r.name || "").toLowerCase();
        if (t.includes("deluxe")) return deluxeImg;
        if (t.includes("suite")) return suiteImg;
        return standardImg;
    }

    const canBook = useMemo(() => selectedRoomId && checkIn && checkOut && (Number(adults) + Number(children)) > 0, [selectedRoomId, checkIn, checkOut, adults, children]);

    async function onConfirmBooking() {
        if (!user || !hotelId || !selectedRoomId) return;
        try {
            await getPaymentToken();
            const nonce = "fake-valid-nonce";
            const price = rooms.find(r => r.id === selectedRoomId)?.price || 0;
            const overrideAmount = (import.meta as any).env?.VITE_PAYMENT_TEST_AMOUNT as string | undefined;
            const amount = (overrideAmount && overrideAmount.trim().length > 0) ? overrideAmount : price.toFixed(2);
            await checkoutPayment(amount, nonce);
            const guests = Number(adults) + Number(children);
            await createBooking({
                user_id: user.id,
                hotel_id: Number(hotelId),
                room_id: selectedRoomId,
                check_in: checkIn,
                check_out: checkOut,
                guests,
                status: "Confirmed",
            });
            alert("Payment successful\nBooking successful");
            setModalOpen(false);
            navigate("/", { replace: true });
        } catch (e: any) {
            const detail = e?.response?.data?.detail || e?.response?.data?.message || e?.message || 'Unknown error';
            console.error('Checkout/Booking failed:', e);
            alert(`Payment or booking failed: ${detail}`);
        }
    }

    function openBooking(roomId: number) {
        setSelectedRoomId(roomId);
        setModalOpen(true);
    }

    return (
        <div className="container">
            <h2 className="page-title">Rooms</h2>
            {loading && <div className="muted-text">Loading...</div>}
            {error && <div className="error-text">{error}</div>}
            <div className="grid">
                {rooms.map((r) => (
                    <div
                        key={r.id}
                        className="card"
                        style={{ cursor: 'pointer' }}
                        onClick={() => openBooking(r.id)}
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBooking(r.id); } }}
                    >
                        <div className="card-image-wrap">
                            <img className="card-image" src={roomImage(r)} alt={r.name} />
                        </div>
                        <div className="card-body">
                            <div className="card-title-row">
                                <span className="card-title">{r.name}</span>
                                <span className="muted-text">{r.room_type || 'Standard'} • ${r.price}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {modalOpen && (
                <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-title">Book Room</div>
                            <button className="modal-close" onClick={() => setModalOpen(false)}>Close</button>
                        </div>
                        <div className="field-grid">
                            <div className="field">
                                <label>Check-in</label>
                                <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                            </div>
                            <div className="field">
                                <label>Check-out</label>
                                <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                            </div>
                            <div className="field">
                                <label>Adults</label>
                                <input type="number" min={1} value={adults} onChange={(e) => setAdults(e.target.value)} />
                            </div>
                            <div className="field">
                                <label>Children</label>
                                <input type="number" min={0} value={children} onChange={(e) => setChildren(e.target.value)} />
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button onClick={() => setModalOpen(false)} className="modal-close">Cancel</button>
                            <button onClick={onConfirmBooking} disabled={!canBook}>Confirm Booking</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

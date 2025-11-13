import { useEffect, useState } from "react";
import type { Hotel } from "../api/client";
import { searchHotels } from "../api/client";
import { Link } from "react-router-dom";
import hotelImg from "../../pictures/hotel.jpg";

export default function HotelsPage() {
    const [city, setCity] = useState("");
    const [minPrice, setMinPrice] = useState<string>("");
    const [maxPrice, setMaxPrice] = useState<string>("");
    const [rating, setRating] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<Hotel[]>([]);

    async function runSearch() {
        setLoading(true);
        setError(null);
        try {
            const data = await searchHotels({
                city: city || undefined,
                min_price: minPrice ? Number(minPrice) : undefined,
                max_price: maxPrice ? Number(maxPrice) : undefined,
                rating: rating ? Number(rating) : undefined,
            });
            setResults(data);
        } catch (err: unknown) {
            setError("Failed to load hotels");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        runSearch();
    }, []);

    return (
        <div className="container">
            <h2
                className="page-title"
                style={{ cursor: 'pointer' }}
                onClick={runSearch}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); runSearch(); } }}
            >
                Hotels
            </h2>
            <div className="filters">
                <input className="input" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
                <input className="input" placeholder="Min Price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                <input className="input" placeholder="Max Price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                <input className="input" placeholder="Min Rating" value={rating} onChange={(e) => setRating(e.target.value)} />
                <button className="button" onClick={runSearch} disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </button>
            </div>
            {error && <div className="error-text">{error}</div>}
            {results.length === 0 && !loading ? <div className="muted-text">No results</div> : null}
            <div className="grid">
                {results.map((h) => (
                    <div
                        key={h.id}
                        className="card"
                        style={{ cursor: 'pointer' }}
                        onClick={() => { window.location.href = `/hotels/${h.id}/rooms`; }}
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.location.href = `/hotels/${h.id}/rooms`; } }}
                    >
                        <div className="card-image-wrap">
                            <img className="card-image" src={h.images?.[0] || hotelImg} alt={h.name} />
                        </div>
                        <div className="card-body">
                            <div className="card-title-row">
                                <Link to={`/hotels/${h.id}/rooms`} className="card-title">{h.name}</Link>
                                <span className="muted-text">{h.city}, {h.country}</span>
                            </div>
                            <div className="card-meta">Rating: {h.rating.toFixed(1)}</div>
                            <div className="card-meta">Price: ${h.price_min} - ${h.price_max}</div>
                            {Array.isArray((h as any).amenities) && (h as any).amenities.length > 0 && (
                                <div className="card-meta">Amenities: {(h as any).amenities.slice(0, 6).join(', ')}{(h as any).amenities.length > 6 ? '…' : ''}</div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

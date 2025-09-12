import { useEffect, useState } from "react";
import type { Hotel } from "../api/client";
import { searchHotels } from "../api/client";
import { Link } from "react-router-dom";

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
		// Initial load
		runSearch();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div style={{ padding: 16 }}>
			<h2>Hotels</h2>
			<div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
				<input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
				<input placeholder="Min Price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
				<input placeholder="Max Price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
				<input placeholder="Rating" value={rating} onChange={(e) => setRating(e.target.value)} />
				<button onClick={runSearch} disabled={loading}>
					{loading ? "Searching..." : "Search"}
				</button>
			</div>
			{error && <div style={{ color: "red" }}>{error}</div>}
			{results.length === 0 && !loading ? <div>No results</div> : null}
			<ul style={{ display: "grid", gap: 12, padding: 0, listStyle: "none" }}>
				{results.map((h) => (
					<li key={h.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
						<div style={{ display: "flex", justifyContent: "space-between" }}>
							<Link to={`/hotels/${h.id}/rooms`} style={{ fontWeight: 700, textDecoration: "none" }}>{h.name}</Link>
							<span>{h.city}, {h.country}</span>
						</div>
						<div>Rating: {h.rating.toFixed(1)}</div>
						<div>Price: {h.price_min} - {h.price_max}</div>
					</li>
				))}
			</ul>
		</div>
	);
}



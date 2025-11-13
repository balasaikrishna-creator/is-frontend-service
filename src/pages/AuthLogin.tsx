import { useState } from "react";
import { login, getProfile } from "../api/client";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function AuthLoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [result, setResult] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { setUser } = useAuth();

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setResult(null);
		try {
			const res = await login(email, password);
			const token = res?.access_token;
			if (token) {
				localStorage.setItem("token", token);
				setResult("Login successful");
				// Immediately fetch profile so Protected routes pass
				try {
					const profile = await getProfile();
					setUser(profile);
				} catch (_e) {}
				navigate("/", { replace: true });
				return;
			}
			setResult("Unexpected response");
		} catch (err: unknown) {
			setResult("Login failed");
		} finally {
			setLoading(false);
		}
	}

	return (
        <div className="container" style={{ display: 'grid', placeItems: 'center', minHeight: '70vh' }}>
            <div className="card" style={{ width: 380, maxWidth: '90%' }}>
                <div className="card-body">
                    <h2 className="page-title" style={{ textAlign: 'center' }}>Login</h2>
                    <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
                        <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        <button type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
                    </form>
                    <div style={{ marginTop: 10, textAlign: 'center' }}>
                        Don't have an account? <Link to="/register">Register</Link>
                    </div>
                    {result && <div style={{ marginTop: 8, textAlign: 'center' }}>{result}</div>}
                </div>
            </div>
        </div>
    );
}

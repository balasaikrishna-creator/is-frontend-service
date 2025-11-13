import { useState } from "react";
import { register } from "../api/client";
import { Link, useNavigate } from "react-router-dom";

export default function AuthRegisterPage() {
  const [email, setEmail] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      await register({ email, first_name: first, last_name: last, password });
      setResult("Registration successful. Redirecting to login...");
      setTimeout(() => navigate("/login", { replace: true }), 800);
    } catch (err: any) {
      const detail = err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Registration failed";
      setResult(String(detail));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ display: 'grid', placeItems: 'center', minHeight: '70vh' }}>
      <div className="card" style={{ width: 420, maxWidth: '92%' }}>
        <div className="card-body">
          <h2 className="page-title" style={{ textAlign: 'center' }}>Register</h2>
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: 10 }}>
            <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} />
            <input className="input" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} />
            <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
          </form>
          <div style={{ marginTop: 10, textAlign: 'center' }}>
            Already have an account? <Link to="/login">Login</Link>
          </div>
          {result && <div style={{ marginTop: 8, textAlign: 'center' }}>{result}</div>}
        </div>
      </div>
    </div>
  );
}

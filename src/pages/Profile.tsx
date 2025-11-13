import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { updateUser } from "../api/client";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [email, setEmail] = useState(user?.email || "");
  const [first, setFirst] = useState(user?.first_name || "");
  const [last, setLast] = useState(user?.last_name || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setResult(null);
    try {
      const updated = await updateUser(user.id, { email, first_name: first, last_name: last });
      setUser(updated);
      setResult("Profile updated");
    } catch (e: any) {
      const detail = e?.response?.data?.detail || e?.response?.data?.message || e?.message || "Update failed";
      setResult(String(detail));
    } finally {
      setLoading(false);
    }
  }

  function onChangePassword(e: React.FormEvent) {
    e.preventDefault();
    alert("Password reset is not available in this build.");
  }

  if (!user) return (
    <div className="container"><div className="error-text">You are not logged in.</div></div>
  );

  return (
    <div className="container" style={{ display: 'grid', gap: 16 }}>
      <h2 className="page-title">Your Profile</h2>
      <div className="grid" style={{ gridTemplateColumns: '1fr', gap: 16 }}>
        <div className="card">
          <div className="card-body">
            <div className="card-title-row"><div className="card-title">Profile details</div></div>
            <form onSubmit={onSave} style={{ display: 'grid', gap: 10, marginTop: 8 }}>
              <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr 1fr' }}>
                <input className="input" placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} />
                <input className="input" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save changes'}</button>
              </div>
            </form>
            {result && <div style={{ marginTop: 8 }}>{result}</div>}
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <div className="card-title-row"><div className="card-title">Reset password</div></div>
            <form onSubmit={onChangePassword} style={{ display: 'grid', gap: 10, marginTop: 8 }}>
              <input className="input" type="password" placeholder="Current password" />
              <input className="input" type="password" placeholder="New password" />
              <input className="input" type="password" placeholder="Confirm new password" />
              <button type="submit">Update password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

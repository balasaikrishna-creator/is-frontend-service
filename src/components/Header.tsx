import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Header() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	return (
		<header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, borderBottom: "1px solid #eee" }}>
			<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
				<Link to={user ? "/" : "/login"} style={{ textDecoration: "none", fontWeight: 700 }}>IntelliStay</Link>
			</div>
			<div>
				{user ? (
				<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
					<Link to="/" style={{ textDecoration: "none" }}>Hotels</Link>
					<Link to="/bookings" style={{ textDecoration: "none" }}>Bookings</Link>
					<Link to="/chat" style={{ textDecoration: "none" }}>AI Assistant</Link>
					<button onClick={() => navigate('/profile')} title="Profile" style={{ cursor: 'pointer' }}>👤</button>
					<button onClick={() => { logout(); navigate('/login'); }}>Logout</button>
				</div>
				) : (
					<div style={{ display: "flex", gap: 12 }}>
						<Link to="/login">Login</Link>
						<Link to="/register">Register</Link>
					</div>
				)}
			</div>
		</header>
	);
}



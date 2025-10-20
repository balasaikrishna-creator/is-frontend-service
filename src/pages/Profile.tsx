import { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { updateUser, deleteUser, type UserProfile } from "../api/client";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
	const { user, setUser, logout } = useAuth();
	const navigate = useNavigate();
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState({
		email: "",
		first_name: "",
		last_name: ""
	});
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState<string | null>(null);

	useEffect(() => {
		if (user) {
			setFormData({
				email: user.email,
				first_name: user.first_name,
				last_name: user.last_name
			});
		}
	}, [user]);

	const handleUpdate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!user) return;

		setLoading(true);
		setMessage(null);

		try {
			const updatedUser = await updateUser(user.id, formData);
			setUser(updatedUser);
			setIsEditing(false);
			setMessage("Profile updated successfully!");
		} catch (error: any) {
			setMessage(error.response?.data?.detail || "Failed to update profile");
		} finally {
			setLoading(false);
		}
	};

	const handleDelete = async () => {
		if (!user || !confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
			return;
		}

		setLoading(true);
		try {
			await deleteUser(user.id);
			logout();
			navigate("/login");
		} catch (error: any) {
			setMessage(error.response?.data?.detail || "Failed to delete account");
		} finally {
			setLoading(false);
		}
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
	};

	if (!user) {
		return <div>Please log in to view your profile.</div>;
	}

	return (
		<div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
			<h2>User Profile</h2>
			
			{message && (
				<div style={{
					padding: "12px",
					marginBottom: "16px",
					backgroundColor: message.includes("success") ? "#d4edda" : "#f8d7da",
					color: message.includes("success") ? "#155724" : "#721c24",
					borderRadius: "4px",
					border: `1px solid ${message.includes("success") ? "#c3e6cb" : "#f5c6cb"}`
				}}>
					{message}
				</div>
			)}

			<div style={{ display: "grid", gap: "20px" }}>
				{/* Profile Information */}
				<div style={{
					padding: "20px",
					border: "1px solid #ddd",
					borderRadius: "8px",
					backgroundColor: "#f9f9f9"
				}}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
						<h3 style={{ margin: 0 }}>Personal Information</h3>
						<button
							onClick={() => setIsEditing(!isEditing)}
							style={{
								padding: "8px 16px",
								backgroundColor: isEditing ? "#6c757d" : "#007bff",
								color: "white",
								border: "none",
								borderRadius: "4px",
								cursor: "pointer"
							}}
						>
							{isEditing ? "Cancel" : "Edit"}
						</button>
					</div>

					{isEditing ? (
						<form onSubmit={handleUpdate} style={{ display: "grid", gap: "12px" }}>
							<input
								type="email"
								name="email"
								placeholder="Email"
								value={formData.email}
								onChange={handleChange}
								required
								style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
							/>
							<input
								type="text"
								name="first_name"
								placeholder="First Name"
								value={formData.first_name}
								onChange={handleChange}
								required
								style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
							/>
							<input
								type="text"
								name="last_name"
								placeholder="Last Name"
								value={formData.last_name}
								onChange={handleChange}
								required
								style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
							/>
							<div style={{ display: "flex", gap: "8px" }}>
								<button
									type="submit"
									disabled={loading}
									style={{
										padding: "8px 16px",
										backgroundColor: "#28a745",
										color: "white",
										border: "none",
										borderRadius: "4px",
										cursor: "pointer"
									}}
								>
									{loading ? "Saving..." : "Save Changes"}
								</button>
								<button
									type="button"
									onClick={() => setIsEditing(false)}
									style={{
										padding: "8px 16px",
										backgroundColor: "#6c757d",
										color: "white",
										border: "none",
										borderRadius: "4px",
										cursor: "pointer"
									}}
								>
									Cancel
								</button>
							</div>
						</form>
					) : (
						<div style={{ display: "grid", gap: "8px" }}>
							<div><strong>Email:</strong> {user.email}</div>
							<div><strong>First Name:</strong> {user.first_name}</div>
							<div><strong>Last Name:</strong> {user.last_name}</div>
							<div><strong>User ID:</strong> {user.id}</div>
						</div>
					)}
				</div>


				{/* Danger Zone */}
				<div style={{
					padding: "20px",
					border: "1px solid #dc3545",
					borderRadius: "8px",
					backgroundColor: "#f8d7da"
				}}>
					<h3 style={{ margin: "0 0 16px 0", color: "#721c24" }}>Danger Zone</h3>
					<p style={{ margin: "0 0 16px 0", color: "#721c24" }}>
						Once you delete your account, there is no going back. Please be certain.
					</p>
					<button
						onClick={handleDelete}
						disabled={loading}
						style={{
							padding: "8px 16px",
							backgroundColor: "#dc3545",
							color: "white",
							border: "none",
							borderRadius: "4px",
							cursor: loading ? "not-allowed" : "pointer",
							opacity: loading ? 0.6 : 1
						}}
					>
						{loading ? "Deleting..." : "Delete Account"}
					</button>
				</div>
			</div>
		</div>
	);
}

import { useState } from "react";
import { register } from "../api/client";
import { useNavigate, Link } from "react-router-dom";

export default function AuthRegisterPage() {
	const [formData, setFormData] = useState({
		email: "",
		first_name: "",
		last_name: "",
		password: "",
		confirmPassword: ""
	});
	const [result, setResult] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const navigate = useNavigate();

	const validateForm = () => {
		const newErrors: Record<string, string> = {};
		
		if (!formData.email) {
			newErrors.email = "Email is required";
		} else if (!/\S+@\S+\.\S+/.test(formData.email)) {
			newErrors.email = "Email is invalid";
		}
		
		if (!formData.first_name) {
			newErrors.first_name = "First name is required";
		}
		
		if (!formData.last_name) {
			newErrors.last_name = "Last name is required";
		}
		
		if (!formData.password) {
			newErrors.password = "Password is required";
		} else if (formData.password.length < 6) {
			newErrors.password = "Password must be at least 6 characters";
		}
		
		if (formData.password !== formData.confirmPassword) {
			newErrors.confirmPassword = "Passwords do not match";
		}
		
		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!validateForm()) return;
		
		setLoading(true);
		setResult(null);
		try {
			await register({
				email: formData.email,
				first_name: formData.first_name,
				last_name: formData.last_name,
				password: formData.password
			});
			setResult("Registration successful! Please login.");
			setTimeout(() => navigate("/login"), 2000);
		} catch (err: any) {
			setResult(err.response?.data?.detail || "Registration failed");
		} finally {
			setLoading(false);
		}
	}

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
		// Clear error when user starts typing
		if (errors[name]) {
			setErrors(prev => ({ ...prev, [name]: "" }));
		}
	};

	return (
		<div style={{ padding: 16 }}>
			<h2>Register</h2>
			<form onSubmit={onSubmit} style={{ display: "grid", gap: 8, maxWidth: 320 }}>
				<input 
					placeholder="Email" 
					name="email"
					type="email"
					value={formData.email} 
					onChange={handleChange}
					style={{ borderColor: errors.email ? "red" : undefined }}
				/>
				{errors.email && <div style={{ color: "red", fontSize: "12px" }}>{errors.email}</div>}
				
				<input 
					placeholder="First Name" 
					name="first_name"
					value={formData.first_name} 
					onChange={handleChange}
					style={{ borderColor: errors.first_name ? "red" : undefined }}
				/>
				{errors.first_name && <div style={{ color: "red", fontSize: "12px" }}>{errors.first_name}</div>}
				
				<input 
					placeholder="Last Name" 
					name="last_name"
					value={formData.last_name} 
					onChange={handleChange}
					style={{ borderColor: errors.last_name ? "red" : undefined }}
				/>
				{errors.last_name && <div style={{ color: "red", fontSize: "12px" }}>{errors.last_name}</div>}
				
				<input 
					placeholder="Password" 
					name="password"
					type="password" 
					value={formData.password} 
					onChange={handleChange}
					style={{ borderColor: errors.password ? "red" : undefined }}
				/>
				{errors.password && <div style={{ color: "red", fontSize: "12px" }}>{errors.password}</div>}
				
				<input 
					placeholder="Confirm Password" 
					name="confirmPassword"
					type="password" 
					value={formData.confirmPassword} 
					onChange={handleChange}
					style={{ borderColor: errors.confirmPassword ? "red" : undefined }}
				/>
				{errors.confirmPassword && <div style={{ color: "red", fontSize: "12px" }}>{errors.confirmPassword}</div>}
				
				<button type="submit" disabled={loading}>
					{loading ? "Registering..." : "Register"}
				</button>
			</form>
			<div style={{ marginTop: 8 }}>
				Already have an account? <Link to="/login">Login</Link>
			</div>
			{result && <div style={{ marginTop: 8, color: result.includes("successful") ? "green" : "red" }}>{result}</div>}
		</div>
	);
}

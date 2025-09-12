import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Protected({ children }: { children: React.ReactNode }) {
	const { user } = useAuth();
	if (!user) return <Navigate to="/login" replace />;
	return <>{children}</>;
}




import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
	baseURL: apiBaseUrl,
	headers: {
		"Content-Type": "application/json",
	},
});

// Attach auth token if present
api.interceptors.request.use((config) => {
	const token = localStorage.getItem("token");
	if (token) {
		config.headers = config.headers || {};
		(config.headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
	}
	return config;
});

export type Hotel = {
	id: number;
	name: string;
	description?: string | null;
	city: string;
	country: string;
	price_min: number;
	price_max: number;
	rating: number;
	amenities: string[];
	images: string[];
};

export async function searchHotels(params: {
	city?: string;
	min_price?: number;
	max_price?: number;
	rating?: number;
}): Promise<Hotel[]> {
	const response = await api.get("/api/hotels/search", { params });
	return response.data as Hotel[];
}

export async function getHotelById(hotelId: number): Promise<Hotel> {
	const res = await api.get(`/api/hotels/${hotelId}`);
	return res.data as Hotel;
}

export type Room = {
	id: number;
	name: string;
	room_type?: string;
	price: number;
	hotel_id: number;
};

export async function listRooms(hotelId: number): Promise<Room[]> {
	const res = await api.get(`/api/rooms/hotel/${hotelId}`);
	return res.data as Room[];
}


export type LoginResponse = { access_token: string; token_type: string };
export async function login(email: string, password: string): Promise<LoginResponse> {
	const res = await api.post("/api/auth/login", { email, password });
	return res.data as LoginResponse;
}

export type RegisterPayload = { email: string; first_name: string; last_name: string; password: string };
export async function register(payload: RegisterPayload) {
	const res = await api.post("/api/auth/register", payload);
	return res.data;
}

export type UserProfile = { id: number; email: string; first_name: string; last_name: string };
export async function getProfile(): Promise<UserProfile> {
	const res = await api.get("/api/auth/profile");
	return res.data as UserProfile;
}

export type BookingPayload = {
	user_id: number;
	hotel_id: number;
	room_id: number;
	check_in: string;
	check_out: string;
	guests: number;
	status: string;
};
export async function createBooking(payload: BookingPayload) {
	const res = await api.post("/api/bookings/", payload);
	return res.data;
}

export type Booking = {
	id: number;
	user_id: number;
	hotel_id: number;
	room_id: number;
	check_in: string;
	check_out: string;
	guests: number;
	status: string;
};

export async function getUserBookings(userId: number): Promise<Booking[]> {
	const res = await api.get(`/api/bookings/user/${userId}`);
	return res.data as Booking[];
}

export async function updateBooking(bookingId: number, data: Partial<Pick<Booking, 'check_in' | 'check_out' | 'guests' | 'status'>>): Promise<Booking> {
	const res = await api.put(`/api/bookings/${bookingId}`, data);
	return res.data as Booking;
}

export async function deleteBookingById(bookingId: number): Promise<Booking> {
	const res = await api.delete(`/api/bookings/${bookingId}`);
	return res.data as Booking;
}

export async function getPaymentToken(): Promise<{ client_token: string }> {
	const res = await api.get("/api/payments/token");
	return res.data as { client_token: string };
}

export async function checkoutPayment(amount: string, payment_method_nonce: string): Promise<{ transaction_id: string }>{
	const payload = { amount, payment_method_nonce };
	const res = await api.post("/api/payments/checkout", payload);
	return res.data as { transaction_id: string };
}

export async function updateUser(userId: number, data: { email: string; first_name: string; last_name: string }) {
	const res = await api.put(`/api/users/${userId}`, data);
	return res.data as UserProfile;
}

export async function deleteUser(userId: number) {
	const res = await api.delete(`/api/users/${userId}`);
	return res.data as UserProfile;
}


// Chat API types and functions
export type ChatMessageRequest = {
	message: string;
	session_id?: string;
	user_id?: number;
};

export type HotelRecommendation = {
	id: number;
	name: string;
	city: string;
	rating: number;
	price_range: string;
	description?: string;
	amenities?: string[];
};

export type ChatResponse = {
	response: string;
	session_id: string;
	recommendations: HotelRecommendation[];
	conversation_context?: Record<string, any>;
};

export type ChatMessage = {
	role: 'user' | 'assistant';
	content: string;
	timestamp?: string;
};

export type ChatSessionResponse = {
	session_id: string;
	user_id?: number;
	messages: ChatMessage[];
	created_at: string;
	updated_at: string;
};

export async function sendChatMessage(request: ChatMessageRequest): Promise<ChatResponse> {
	const res = await api.post("/api/chat/message", request);
	return res.data as ChatResponse;
}

export async function getChatSession(sessionId: string): Promise<ChatSessionResponse> {
	const res = await api.get(`/api/chat/session/${sessionId}`);
	return res.data as ChatSessionResponse;
}

export async function deleteChatSession(sessionId: string): Promise<{ message: string }> {
	const res = await api.delete(`/api/chat/session/${sessionId}`);
	return res.data as { message: string };
}



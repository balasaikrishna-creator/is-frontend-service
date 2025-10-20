import { useState, useEffect, useRef } from "react";
import { sendChatMessage, getChatSession, type ChatMessage, type ChatResponse, type HotelRecommendation } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function ChatPage() {
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [inputMessage, setInputMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [sessionId, setSessionId] = useState<string | null>(null);
	const [recommendations, setRecommendations] = useState<HotelRecommendation[]>([]);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const { user } = useAuth();

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	useEffect(() => {
		// Initialize with welcome message
		if (messages.length === 0) {
			setMessages([{
				role: "assistant",
				content: "Hello! I'm your IntelliStay travel assistant. I can help you find the perfect hotel for your trip. What are you looking for?",
				timestamp: new Date().toISOString()
			}]);
		}
	}, []);

	const handleSendMessage = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!inputMessage.trim() || isLoading) return;

		const userMessage: ChatMessage = {
			role: "user",
			content: inputMessage,
			timestamp: new Date().toISOString()
		};

		setMessages(prev => [...prev, userMessage]);
		setInputMessage("");
		setIsLoading(true);

		try {
			const response: ChatResponse = await sendChatMessage({
				message: inputMessage,
				session_id: sessionId || undefined,
				user_id: user?.id
			});

			// Update session ID if this is the first message
			if (!sessionId) {
				setSessionId(response.session_id);
			}

			// Add assistant response
			const assistantMessage: ChatMessage = {
				role: "assistant",
				content: response.response,
				timestamp: new Date().toISOString()
			};

			setMessages(prev => [...prev, assistantMessage]);
			setRecommendations(response.recommendations || []);
		} catch (error) {
			console.error("Error sending message:", error);
			const errorMessage: ChatMessage = {
				role: "assistant",
				content: "Sorry, I'm having trouble processing your request. Please try again.",
				timestamp: new Date().toISOString()
			};
			setMessages(prev => [...prev, errorMessage]);
		} finally {
			setIsLoading(false);
		}
	};

	const formatTime = (timestamp?: string) => {
		if (!timestamp) return "";
		return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	};

	return (
		<div style={{ 
			display: "flex", 
			flexDirection: "column", 
			height: "calc(100vh - 120px)", 
			maxWidth: "800px", 
			margin: "0 auto",
			padding: "20px"
		}}>
			<h2 style={{ marginBottom: "20px", textAlign: "center" }}>IntelliStay AI Assistant</h2>
			
			{/* Chat Messages */}
			<div style={{
				flex: 1,
				overflowY: "auto",
				border: "1px solid #ddd",
				borderRadius: "8px",
				padding: "16px",
				marginBottom: "16px",
				backgroundColor: "#f9f9f9"
			}}>
				{messages.map((message, index) => (
					<div
						key={index}
						style={{
							display: "flex",
							justifyContent: message.role === "user" ? "flex-end" : "flex-start",
							marginBottom: "12px"
						}}
					>
						<div
							style={{
								maxWidth: "70%",
								padding: "12px 16px",
								borderRadius: "18px",
								backgroundColor: message.role === "user" ? "#007bff" : "#e9ecef",
								color: message.role === "user" ? "white" : "black",
								wordWrap: "break-word"
							}}
						>
							<div style={{ whiteSpace: "pre-wrap" }}>{message.content}</div>
							{message.timestamp && (
								<div style={{
									fontSize: "11px",
									opacity: 0.7,
									marginTop: "4px"
								}}>
									{formatTime(message.timestamp)}
								</div>
							)}
						</div>
					</div>
				))}
				{isLoading && (
					<div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "12px" }}>
						<div style={{
							padding: "12px 16px",
							borderRadius: "18px",
							backgroundColor: "#e9ecef",
							color: "#666"
						}}>
							Typing...
						</div>
					</div>
				)}
				<div ref={messagesEndRef} />
			</div>

			{/* Hotel Recommendations */}
			{recommendations.length > 0 && (
				<div style={{
					marginBottom: "16px",
					padding: "16px",
					border: "1px solid #ddd",
					borderRadius: "8px",
					backgroundColor: "white"
				}}>
					<h4 style={{ margin: "0 0 12px 0", color: "#007bff" }}>Recommended Hotels</h4>
					<div style={{ display: "grid", gap: "8px" }}>
						{recommendations.map((hotel) => (
							<div key={hotel.id} style={{
								padding: "12px",
								border: "1px solid #eee",
								borderRadius: "6px",
								backgroundColor: "#f8f9fa"
							}}>
								<div style={{ fontWeight: "bold", marginBottom: "4px", color: "darkgoldenrod" }}>
									{hotel.name} ({hotel.rating}★)
								</div>
								<div style={{ fontSize: "14px", color: "#666", marginBottom: "4px" }}>
									{hotel.city} • {hotel.price_range}
								</div>
								{hotel.description && (
									<div style={{ fontSize: "13px", color: "#555" }}>
										{hotel.description}
									</div>
								)}
								{hotel.amenities && hotel.amenities.length > 0 && (
									<div style={{ fontSize: "12px", color: "#007bff", marginTop: "4px" }}>
										Amenities: {hotel.amenities.join(", ")}
									</div>
								)}
							</div>
						))}
					</div>
				</div>
			)}

			{/* Input Form */}
			<form onSubmit={handleSendMessage} style={{ display: "flex", gap: "8px" }}>
				<input
					type="text"
					value={inputMessage}
					onChange={(e) => setInputMessage(e.target.value)}
					placeholder="Ask me about hotels, destinations, or travel..."
					disabled={isLoading}
					style={{
						flex: 1,
						padding: "12px 16px",
						border: "1px solid #ddd",
						borderRadius: "24px",
						outline: "none",
						fontSize: "14px"
					}}
				/>
				<button
					type="submit"
					disabled={isLoading || !inputMessage.trim()}
					style={{
						padding: "12px 24px",
						backgroundColor: "#007bff",
						color: "white",
						border: "none",
						borderRadius: "24px",
						cursor: "pointer",
						fontSize: "14px",
						opacity: isLoading || !inputMessage.trim() ? 0.6 : 1
					}}
				>
					Send
				</button>
			</form>
		</div>
	);
}

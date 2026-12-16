
import { connectSocket, disconnectSocket } from "./services/socketService";

const socket = connectSocket();
console.log("Socket test file executed");
console.log("Socket instance:", socket);

socket.on("connect", () => {
  console.log("Socket connected:", socket.id);
});

socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message);
});

socket.on("alert", (data) => {
  console.log("Alert received:", data);
});

socket.on("live_occupancy", (data) => {
  console.log("Live occupancy received:", data);
});

// Run disconnectSocket() when you want to disconnect.

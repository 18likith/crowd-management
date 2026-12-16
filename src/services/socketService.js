
import { io } from "socket.io-client";

const SOCKET_URL = "https://hiring-dev.internal.kloudspot.com";

let socket;

export const connectSocket = () => {
  if (socket) return socket;

  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Authentication token not found");
  }

  socket = io(SOCKET_URL, {
    extraHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

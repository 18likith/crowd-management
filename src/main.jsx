
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import Providers from "./app/providers";
//import "./index.css";
import "./styles/global.css";
//import "./testSocket";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Providers>
      <App />
    </Providers>
  </React.StrictMode>
);

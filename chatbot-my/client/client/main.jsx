import React from "react";
import ReactDOM from "react-dom/client";
import App from "./src/App";
import "./index.css"; // optional global styles

// Mount the App into the #root element in index.html
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
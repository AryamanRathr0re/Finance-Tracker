import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { Upload } from "./upload/Upload.jsx";
import { TransactionsProvider } from "./state/TransactionsContext.jsx";

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/upload", element: <Upload /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TransactionsProvider>
      <RouterProvider router={router} />
    </TransactionsProvider>
  </StrictMode>
);

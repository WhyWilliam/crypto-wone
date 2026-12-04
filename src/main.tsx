import { createRoot } from "react-dom/client";
import { App } from "./demo/App";
import "./demo/demo.css";
import "./demo/workplace.css";
import "./demo/dashboard.css";

createRoot(document.getElementById("root")!).render(<App />);

import "@xyflow/react/dist/style.css";
import { Flow } from "../pages/Flow/Flow";
import { AuthProvider } from "../shared/context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <div style={{ width: "100vw", height: "100vh" }}>
        <Flow />
      </div>
    </AuthProvider>
  );
}

import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { UiProvider } from "./context/UiContext";
import ToastContainer from "./components/common/ToastContainer";

export default function App() {
  return (
    <AuthProvider>
      <UiProvider>
        <AppRoutes />
        <ToastContainer />
      </UiProvider>
    </AuthProvider>
  );
}

import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MobileMenu from "./MobileMenu";

export default function MainLayout({ children }) {
  const { pathname } = useLocation();
  const title = pathname.replace("/", "") || "dashboard";

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex flex-1 flex-col pb-14 md:pb-0">
        <Navbar title={title.charAt(0).toUpperCase() + title.slice(1)} />
        <main className="p-4">{children}</main>
      </div>
      <MobileMenu />
    </div>
  );
}

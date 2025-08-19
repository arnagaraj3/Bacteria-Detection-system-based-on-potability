import { BrowserRouter as Router, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import DeveloperSidebar from "./components/DeveloperSidebar";
import AnimatedRoutes from "./pages/AnimatedRoutes";

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(localStorage.getItem("isUserLoggedIn") === "true");
  const [isDeveloperLoggedIn, setIsDeveloperLoggedIn] = useState(localStorage.getItem("isDeveloperLoggedIn") === "true");
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  useEffect(() => {
    setIsSidebarOpen(false); // Auto-close sidebar on route change
  }, [location.pathname]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const isAuthPage = location.pathname === "/" || location.pathname === "/register";

  return (
    <div className="flex h-screen">
      {!isAuthPage && isUserLoggedIn && (
        <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      )}
      {!isAuthPage && isDeveloperLoggedIn && (
        <DeveloperSidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      )}

      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen && !isAuthPage ? "ml-64" : ""}`}>
        {!isAuthPage && (isUserLoggedIn || isDeveloperLoggedIn) ? <Navbar toggleSidebar={toggleSidebar} /> : null}
        <AnimatedRoutes 
          isUserLoggedIn={isUserLoggedIn} 
          isDeveloperLoggedIn={isDeveloperLoggedIn} 
          setIsUserLoggedIn={setIsUserLoggedIn} 
          setIsDeveloperLoggedIn={setIsDeveloperLoggedIn} 
        />
      </div>
    </div>
  );
}



export default App;

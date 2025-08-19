import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import ChatbotComponent from "../components/chatbot/ChatbotComponent";

const Home = () => {
  const navigate = useNavigate();

  const handleGoToDashboard = () => {
    const isDev = localStorage.getItem("isDeveloperLoggedIn") === "true";
    const isUser = localStorage.getItem("isUserLoggedIn") === "true";

    if (isDev) {
      navigate("/developer-dashboard");
    } else if (isUser) {
      navigate("/dashboard");
    } else {
      navigate("/");  // fallback
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-[var(--color-bg)] text-[var(--color-text)] relative">
      {/* ✅ Title */}
      <h1 className="text-3xl font-extrabold text-[var(--color-primary)] dark:text-[var(--color-accent)] text-center">
        Bacteria Detection System
      </h1>

      {/* ✅ Subtitle */}
      <p className="text-[var(--color-secondary)] mt-3 text-lg text-center">
        Analyze water quality and determine potability with advanced machine learning.
      </p>

      {/* ✅ Go to Dashboard */}
      <button
        onClick={handleGoToDashboard}
        className="mt-6 px-6 py-3 bg-[var(--color-primary)] dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-500 transition shadow-lg"
      >
        Go to Dashboard
      </button>

      {/* ✅ Video */}
      <div className="mt-10 w-full max-w-3xl">
        <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
          <iframe
            className="absolute top-0 left-0 w-full h-full rounded-lg shadow-lg"
            src="https://www.youtube.com/embed/J_frItC9WOQ?si=5mjnw1R3kXyZMaIZ"
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          ></iframe>
        </div>
      </div>

      {/* ✅ Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-5xl w-full">
        {[
          { title: "Real-time Analysis", desc: "Get instant results on potability with manual or file input." },
          { title: "ML-Powered Accuracy", desc: "Utilizes classification and regression for precise predictions." },
          { title: "Developer Dashboard", desc: "Manage data, view reports, and perform CRUD operations." },
        ].map((item, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400">{item.title}</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* ✅ Chatbot */}
      <ChatbotComponent />
    </div>
  );
};

export default Home;

import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaCalendarCheck,
  FaUserGraduate,
  FaBars,
  FaTimes,
  FaHome,
  FaUserShield,
  FaTrophy,
} from "react-icons/fa";
import { MdContactMail } from "react-icons/md";
import AbhLogo from "../assets/Logo-images/Abhyudaya.png";

const Sidebar = () => {
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const sidebarRef = useRef(null);
  const [active, setActive] = useState(location.pathname);
  const [hoveredItem, setHoveredItem] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setIsSidebarOpen(!mobile);

      if (sidebarRef.current) {
        const width = sidebarRef.current.offsetWidth;
        document.documentElement.style.setProperty(
          "--sidebar-width",
          mobile ? "0px" : `${width}px`,
        );
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setActive(location.pathname);
  }, [location.pathname]);

  // 🔥 UPDATED NAV ITEMS
  const navItems = [
    {
      id: "home",
      icon: <FaHome size={20} color="white" />,
      label: "Home",
      path: "/",
    },
    {
      id: "event",
      icon: <FaCalendarCheck size={20} color="white" />,
      label: "Events",
      path: "/events",
    },

    {
      id: "payment",
      icon: <MdContactMail size={20} color="white" />,
      label: "Payment Admin",
      path: "/payment",
    },
    {
      id: "ca-requests",
      icon: <FaUserShield size={20} color="white" />,
      label: "CA Requests",
      path: "/admin/ca-requests",
    },
    {
      id: "ambassadors",
      icon: <FaUserGraduate size={20} color="white" />,
      label: "Ambassadors",
      path: "/admin/ambassadors",
    },
    {
      id: "leaderboard",
      icon: <FaTrophy size={20} color="white" />,
      label: "Leaderboard",
      path: "/leaderboard",
    },
  ];

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  return (
    <>
      {/* Hamburger */}
      <button
        className="fixed top-4 left-4 md:hidden z-50 bg-gray-800 text-white p-2 rounded-md"
        onClick={toggleSidebar}
      >
        {isSidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
      </button>

      {/* Overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        className={`fixed top-0 left-0 h-screen bg-gray-900 z-40 transition-all duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${isMobile ? "w-64" : "w-20 md:translate-x-0"}`}
      >
        {/* Logo */}
        <div className="flex justify-center items-center h-16 border-b border-gray-700">
          <Link to="/">
            <img src={AbhLogo} alt="Logo" width={40} onClick={toggleSidebar} />
          </Link>
        </div>

        {/* Nav */}
        <nav className="mt-8">
          <ul className="space-y-5">
            {navItems.map((item) => (
              <li key={item.id} className="px-2">
                <Link
                  to={item.path}
                  onClick={() => {
                    toggleSidebar();
                    setHoveredItem(null);
                  }}
                  onMouseEnter={() => !isMobile && setHoveredItem(item.id)}
                  onMouseLeave={() => !isMobile && setHoveredItem(null)}
                  className={`flex items-center ${
                    isMobile ? "px-4" : "justify-center"
                  } py-3 rounded-lg transition ${
                    active === item.path
                      ? "bg-gray-700 text-white"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                >
                  {item.icon}

                  {isMobile && (
                    <span className="ml-4 text-sm">{item.label}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Tooltip */}
      {!isMobile && hoveredItem && (
        <div
          className="fixed z-50 left-20 bg-gray-800 text-white px-3 py-2 rounded text-sm"
          style={{
            top:
              navItems.findIndex((item) => item.id === hoveredItem) * 64 + 100,
          }}
        >
          {navItems.find((item) => item.id === hoveredItem)?.label}
        </div>
      )}
    </>
  );
};

export default Sidebar;


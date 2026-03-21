import React from "react";
import Hero2Section from "./hero2";
import HeroSection from "./hero";
import ArtistSlider from "./slider/Slider";
import CountDown from "./countdown/CountDown";
import Merchandise from "./merchandise/Merchandise";
import Stats from "./stats";
import SponsorSlider from "./currentSponser/SponsorSlider"; // Import the new component
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../Redux/UserSlice";
import api from "../../api/adminApi";
import toast from "react-hot-toast";

const IndexHome = () => {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const getInitials = (userData) => {
    if (!userData) return "";

    const displayName =
      userData.fullName ||
      userData.name ||
      [userData.firstName, userData.lastName].filter(Boolean).join(" ");

    if (!displayName) return "U";

    const words = displayName.trim().split(/\s+/).filter(Boolean);
    return words
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  const handleLogout = async () => {
    try {
      await api.post("admin/logout");
    } catch (error) {
      // Even if backend logout fails, clear local auth to unblock the user.
      console.error("Logout API failed:", error);
    } finally {
      dispatch(logout());
      toast.success("Logged out successfully");
      navigate("/profile", { replace: true });
    }
  };

  return (
    <div
      className="flex flex-col select-none overflow-x-hidden gap-30 items-center bg-black text-white"
    >
      <div className="w-full flex justify-end px-4 sm:px-6 lg:px-10 pt-4">
        {!user ? (
          <Link
            to="/profile"
            className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-5 py-2 text-sm font-semibold text-white hover:from-pink-600 hover:to-purple-600 transition-all"
          >
            Sign In
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold flex items-center justify-center"
              title={user.fullName || user.name || "Signed in"}
            >
              {getInitials(user)}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              Logout
            </button>
          </div>
        )}
      </div>

      {/* <HeroSection /> */}
      <SponsorSlider />
      {/* <Hero2Section />  */}
      <CountDown />
      {/* <ArtistSlider/> */}
      {/* <Stats/> */}
      {/* <ArtistSlider id="artists"/> */}
      <Merchandise />
    </div>
  );
};

export default IndexHome;

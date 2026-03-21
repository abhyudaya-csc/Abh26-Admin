import SignUpForm from "./SignUpForm";
import { useSelector } from "react-redux";
import Abhyudaya from "../../assets/Logo-images/Abhyudaya.png";

function AuthForm() {
  const { isLoading } = useSelector((state) => state.user);

  if (isLoading) {
    return <div className="text-white p-6">Loading...</div>;
  }

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      style={{
        backgroundImage: "url('/profile.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-[#0b1324]/70 to-black/75" />
      <div className="absolute inset-0 shadow-[inset_0_0_180px_rgba(0,0,0,0.75)]" />

      <div className="relative z-10 min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-black/45 via-[#111a31]/45 to-transparent border-r border-white/15">
            <div>
              <img src={Abhyudaya} alt="Abhyudaya" className="h-10 w-auto mb-8" />
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-200/90 mb-4">
                Admin Access
              </p>
              <h2 className="text-4xl font-bold text-white leading-tight">
                Welcome to Abhyudaya Admin Portal
              </h2>
              <p className="mt-4 text-slate-200/90 text-sm leading-relaxed max-w-md">
                Verify your identity to manage events, payments, and campus ambassador workflows securely.
              </p>
            </div>
            <div className="text-xs text-slate-300/90 uppercase tracking-[0.2em]">
              Secure OTP Authentication
            </div>
          </div>

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="lg:hidden mb-6 flex items-center justify-center">
              <img src={Abhyudaya} alt="Abhyudaya" className="h-9 w-auto" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white text-center lg:text-left">
              Login / Sign Up
            </h1>
            <p className="mt-2 mb-6 text-sm text-slate-200/90 text-center lg:text-left">
              Enter your details to continue to the dashboard.
            </p>

            <SignUpForm />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthForm;

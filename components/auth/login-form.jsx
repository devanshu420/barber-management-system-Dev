"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleLogin } from "@react-oauth/google";
import {
  Eye,
  EyeOff,
  Scissors,
  Mail,
  Lock,
  User2,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const formContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

export function LoginForm({ role = "customer" }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedRole, setSelectedRole] = useState(role);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const prefersReducedMotion = useReducedMotion();

  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // =========================
  // EMAIL/PASSWORD LOGIN
  // =========================
  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE}/api/auth/login`,
        {
          email: formData.email,
          password: formData.password,
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data.success) {
        const userFromDB = response.data.user;
        const actualRole =
          userFromDB.role || userFromDB.userType || "customer";

        if (actualRole !== selectedRole) {
          setMessage(
            `❌ Role mismatch! You are registered as "${actualRole}" but trying to login as "${selectedRole}". Please select the correct role.`
          );
          setLoading(false);
          return;
        }

        setMessage("✅ Login successful!");

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userName", userFromDB.name);
        localStorage.setItem("userEmail", userFromDB.email);
        localStorage.setItem("userRole", actualRole);
        localStorage.setItem("userId", userFromDB._id || userFromDB.id);

        setTimeout(() => {
          if (actualRole === "barber") {
            router.push("/barber-shop");
          } else if (actualRole === "admin") {
            router.push("/admin/dashboard");
          } else {
            router.push("/");
          }
        }, 1200);
      } else {
        setMessage(`❌ ${response.data.message || "Invalid credentials"}`);
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 404) {
          setMessage("❌ User does not exist.");
        } else if (error.response.status === 401) {
          setMessage("❌ Incorrect password.");
        } else {
          setMessage(
            `❌ ${error.response.data.message || "Login failed."}`
          );
        }
      } else {
        setMessage("❌ Unable to connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GOOGLE LOGIN
  // =========================
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse?.credential;

      if (!token) {
        setMessage("❌ Google credential not received");
        return;
      }

      setLoading(true);

      const response = await axios.post(
        `${API_BASE}/api/auth/google`,
        {
          credential: token,
          role: selectedRole,
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data.success) {
        handleLoginSuccess(response.data);
      } else {
        setMessage("❌ Google login failed");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setMessage("❌ Google login failed");
  };

  // =========================
  // COMMON SUCCESS HANDLER
  // =========================
  const handleLoginSuccess = (data) => {
    const user = data.user;
    const actualRole = user.role || "customer";

    if (actualRole !== selectedRole) {
      setMessage(
        `❌ Role mismatch! Registered as "${actualRole}", selected "${selectedRole}"`
      );
      return;
    }

    setMessage("✅ Login successful!");

    localStorage.setItem("token", data.token);
    localStorage.setItem("userName", user.name);
    localStorage.setItem("userEmail", user.email);
    localStorage.setItem("userRole", actualRole);
    localStorage.setItem("userId", user._id || user.id);

    setTimeout(() => {
      if (actualRole === "barber") {
        router.push("/barber-shop");
      } else if (actualRole === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
    }, 1000);
  };

  // =========================
  // COMMON ERROR HANDLER
  // =========================
  const handleError = (error) => {
    if (error.response) {
      setMessage(`❌ ${error.response.data.message || "Login failed"}`);
    } else {
      setMessage("❌ Server error");
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={formContainer}
      className="w-full max-w-sm"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full border border-white/[0.07] bg-[#0A0B0D] p-5 sm:p-6"
      >
        <motion.header
          variants={fadeUp}
          className="mb-7 text-center"
        >
          <div className="mx-auto mb-5 flex h-10 w-10 items-center justify-center border border-white/10 bg-white/[0.03]">
            <Scissors
              className="h-4.5 w-4.5 text-[#67DCE5]"
              strokeWidth={1.5}
            />
          </div>

          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#67DCE5]/80">
            BarberBook
          </p>

          <h1 className="text-[clamp(1.375rem,3vw,1.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F3EE]">
            Welcome Back.
          </h1>

          <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed text-[#A5A29B] sm:text-sm">
            Sign in to manage your{" "}
            <span className="font-medium text-[#F5F3EE]">
              {selectedRole === "barber" ? "barber profile" : "bookings"}
            </span>
            .
          </p>
        </motion.header>

        <motion.div
          variants={fadeUp}
          className="mb-6 grid grid-cols-2 border border-white/[0.08]"
        >
          <button
            type="button"
            onClick={() => setSelectedRole("customer")}
            aria-pressed={selectedRole === "customer"}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 border-r border-white/[0.08] text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#67DCE5]/60 ${
              selectedRole === "customer"
                ? "bg-[#67DCE5] text-[#04191B]"
                : "text-[#A5A29B] hover:bg-white/[0.03] hover:text-[#F5F3EE]"
            }`}
          >
            <User2 className="h-3 w-3" strokeWidth={1.5} />
            Customer
          </button>

          <button
            type="button"
            onClick={() => setSelectedRole("barber")}
            aria-pressed={selectedRole === "barber"}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#67DCE5]/60 ${
              selectedRole === "barber"
                ? "bg-[#67DCE5] text-[#04191B]"
                : "text-[#A5A29B] hover:bg-white/[0.03] hover:text-[#F5F3EE]"
            }`}
          >
            <Scissors className="h-3 w-3" strokeWidth={1.5} />
            Barber
          </button>
        </motion.div>

        <motion.div variants={fadeUp} className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A5A29B]"
            >
              Email address
            </Label>

            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600"
              />

              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    email: event.target.value,
                  })
                }
                className="h-11 border-white/[0.08] bg-[#050607] pl-11 pr-4 text-sm text-[#F5F3EE] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A5A29B]"
              >
                Password
              </Label>

              <span className="text-[10px] text-[#A5A29B]">
                Min 6 characters
              </span>
            </div>

            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600"
              />

              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    password: event.target.value,
                  })
                }
                className="h-11 border-white/[0.08] bg-[#050607] pl-11 pr-11 text-sm text-[#F5F3EE] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center text-gray-600 transition-colors duration-300 hover:text-[#67DCE5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <motion.div
            whileHover={
              !loading && !prefersReducedMotion ? { y: -1 } : {}
            }
            whileTap={
              !loading && !prefersReducedMotion ? { scale: 0.99 } : {}
            }
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center bg-[#67DCE5] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-[#6B6B67]"
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </motion.div>

          {message && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              role="alert"
              aria-live="assertive"
              className={`flex items-start gap-2.5 border p-3 text-[11px] leading-relaxed sm:text-xs ${
                message.startsWith("✅")
                  ? "border-[#67DCE5]/30 bg-[#67DCE5]/[0.06] text-[#67DCE5]"
                  : "border-red-500/25 bg-red-500/[0.06] text-red-300"
              }`}
            >
              {message}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="mt-7 flex items-center gap-3"
        >
          <span className="h-px flex-1 bg-white/[0.07]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A5A29B]">
            Or
          </span>
          <span className="h-px flex-1 bg-white/[0.07]" />
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="mt-5 flex justify-center"
        >
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
          />
        </motion.div>

        <motion.footer
          variants={fadeUp}
          className="mt-7 space-y-2.5 border-t border-white/[0.07] pt-5 text-center"
        >
          <p className="text-[11px] leading-relaxed text-[#A5A29B] sm:text-xs">
            Don&apos;t have an account?{" "}
            <a
              href="/auth/register"
              className="font-medium text-[#F5F3EE] underline-offset-4 transition-colors duration-300 hover:text-[#67DCE5] hover:underline"
            >
              Create an account
            </a>
          </p>

          <a
            href="/auth/forgot-password"
            className="inline-block text-[11px] text-[#A5A29B] underline-offset-4 transition-colors duration-300 hover:text-[#67DCE5] hover:underline sm:text-xs"
          >
            Forgot password?
          </a>

          <p className="pt-2 text-[10px] uppercase tracking-[0.18em] text-[#A5A29B]">
            Logging in as{" "}
            <span className="font-medium text-[#67DCE5]">
              {selectedRole}
            </span>
          </p>
        </motion.footer>
      </form>
    </motion.div>
  );
}
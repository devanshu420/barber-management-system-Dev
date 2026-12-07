"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, User, Scissors } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const formContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const prefersReducedMotion = useReducedMotion();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setMessage("❌ Passwords do not match!");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("❌ Password must be at least 6 characters!");
      return;
    }

    const userData = {
      name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: formData.role,
    };

    try {
      setLoading(true);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`,
        userData,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data.success) {
        setMessage("✅ Account created successfully!");

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userName", response.data.user.name);
        localStorage.setItem("userRole", formData.role);
        localStorage.setItem("userEmail", formData.email);
        localStorage.setItem("userPhone", formData.phone);

        setTimeout(() => {
          if (formData.role === "barber") {
            router.push("/barber-shop-registration");
          } else {
            router.push("/");
          }
        }, 1500);
      } else {
        setMessage(
          `❌ ${response.data.message || "Registration failed"}`
        );
      }
    } catch (error) {
      console.error("Registration error:", error);

      if (error.response) {
        setMessage(
          `❌ ${error.response.data.message || "Registration failed"}`
        );
      } else if (error.request) {
        setMessage(
          "❌ No response from server. Check if backend is running on https://barber-book-devanshu.onrender.com"
        );
      } else {
        setMessage(`❌ ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse?.credential;

      if (!token) {
        setMessage("❌ Google credential not received");
        return;
      }

      setLoading(true);

      const response = await axios.post(`${API_BASE}/api/auth/google`, {
        credential: token,
        role: formData.role,
      });

      if (response.data.success) {
        const user = response.data.user;

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userName", user.name);
        localStorage.setItem("userEmail", user.email);
        localStorage.setItem("userRole", user.role);

        setMessage("✅ Google login successful!");

        setTimeout(() => {
          router.push(
            user.role === "barber"
              ? "/barber-shop-registration"
              : "/"
          );
        }, 1000);
      }
    } catch (error) {
      setMessage("❌ Google login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setMessage("❌ Google login failed");
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={formContainer}
      className="w-full max-w-md"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full border border-white/[0.07] bg-[#0A0B0D] p-4 sm:p-5"
      >
        <motion.header
          variants={fadeUp}
          className="mb-4 text-center"
        >
          <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.03]">
            <Scissors
              className="h-4 w-4 text-[#67DCE5]"
              strokeWidth={1.5}
            />
          </div>

          <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#67DCE5]/80">
            BarberBook
          </p>

          <h1 className="text-lg font-bold leading-tight tracking-[-0.02em] text-[#F1EFE9] sm:text-xl">
            Create Account.
          </h1>
        </motion.header>

        <motion.div
          variants={fadeUp}
          className="mb-3 grid grid-cols-2 border border-white/[0.08]"
        >
          <button
            type="button"
            onClick={() =>
              setFormData({ ...formData, role: "customer" })
            }
            aria-pressed={formData.role === "customer"}
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 border-r border-white/[0.08] text-[9px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#67DCE5]/60 ${
              formData.role === "customer"
                ? "bg-[#67DCE5] text-[#04191B]"
                : "text-[#929292] hover:bg-white/[0.03] hover:text-[#F1EFE9]"
            }`}
          >
            <User className="h-3 w-3" strokeWidth={1.5} />
            Customer
          </button>

          <button
            type="button"
            onClick={() => setFormData({ ...formData, role: "barber" })}
            aria-pressed={formData.role === "barber"}
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#67DCE5]/60 ${
              formData.role === "barber"
                ? "bg-[#67DCE5] text-[#04191B]"
                : "text-[#929292] hover:bg-white/[0.03] hover:text-[#F1EFE9]"
            }`}
          >
            <Scissors className="h-3 w-3" strokeWidth={1.5} />
            Barber
          </button>
        </motion.div>

        <motion.div variants={fadeUp} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <Label
                htmlFor="firstName"
                className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#929292]"
              >
                First name
              </Label>

              <Input
                id="firstName"
                name="firstName"
                placeholder="Devanshu"
                value={formData.firstName}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    firstName: event.target.value,
                  })
                }
                className="h-9 w-full border-white/[0.08] bg-[#050607] px-3 text-xs text-[#F1EFE9] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="lastName"
                className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#929292]"
              >
                Last name
              </Label>

              <Input
                id="lastName"
                name="lastName"
                placeholder="Sharma"
                value={formData.lastName}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    lastName: event.target.value,
                  })
                }
                className="h-9 w-full border-white/[0.08] bg-[#050607] px-3 text-xs text-[#F1EFE9] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#929292]"
            >
              Email
            </Label>

            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  email: event.target.value,
                })
              }
              className="h-9 w-full border-white/[0.08] bg-[#050607] px-3 text-xs text-[#F1EFE9] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="phone"
              className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#929292]"
            >
              Phone number
            </Label>

            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+91 9876543210"
              value={formData.phone}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  phone: event.target.value,
                })
              }
              className="h-9 w-full border-white/[0.08] bg-[#050607] px-3 text-xs text-[#F1EFE9] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#929292]"
              >
                Password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      password: event.target.value,
                    })
                  }
                  className="h-9 w-full border-white/[0.08] bg-[#050607] pl-3 pr-9 text-xs text-[#F1EFE9] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-gray-600 transition-colors duration-300 hover:text-[#67DCE5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="confirmPassword"
                className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#929292]"
              >
                Confirm password
              </Label>

              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      confirmPassword: event.target.value,
                    })
                  }
                  className="h-9 w-full border-white/[0.08] bg-[#050607] pl-3 pr-9 text-xs text-[#F1EFE9] placeholder:text-gray-600 transition-colors duration-300 focus-visible:border-[#67DCE5]/50 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/25"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-gray-600 transition-colors duration-300 hover:text-[#67DCE5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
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
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center bg-[#67DCE5] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-[#6B6B67]"
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </motion.div>

          {message && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              role="alert"
              aria-live="assertive"
              className={`border p-2.5 text-[10px] leading-relaxed sm:text-[11px] ${
                message.startsWith("✅")
                  ? "border-[#67DCE5]/30 bg-[#67DCE5]/[0.06] text-[#67DCE5]"
                  : "border-red-500/25 bg-red-500/[0.06] text-red-300"
              }`}
            >
              {message}
            </motion.div>
          )}
        </motion.div>
      </form>

      <motion.div
        variants={fadeUp}
        className="mt-3 flex items-center gap-3"
      >
        <span className="h-px flex-1 bg-white/[0.07]" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#929292]">
          Or
        </span>
        <span className="h-px flex-1 bg-white/[0.07]" />
      </motion.div>

      <motion.div
        variants={fadeUp}
        className="mt-2.5 flex justify-center"
      >
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />
      </motion.div>
    </motion.div>
  );
}
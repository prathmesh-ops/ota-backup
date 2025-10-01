import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { auth } from "@/firebaseConfig";
import { toast } from "react-toastify";
import Button from "@/components/Button";
import { Eye, EyeOff } from "lucide-react";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormData = z.infer<typeof loginSchema>;

const AdminLogin = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [showField, setShowField] = useState<boolean>(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const handleDirection = () => {
    router.push("/forgot-password");
  };
  const handleSign = async (result: any) => {
    if (typeof window !== "undefined") {
      toast.success("Login successful!");
      router.push("/admin/accounts").then(() => {
        document.body.innerHTML =
          '<div style="display: flex; justify-content: center; align-items: center; height: 100vh;"></div>';
        window.location.reload();
      });
    }
  };

  const handleLogin = async (data: LoginFormData) => {
    const { email, password } = data;
    setIsLoading(true);
    setError(null);

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result) {
        localStorage.setItem("account_type", ACCOUNT_TYPE?.ADMIN);
        await handleSign(result);
      }
    } catch (err: any) {
      setError("Invalid email or password. Please try again.");
      toast.error("Something went wrong, please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 bg-cover bg-center"
      style={{ backgroundImage: 'url("/images/ota-bg.png")' }}
    >
      <div className="w-full max-w-md animate-in">
        <div className="bg-white rounded-2xl p-10 shadow-dialog">
          <h1
            className={`text-largeHeading font-extrabold text-gray-800 font-inter ${
              showField ? "mb-2" : "mb-2"
            }`}
          >
            Login to Account
          </h1>
          {/* {showField && <p className="text-[15px] text-[#4B5563] mb-6 font-inter">Enter your new password below.</p>} */}

          {showField && (
            <form onSubmit={handleSubmit(handleLogin)} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="Email Address"
                  className={`w-full h-11 p-3 border ${
                    errors.email
                      ? "border-primary-default"
                      : "border-[#d1d5db9c]"
                  } rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-default shadow-input text-sm`}
                />
                {errors.email && (
                  <p className="text-primary-default text-xs mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="relative">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  {...register("password")}
                  className={`w-full h-11 p-3 border ${
                    errors.password
                      ? "border-primary-default"
                      : "border-[#d1d5db9c]"
                  } rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-default shadow-input text-sm`}
                />
                {errors.password && (
                  <p className="text-primary-default text-xs mt-1">
                    {errors.password.message}
                  </p>
                )}
                <button
                  type="button"
                  className="absolute right-3 top-[38px] text-gray-500 hover:text-gray-700 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {error && (
                <p className="text-primary-default text-sm mb-4">{error}</p>
              )}

              {/* Submit Button */}
              <Button className="w-full" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <div className="flex justify-center items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Logging in...</span>
                  </div>
                ) : (
                  "Login"
                )}
              </Button>
            </form>
          )}

          {!showField && (
            <Button className="w-full" type="button" onClick={handleDirection}>
              <span>Forgot Your Password?</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

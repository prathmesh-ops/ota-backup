import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  getAuth,
  verifyPasswordResetCode,
  confirmPasswordReset,
} from "firebase/auth";
import Button from "@/components/Button";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";

// Zod validation schema for password reset
const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "Password is required.")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[.@$!%*?&#])[A-Za-z\d.@$!%*?&#]{8,}$/,
        "Password must be at least 8 characters and include uppercase, lowercase, and special characters."
      ),
    confirmPassword: z.string().min(8, "Confirm Password is required."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password does not match.",
    path: ["confirmPassword"],
  });


type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

const ResetPassword = () => {
  const router = useRouter();
  const { oobCode } = router.query;
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showField, setShowField] = useState<boolean>(true);
  // Use React Hook Form with Zod validation
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    if (oobCode) {
      const auth = getAuth();

      verifyPasswordResetCode(auth, oobCode as string)
        .then((email) => {
          setEmail(email);
        })
        .catch((error) => {
          setError(
            "Your reset link is invalid or has expired. Please request a new password reset to continue."
          );
          setShowField(()=>false)

        });
    }
  }, [oobCode]);

  const handleSubmitForm = async (data: ResetPasswordFormData) => {
    setIsLoading(true);
    const auth = getAuth();
    confirmPasswordReset(auth, oobCode as string, data.password)
      .then(() => {
        
        toast.success("Password reset successfully.")
        router.push("/auth/login");
      })
      .catch((error) => {
        setError(
          "Error resetting password. The code might have expired or is invalid."
        );

        setIsLoading(false);
      });
  };
  const handleDirection=()=>{
    router.push('/auth/forgot-password');
  }
  return (
    <div
      className="h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 bg-cover bg-center"
      style={{ backgroundImage: 'url("/images/ota-bg.png")' }}
    >
      <div className="w-full max-w-md animate-in">
        <div className="bg-white rounded-2xl p-10 shadow-dialog">
        <h1 className={`text-largeHeading font-extrabold  text-gray-800 font-inter ${showField ? "mb-1" :"mb-2"}`}>
        Reset Password
          </h1>
          {showField && (
            <p className="text-[15px] text-text-[#4B5563] mb-6 font-inter">
              Enter your new password below.
            </p>
          )}
          {error && (
            <p className="text-primary-default text-sm mb-4">{error}</p>
          )}
          {showField && (
            <form
              onSubmit={handleSubmit(handleSubmitForm)}
              className="space-y-5"
            >
              {/* Password Input */}
              <div className="relative">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium  text-gray-700 mb-1"
                >
                  New Password
                </label>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="New Password"
                  {...register("password")}
                  className={`w-full h-11 p-3 border ${
                    errors.password
                      ? "border-primary-default"
                      : "border-[#d1d5db9c]"
                  } rounded-lg focus:outline-none focus:ring12 focus:ring-primary-default shadow-input text-sm`}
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

              {/* Confirm Password Input */}
              <div className="relative">
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium  text-gray-700 mb-1"
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  {...register("confirmPassword")}
                  className={`w-full h-11 p-3 border ${
                    errors.confirmPassword
                      ? "border-primary-default"
                      : "border-[#d1d5db9c]"
                  } rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-default shadow-input text-sm`}
                />
                {errors.confirmPassword && (
                  <p className="text-primary-default text-xs mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
                <button
                  type="button"
                  className="absolute right-3 top-[38px] text-gray-500 hover:text-gray-700 transition-colors"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Submit Button */}
              <Button className="w-full" type="submit">
                {isLoading ? (
                  <div className="flex justify-center items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Resetting Password...</span>
                  </div>
                ) : (
                  "Confirm"
                )}
              </Button>
            </form>
          )}
          {!showField && 
          <Button className="w-full" type="button" onClick={handleDirection}>
            <div className="flex justify-center items-center gap-2">
              <span> Forgot Your Password </span>
            </div>
          </Button>
}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

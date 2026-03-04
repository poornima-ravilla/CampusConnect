import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaUsers, FaUserShield, FaLock } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

const Login = () => {
  const [selectedRole, setSelectedRole] = useState("staff");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const roles = [
    { id: "staff", label: "Staff", icon: FaUser },
    { id: "club", label: "Club", icon: FaUsers },
    { id: "admin", label: "Admin", icon: FaUserShield },
  ];

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setError('');
  //   setLoading(true);

  //   try {
  //     const response = await authAPI.login({
  //       ...formData,
  //       role: selectedRole,
  //     });

  //     login(response.data);
  //     navigate(`/dashboard/${selectedRole}`);
  //   } catch (err) {
  //     setError(err.response?.data?.message || 'Login failed. Please try again.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let response;

      // Choose API based on role
      if (selectedRole === "admin") {
        response = await authAPI.login(formData); // calls /admin/login
      } else if (selectedRole === "staff") {
        response = await authAPI.loginStaff(formData); // calls /staff/login
      } else if (selectedRole === "club") {
        response = await authAPI.loginClub(formData); // calls /club/login
      }

      // // Save user in context/localStorage
      // login(response.data);

      // // Navigate based on role
      // navigate(`/dashboard/${selectedRole}`);
      const userData = {
        id: response.data.id,
        name: response.data.name || response.data.email,
        email: response.data.email,
        role: response.data.role,
      };

      // ✅ Save to Auth Context
      login(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      // ✅ Redirect
      navigate(`/dashboard/${userData.role}`);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotPasswordMessage("");

    if (!forgotPasswordEmail) {
      setForgotPasswordMessage("Please enter your email address");
      return;
    }

    try {
      const response = await authAPI.forgotPassword({
        email: forgotPasswordEmail,
        role: selectedRole,
      });
      setForgotPasswordMessage(
        response.data || "Password reset link has been sent to your email.",
      );
    } catch (err) {
      setForgotPasswordMessage(
        err.response?.data?.message || "Failed to send password reset link.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center pt-16 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Login to CampusConnect
        </h2>

        <div className="flex justify-center space-x-4 mb-8">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`flex flex-col items-center p-4 rounded-lg transition duration-200 ${
                  selectedRole === role.id
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Icon size={32} className="mb-2" />
                <span className="text-sm font-semibold">{role.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => setShowForgotPassword(!showForgotPassword)}
            className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center justify-center"
          >
            <FaLock className="mr-2" />
            Forgot Password?
          </button>
        </div>

        {showForgotPassword && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Reset Password</h3>
            <form onSubmit={handleForgotPassword}>
              <input
                type="email"
                placeholder="Enter your email"
                value={forgotPasswordEmail}
                onChange={(e) => setForgotPasswordEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                required
              />
              <button
                type="submit"
                className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition duration-200 font-semibold"
              >
                Send Reset Link
              </button>
            </form>
            {forgotPasswordMessage && (
              <p
                className={`mt-2 text-sm ${forgotPasswordMessage.includes("sent") ? "text-green-600" : "text-red-600"}`}
              >
                {forgotPasswordMessage}
              </p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              📧 An email notification will be sent to your registered email
              address with password reset instructions.
            </p>
          </div>
        )}

        {selectedRole !== "admin" && (
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                Register here
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;

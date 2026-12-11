
import { useEffect, useState } from "react";
import socket from "./socket";
import Chat from "./Chat";

export default function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleLoginSuccess = (data) => {
      setUser(data);
      setError("");
      setLoading(false);
    };

    const handleLoginError = (msg) => {
      setError(typeof msg === "string" ? msg : "Invalid username or password");
      setLoading(false);
    };

    const handleSessionReplaced = () => {
      setUser(null);
      setLoading(false);
      setError("Your account was logged in from another session.");
    };

    socket.on("login_success", handleLoginSuccess);
    socket.on("login_error", handleLoginError);
    socket.on("session_replaced", handleSessionReplaced);

    return () => {
      socket.off("login_success", handleLoginSuccess);
      socket.off("login_error", handleLoginError);
      socket.off("session_replaced", handleSessionReplaced);
    };
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password");
      return;
    }

    setLoading(true);
    setError("");

    socket.emit("login", {
      username: username.trim(),
      password: password
    });
  };

  if (user) {
    return <Chat currentUser={user} />;
  }

  return (
    <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-4">

      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-[#111827] border border-gray-800 rounded-3xl p-8 shadow-2xl"
      >

        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-violet-600 flex items-center justify-center text-3xl mb-4">
            💬
          </div>

          <h1 className="text-3xl font-bold text-white">
            Chat<span className="text-violet-500">Flow.</span>
          </h1>

          <p className="text-gray-400 mt-2 text-sm">
            Login to start private conversations
          </p>
        </div>

        <div className="space-y-5">

          <div>
            <label className="text-gray-300 text-sm mb-2 block">
              Username
            </label>

            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full bg-[#1b2434] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm mb-2 block">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-[#1b2434] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-violet-500"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
          >
            {loading ? "Please wait..." : "Login →"}
          </button>

        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          ChatFlow • One-to-One Messaging
        </p>

      </form>
    </div>
  );
}

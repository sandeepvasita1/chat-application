import { useEffect, useState } from "react";
import socket from "./socket";
import { users } from "./data";

export default function Chat({ currentUser }) {

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {

    const handleOnlineUsers = (data) => {
      setOnlineUsers(data);
    };

    const handleReceiveMessage = (data) => {
      setMessages(prev => [...prev, data]);
    };

    const handleMessageError = (msg) => {
      setError(msg);
    };

    socket.on("online_users", handleOnlineUsers);
    socket.on("receive_message", handleReceiveMessage);
    socket.on("message_error", handleMessageError);

    return () => {
      socket.off("online_users", handleOnlineUsers);
      socket.off("receive_message", handleReceiveMessage);
      socket.off("message_error", handleMessageError);
    };

  }, []);

  const isOnline = (userId) => {
    return onlineUsers.some(user => user.id === userId);
  };

  const chatMessages = messages.filter(msg => {

    if (!selectedUser) return false;

    return (
      (msg.fromUserId === currentUser.id &&
       msg.toUserId === selectedUser.id) ||

      (msg.fromUserId === selectedUser.id &&
       msg.toUserId === currentUser.id)
    );

  });

  const handleSendMessage = () => {

    if (!message.trim() || !selectedUser) return;

    socket.emit("send_private_message", {
      toUserId: selectedUser.id,
      message: message.trim()
    });

    setMessage("");
    setError("");

  };

  return (

    <div className="min-h-screen bg-[#080b14] text-white flex items-center justify-center p-2 md:p-5">

      <div className="w-full max-w-7xl h-[95vh] bg-[#111827] rounded-2xl md:rounded-3xl border border-gray-800 overflow-hidden flex shadow-2xl">

        {/* SIDEBAR */}

        <aside className="w-24 sm:w-64 md:w-80 bg-[#0d1320] border-r border-gray-800 flex flex-col">

          <div className="p-3 md:p-6 border-b border-gray-800">

            <h1 className="text-xl md:text-2xl font-bold">
              <span className="text-violet-500">Chat</span>Flow.
            </h1>

            <p className="hidden sm:block text-xs text-gray-500 mt-1">
              Private Messaging
            </p>

          </div>

          {/* CURRENT USER */}

          <div className="p-3 md:p-5">

            <p className="hidden sm:block text-xs text-gray-500 font-bold uppercase tracking-widest mb-4">
              Your Account
            </p>

            <div className="flex items-center gap-3 bg-violet-500/10 rounded-xl p-2 md:p-3">

              <div className="w-10 h-10 shrink-0 rounded-full bg-violet-600 flex items-center justify-center font-bold">
                {currentUser.username[0].toUpperCase()}
              </div>

              <div className="hidden sm:block min-w-0">
                <p className="font-semibold text-sm truncate">
                  {currentUser.username}
                </p>

                <p className="text-xs text-green-400">
                  ● Online
                </p>
              </div>

            </div>

          </div>

          {/* CONTACT LIST */}

          <div className="flex-1 overflow-y-auto p-2 md:p-4">

            <p className="hidden sm:block text-xs text-gray-500 font-bold uppercase tracking-widest mb-4">
              Contacts ({onlineUsers.filter(u => u.id !== currentUser.id).length} online)
            </p>

            <div className="space-y-2">

              {users
                .filter(user => user.id !== currentUser.id)
                .map(user => {

                  const online = isOnline(user.id);
                  const active = selectedUser?.id === user.id;

                  return (

                    <button
                      key={user.id}
                      onClick={() => {
                        setSelectedUser(user);
                        setError("");
                      }}
                      className={`w-full flex items-center gap-2 md:gap-3 p-2 md:p-3 rounded-xl text-left transition ${
                        active
                          ? "bg-violet-600/20 border border-violet-500/30"
                          : "hover:bg-gray-800"
                      }`}
                    >

                      <div className="relative shrink-0">

                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center font-bold">
                          {user.username[0].toUpperCase()}
                        </div>

                        <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0d1320] ${
                          online ? "bg-green-400" : "bg-gray-500"
                        }`} />

                      </div>

                      <div className="hidden sm:block min-w-0 flex-1">

                        <p className="text-sm font-semibold truncate">
                          {user.username}
                        </p>

                        <p className={`text-xs ${
                          online ? "text-green-400" : "text-gray-500"
                        }`}>
                          {online ? "Online" : "Offline"}
                        </p>

                      </div>

                    </button>

                  );

                })}

            </div>

          </div>

          <div className="p-3 md:p-5 border-t border-gray-800">
            <p className="hidden sm:block text-xs text-gray-500">
              Logged in as {currentUser.username}
            </p>
          </div>

        </aside>

        {/* CHAT AREA */}

        <main className="flex-1 min-w-0 flex flex-col bg-[#0b1120]">

          {selectedUser ? (

            <>

              {/* CHAT HEADER */}

              <header className="h-20 px-3 md:px-7 flex items-center gap-3 border-b border-gray-800 bg-[#111827]">

                <div className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center font-bold">
                  {selectedUser.username[0].toUpperCase()}
                </div>

                <div className="min-w-0">

                  <h2 className="font-bold truncate">
                    {selectedUser.username}
                  </h2>

                  <p className={`text-xs ${
                    isOnline(selectedUser.id)
                      ? "text-green-400"
                      : "text-gray-500"
                  }`}>
                    {isOnline(selectedUser.id) ? "● Online" : "● Offline"}
                  </p>

                </div>

              </header>

              {/* MESSAGES */}

              <section className="flex-1 overflow-y-auto p-4 md:p-7">

                {chatMessages.length === 0 ? (

                  <div className="h-full flex flex-col justify-center items-center text-center">

                    <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center text-4xl mb-5">
                      💬
                    </div>

                    <h2 className="text-xl font-bold">
                      Start a conversation
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                      Send your first message to {selectedUser.username}.
                    </p>

                  </div>

                ) : (

                  <div className="space-y-5">

                    {chatMessages.map(msg => {

                      const mine = msg.fromUserId === currentUser.id;

                      return (

                        <div
                          key={msg.id}
                          className={`flex ${mine ? "justify-end" : "justify-start"}`}
                        >

                          <div className={`max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl ${
                            mine
                              ? "bg-gradient-to-r from-violet-600 to-indigo-600 rounded-tr-none"
                              : "bg-[#1b2638] border border-gray-700 rounded-tl-none"
                          }`}>

                            <p className="text-sm break-words">
                              {msg.message}
                            </p>

                            <p className="text-[10px] text-gray-300 mt-2 text-right">
                              {new Date(msg.time).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </p>

                          </div>

                        </div>

                      );

                    })}

                  </div>

                )}

              </section>

              {/* MESSAGE INPUT */}

              <footer className="p-3 md:p-6 border-t border-gray-800 bg-[#111827]">

                {error && (
                  <p className="text-red-400 text-xs mb-2">
                    {error}
                  </p>
                )}

                <div className="flex gap-2 bg-[#1b2434] border border-gray-700 rounded-2xl p-2 focus-within:border-violet-500">

                  <input
                    type="text"
                    placeholder="Write a private message..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") handleSendMessage();
                    }}
                    className="flex-1 min-w-0 bg-transparent px-3 py-2 outline-none text-sm"
                  />

                  <button
                    onClick={handleSendMessage}
                    disabled={!message.trim()}
                    className="bg-violet-600 hover:bg-violet-500 disabled:opacity-40 px-4 md:px-6 py-3 rounded-xl font-semibold text-sm transition"
                  >
                    ➤ <span className="hidden sm:inline">Send</span>
                  </button>

                </div>

              </footer>

            </>

          ) : (

            <div className="flex-1 flex flex-col justify-center items-center text-center p-5">

              <div className="w-24 h-24 rounded-3xl bg-violet-500/10 flex items-center justify-center text-5xl mb-6">
                ✉️
              </div>

              <h2 className="text-2xl font-bold">
                Your Private Messages
              </h2>

              <p className="text-gray-500 text-sm mt-3 max-w-sm">
                Select a contact from the sidebar to start your one-to-one conversation.
              </p>

            </div>

          )}

        </main>

      </div>

    </div>

  );
}
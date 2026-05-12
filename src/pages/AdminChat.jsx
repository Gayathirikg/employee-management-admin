import { useEffect, useState, useRef } from "react";
import Sidebar from "../components/Sidebar";
import socket from "../socket.js";
import API from "../api/axios.js";

export default function AdminChat() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState(() => {
    const saved = localStorage.getItem("selectedEmp");
    return saved ? JSON.parse(saved) : null;
  });
  const [onlineUsers, setOnlineUsers] = useState({});
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [broadcastInput, setBroadcastInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data } = await API.get("/employees?limit=100");
        setEmployees(data.employees);
      } catch {
        console.error("Employees load ஆகல!");
      }
    };
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (!socket.connected) {
      socket.auth = { token: localStorage.getItem("adminToken") };
      socket.connect();
    }

    socket.on("connect", () => {
      console.log("✅ Admin connected!", socket.id);
      const saved = localStorage.getItem("selectedEmp");
      if (saved) {
        const emp = JSON.parse(saved);
        socket.emit("get-history", { withUserId: emp._id });
      }
    });

    socket.on('reconnect', (attempt) => {
    console.log('Reconnected after', attempt, 'attempts');
  });

  socket.on('reconnect_attempt', () => {
    socket.auth = { token: localStorage.getItem('adminToken') };
  });

  socket.on('reconnect_failed', () => {
    console.log('Reconnection failed!');
  });

    socket.on("online-users", (users) => {
      setOnlineUsers(users);
    });

    socket.on("private-message", (data) => {
      setMessages((prev) => [...prev, { ...data, type: "private" }]);
    });

    socket.on("message-sent", (data) => {
      setMessages((prev) => [
        ...prev,
        { ...data, type: "private", fromMe: true },
      ]);
    });

    socket.on("broadcast-message", (data) => {
      setMessages((prev) => [...prev, { ...data, type: "broadcast" }]);
    });

 socket.on('message-read', ({ messageId, readAt }) => {
  console.log('Read receipt received:', messageId);
  setMessages((prev) =>
    prev.map((m) => {
      console.log('Comparing:', m._id, messageId);
      return String(m._id) === String(messageId) 
        ? { ...m, isRead: true, readAt } 
        : m
    })
  );
});

    socket.on("chat-history", (history) => {
      setMessages(
        history.map((m) => ({
          ...m,
          type: m.type || "private",
          fromMe: m.sender === null,
        })),
      );
    });

    return () => {
      socket.off("connect");
      socket.off("online-users");
      socket.off("private-message");
      socket.off("message-sent");
      socket.off("broadcast-message");
      socket.off("message-read");
      socket.off("chat-history");
    };
  }, []);

  useEffect(() => {
    if (!selectedEmp) return;
    setMessages([]);
    socket.emit("get-history", { withUserId: selectedEmp._id });
  }, [selectedEmp]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectEmp = (emp) => {
    setSelectedEmp(emp);
    localStorage.setItem("selectedEmp", JSON.stringify(emp));
    setMessages([]);
    socket.emit("get-history", { withUserId: emp._id });
  };

  const sendPrivate = () => {
    if (!input.trim() || !selectedEmp) return;
    socket.emit("private-message", {
      receiverId: selectedEmp._id,
      message: input.trim(),
    });
    setInput("");
  };

  const sendBroadcast = () => {
    if (!broadcastInput.trim()) return;
    socket.emit("broadcast-message", { message: broadcastInput.trim() });
    setBroadcastInput("");
  };

  return (
    <div style={s.layout}>
      <Sidebar />

      <main style={s.main}>
        <h1 style={s.heading}>Chat 💬</h1>

        <div style={s.container}>
          <div style={s.leftPanel}>
            <p style={s.panelTitle}>Employees</p>
            {employees.map((emp) => {
              const isOnline = !!onlineUsers[emp._id];
              const isSelected = selectedEmp?._id === emp._id;
              return (
                <div
                  key={emp._id}
                  onClick={() => handleSelectEmp(emp)}
                  style={{
                    ...s.empCard,
                    background: isSelected ? "#1e40af" : "#1e293b",
                  }}
                >
                  <div style={s.empAvatar}>{emp.name?.[0]?.toUpperCase()}</div>
                  <div style={{ flex: 1 }}>
                    <p style={s.empName}>{emp.name}</p>
                    <p
                      style={{
                        ...s.empStatus,
                        color: isOnline ? "#4ade80" : "#64748b",
                      }}
                    >
                      {isOnline ? "🟢 Online" : "⚫ Offline"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={s.rightPanel}>
            <div style={s.chatHeader}>
              {selectedEmp ? (
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <div style={s.empAvatar}>
                    {selectedEmp.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p style={s.chatHeaderName}>{selectedEmp.name}</p>
                    <p
                      style={{
                        ...s.empStatus,
                        color: onlineUsers[selectedEmp._id]
                          ? "#4ade80"
                          : "#64748b",
                      }}
                    >
                      {onlineUsers[selectedEmp._id]
                        ? "🟢 Online"
                        : "⚫ Offline"}
                    </p>
                  </div>
                </div>
              ) : (
                <p style={s.selectHint}>👈 Employee-ஐ select பண்ணு</p>
              )}
            </div>

            <div style={s.messagesBox}>
              {messages.length === 0 && (
                <p style={s.emptyMsg}>No messages yet!</p>
              )}
              {messages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    ...s.msgRow,
                    justifyContent: msg.fromMe ? "flex-end" : "flex-start",
                  }}
                >
                  {msg.type === "broadcast" ? (
                    <div style={s.broadcastMsg}>
                      📢 <b>Broadcast:</b> {msg.message}
                      <p style={s.broadcastTime}>
                        {new Date(msg.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  ) : (
                    <div
                      style={{
                        ...s.bubble,
                        background: msg.fromMe ? "#1d4ed8" : "#1e293b",
                        borderRadius: msg.fromMe
                          ? "16px 16px 4px 16px"
                          : "16px 16px 16px 4px",
                      }}
                    >
                      <p style={s.bubbleText}>{msg.message}</p>
                      <p style={s.bubbleTime}>
                        {new Date(msg.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {msg.fromMe && (
                          <span
                            style={{
                              marginLeft: "6px",
                              color: msg.isRead ? "#60a5fa" : "#94a3b8",
                            }}
                          >
                            {msg.isRead ? "✓✓" : "✓"}
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {selectedEmp && (
              <div style={s.inputRow}>
                <input
                  style={s.input}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendPrivate()}
                  placeholder={`Message to ${selectedEmp.name}...`}
                />
                <button style={s.sendBtn} onClick={sendPrivate}>
                  Send
                </button>
              </div>
            )}

            <div style={s.broadcastRow}>
              <input
                style={s.input}
                value={broadcastInput}
                onChange={(e) => setBroadcastInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendBroadcast()}
                placeholder="📢 Broadcast to all employees..."
              />
              <button
                style={{ ...s.sendBtn, background: "#15803d" }}
                onClick={sendBroadcast}
              >
                Broadcast
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const s = {
  layout: { display: "flex", fontFamily: "'Segoe UI', sans-serif" },
  main: {
    marginLeft: "250px",
    flex: 1,
    padding: "32px",
    background: "#f8fafc",
    minHeight: "100vh",
  },
  heading: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: "20px",
  },
  container: { display: "flex", gap: "20px", height: "calc(100vh - 120px)" },
  leftPanel: {
    width: "260px",
    background: "#0f172a",
    borderRadius: "14px",
    padding: "16px",
    overflowY: "auto",
  },
  panelTitle: {
    color: "#475569",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
    marginBottom: "12px",
  },
  empCard: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px",
    borderRadius: "10px",
    marginBottom: "8px",
    cursor: "pointer",
  },
  empAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "#1d4ed8",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "14px",
    flexShrink: 0,
  },
  empName: { color: "#fff", fontSize: "13px", fontWeight: "600", margin: 0 },
  empStatus: { fontSize: "11px", margin: "2px 0 0" },
  rightPanel: {
    flex: 1,
    background: "#fff",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  chatHeader: {
    padding: "16px 20px",
    borderBottom: "1px solid #e2e8f0",
    background: "#f8fafc",
  },
  chatHeaderName: {
    color: "#0f172a",
    fontSize: "14px",
    fontWeight: "600",
    margin: 0,
  },
  selectHint: { color: "#94a3b8", fontSize: "14px", margin: 0 },
  emptyMsg: { color: "#94a3b8", textAlign: "center", marginTop: "40px" },
  messagesBox: {
    flex: 1,
    overflowY: "auto",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  msgRow: { display: "flex" },
  bubble: { maxWidth: "65%", padding: "10px 14px" },
  bubbleText: { color: "#fff", fontSize: "14px", margin: 0 },
  bubbleTime: {
    color: "#94a3b8",
    fontSize: "11px",
    margin: "4px 0 0",
    textAlign: "right",
  },
  broadcastMsg: {
    background: "#fef9c3",
    color: "#713f12",
    padding: "10px 14px",
    borderRadius: "10px",
    fontSize: "13px",
    width: "100%",
  },
  broadcastTime: {
    color: "#92400e",
    fontSize: "11px",
    margin: "4px 0 0",
    textAlign: "right",
  },
  inputRow: {
    display: "flex",
    gap: "10px",
    padding: "12px 16px",
    borderTop: "1px solid #e2e8f0",
  },
  broadcastRow: {
    display: "flex",
    gap: "10px",
    padding: "12px 16px",
    borderTop: "1px solid #e2e8f0",
    background: "#f0fdf4",
  },
  input: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1.5px solid #e2e8f0",
    fontSize: "14px",
    outline: "none",
    color: "#0f172a",
  },
  sendBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    background: "#1d4ed8",
    color: "#fff",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const SpeedDisplay = () => {
  const [speed, setSpeed] = useState(null);
  const [data, setData] = useState([]);
  const [apiSpeed, setApiSpeed] = useState(null);
  const [customSpeed, setCustomSpeed] = useState("");
  const [allSpeeds, setAllSpeeds] = useState([]);
  const [deleteId, setDeleteId] = useState("");

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws/speed");

    ws.onmessage = (event) => {
      const received = JSON.parse(event.data);
      setSpeed(received.value);

      setData((prev) => {
        const updated = [
          ...prev,
          {
            value: received.value,
            timestamp: new Date(received.timestamp).toLocaleTimeString(),
          },
        ];
        return updated.slice(-10);
      });
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleStartSimulator = async () => {
    try {
      const response = await fetch("http://localhost:8000/simulate/start");
      if (response.ok) {
        alert("Simulator started!");
      } else {
        alert("Failed to start simulator");
      }
    } catch (err) {
      alert("Error starting simulator");
    }
  };

  const handleStopSimulator = async () => {
    try {
      const response = await fetch("http://localhost:8000/simulate/stop");
      const result = await response.json();
      alert(result.message);
    } catch (err) {
      alert("Error stopping simulator");
    }
  };

  const handleFetchApiSpeed = async () => {
    try {
      const res = await fetch("http://localhost:8000/latest-speed");
      const json = await res.json();
      setApiSpeed(json.value ?? "N/A");
    } catch (err) {
      alert("Failed to fetch from API");
    }
  };

  const handleAddCustomSpeed = async () => {
    if (!customSpeed || isNaN(customSpeed)) {
      alert("Please enter a valid number");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/add-speed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: parseFloat(customSpeed) }),
      });

      const result = await response.json();
      alert(`Speed submitted: ${customSpeed} km/h`);
      setCustomSpeed("");
    } catch (err) {
      alert("Failed to submit speed");
    }
  };

  // 🆕 Get all speed entries
  const handleGetAllSpeeds = async () => {
    try {
      const res = await fetch("http://localhost:8000/speeds");
      const json = await res.json();
      setAllSpeeds(json);
    } catch (err) {
      alert("Failed to fetch all entries");
    }
  };

  // 🆕 Delete speed by ID
const handleDeleteById = async () => {
  if (!deleteId) return alert("Enter an ID to delete");
  try {
    const res = await fetch(`http://localhost:8000/speeds/${deleteId}`, {
      method: "DELETE",
    });
    const result = await res.json();
    alert(result.message);
    setDeleteId("");

    // 🔄 Refresh the entries list
    handleGetAllSpeeds();
  } catch (err) {
    alert("Failed to delete entry");
  }
};


  // 🆕 Delete all speed entries
  const handleDeleteAll = async () => {
  if (!window.confirm("Are you sure you want to delete all speed entries?")) return;
  try {
    const res = await fetch("http://localhost:8000/speeds", {
      method: "DELETE",
    });
    const result = await res.json();
    alert(result.message);

    // 🔄 Refresh the entries list
    handleGetAllSpeeds();
  } catch (err) {
    alert("Failed to delete all entries");
  }
};


  return (
    <div style={{ padding: "2rem" }}>
      <h1>🚀 Speedometer Dashboard</h1>

      <div style={{ marginBottom: "1rem" }}>
        <button onClick={handleStartSimulator}>▶ Start Simulator</button>
        <button
          onClick={handleStopSimulator}
          style={{ marginLeft: "1rem", backgroundColor: "#f44336", color: "white" }}
        >
          ⏹ Stop Simulator
        </button>
        <button onClick={handleFetchApiSpeed} style={{ marginLeft: "1rem" }}>
          📡 Fetch API Speed
        </button>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <input
          type="number"
          placeholder="Enter custom speed"
          value={customSpeed}
          onChange={(e) => setCustomSpeed(e.target.value)}
        />
        <button onClick={handleAddCustomSpeed} style={{ marginLeft: "0.5rem" }}>
          ➕ Add Speed
        </button>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <button onClick={handleGetAllSpeeds}>📋 View All Entries</button>
        <button onClick={handleDeleteAll} style={{ marginLeft: "1rem", color: "red" }}>
          ❌ Delete All
        </button>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <input
          type="number"
          placeholder="Enter ID to delete"
          value={deleteId}
          onChange={(e) => setDeleteId(e.target.value)}
        />
        <button onClick={handleDeleteById} style={{ marginLeft: "0.5rem", color: "darkred" }}>
          🗑 Delete By ID
        </button>
      </div>

      <h2>
        Real-Time Speed:{" "}
        <span style={{ color: "green" }}>{speed ?? "..."}</span> km/h
      </h2>

      <h3>
        Fetched from API:{" "}
        <span style={{ color: "blue" }}>{apiSpeed ?? "..."}</span> km/h
      </h3>

      <LineChart width={600} height={300} data={data}>
        <XAxis dataKey="timestamp" />
        <YAxis domain={["auto", "auto"]} />
        <Tooltip />
        <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
        <Line type="monotone" dataKey="value" stroke="#8884d8" />
      </LineChart>

      {allSpeeds.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h3>📊 All Speed Entries</h3>
          <ul>
            {allSpeeds.map((s) => (
              <li key={s.id}>
                ID: {s.id} | Value: {s.value} km/h | Time: {s.timestamp}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SpeedDisplay;

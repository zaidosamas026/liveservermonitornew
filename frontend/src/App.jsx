import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [cpu, setCpu] = useState(0);
  const [status, setStatus] = useState("Connecting...");
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    // Load recent readings first
    fetch("http://127.0.0.1:8000/api/readings/recent")
      .then((response) => response.json())
      .then((data) => {
        // Keep warnings only
        const warningReadings = data.filter(
          (reading) => reading.status === "warning"
        );

        setWarnings(warningReadings);
      })
      .catch((error) => {
        console.error("Error loading warnings:", error);
      });

    // Live WebSocket connection
    const socket = new WebSocket(
      "ws://127.0.0.1:8000/ws/metrics"
    );

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      setCpu(data.cpu);
      setStatus(data.status);

      // Add new warning live
      if (data.status === "warning") {
        const newWarning = {
          id: Date.now(),
          value: data.cpu,
          status: data.status,
          created_at: new Date().toISOString()
        };

        setWarnings((previousWarnings) => [
          newWarning,
          ...previousWarnings
        ].slice(0, 10));
      }
    };

    socket.onclose = () => {
      setStatus("Disconnected");
    };

    return () => {
      socket.close();
    };
  }, []);

  return (
    <div className="container">
      <h1>Live Server Health Monitor</h1>

      <div className="card">
        <h2>CPU Usage</h2>

        <div className="cpu-row">
          <div className="cpu-value">
            {cpu}%
          </div>

          <span className={`status-badge ${status}`}>
            {status}
          </span>
        </div>
      </div>

      <div className="warning-card">
        <h2>Recent Warnings</h2>

        {warnings.length === 0 ? (
          <p className="no-warning">
            No recent warnings
          </p>
        ) : (
          <ul>
            {warnings.map((warning) => (
              <li key={warning.id}>
                <span className="warning-value">
                  CPU: {warning.value}%
                </span>

                <span className="status-badge warning">
                  warning
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;

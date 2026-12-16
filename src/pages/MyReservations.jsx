// MyReservations page - see bookings from the backend and cancel them
import { useState, useEffect } from "react";
import { api } from "../api";

function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReservations() {
    try {
      const data = await api("/reservations");
      setReservations(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function handleCancel(id) {
    try {
      await api("/reservations/" + id + "/cancel", "PUT");
      loadReservations();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>My Reservations</h1>
      <button onClick={loadReservations}>Refresh</button>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && reservations.length === 0 && (
        <p>You have no reservations yet. Go to Reservations to book a table!</p>
      )}

      {reservations.map((res) => (
        <div key={res.id} className="reservation-box">
          <p>Name: {res.name}</p>
          <p>
            Date: {res.reservation_date} at {res.reservation_time.slice(0, 5)}
          </p>
          <p>
            Guests: {res.guests} (table {res.table_number})
          </p>
          <p>Type: {res.type}</p>
          {res.notes && <p>Notes: {res.notes}</p>}
          <p>
            <strong>Status: {res.status}</strong>
          </p>

          {res.status === "Approved" && <p>Your table is confirmed! 🎉</p>}

          {res.status !== "Cancelled" && (
            <button onClick={() => handleCancel(res.id)}>
              Cancel Reservation
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default MyReservations;
//===============Done==========================
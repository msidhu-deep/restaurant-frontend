// Reservations page - book a table or event through the backend
import { useState } from "react";
import { api } from "../api";

function Reservations() {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [type, setType] = useState("regular");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();

    if (name.trim() === "" || date === "" || time === "") {
      setError("Please fill in your name, date, and time.");
      return;
    }

    setError("");

    try {
      const data = await api("/reservations", "POST", {
        name,
        reservation_date: date,
        reservation_time: time,
        guests: Number(guests),
        type,
        notes,
      });

      setBooking({
        name,
        date,
        time,
        guests,
        type,
        notes,
        table: data.table_number,
        status: "Pending",
      });
    } catch (err) {
      // the backend checks dates, hours, and double booking
      setError(err.message);
    }
  }

  if (booking) {
    return (
      <div>
        <h1>Reservation Confirmed!</h1>
        <p>Name: {booking.name}</p>
        <p>
          Date: {booking.date} at {booking.time}
        </p>
        <p>Guests: {booking.guests}</p>
        <p>Type: {booking.type}</p>
        <p>Table: {booking.table}</p>
        {booking.notes && <p>Notes: {booking.notes}</p>}
        <p>Status: {booking.status}</p>
        <button onClick={() => setBooking(null)}>
          Make Another Reservation
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1>Reservations</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Name: </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label>Date: </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <label>Time: </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <div>
          <label>Guests: </label>
          <input
            type="number"
            min="1"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
          />
        </div>

        <div>
          <label>Type: </label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="regular">Regular Table</option>
            <option value="birthday">Birthday Party</option>
            <option value="corporate">Corporate Gathering</option>
          </select>
        </div>

        {type !== "regular" && (
          <div>
            <label>Special requirements: </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit">Book Now</button>
      </form>
    </div>
  );
}

export default Reservations;
//===============Done==========================
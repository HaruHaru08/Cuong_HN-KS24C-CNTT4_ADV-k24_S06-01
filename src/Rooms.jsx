import {useEffect, useState} from 'react';
import {formatDateDisplay} from './utils/date.js';

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function Rooms({onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState(getTodayIso);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((res) => {
        if (!res.ok) throw new Error('Không tải được danh sách phòng');
        return res.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(date)}`).then((res) => {
        if (!res.ok) throw new Error('Không tải được lịch đặt phòng');
        return res.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (cancelled) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  return (
    <section className="screen">
      <h2 className="page-title">Phòng họp</h2>

      <div className="date-filter">
        <label className="date-pill">
          <span>Ngày: {formatDateDisplay(date)}</span>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              if (e.target.value) setDate(e.target.value);
            }}
            aria-label="Chọn ngày xem phòng"
          />
        </label>
      </div>

      {error && <p className="message error">{error}</p>}
      {loading && <p className="muted">Đang tải danh sách phòng...</p>}

      {!loading && !error && (
        <div className="cards-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((b) => b.room_id === room.id);
            return (
              <article key={room.id} className="room-card">
                <h3>{room.name}</h3>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {roomBookings.length === 0 ? (
                    <p className="card-status-text">Còn trống cả ngày</p>
                  ) : (
                    roomBookings.map((b) => (
                      <p key={b.id} className="card-status-text">
                        {b.start_time}–{b.end_time} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => onBookRoom?.(room.id, date)}
                >
                  Đặt phòng này
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

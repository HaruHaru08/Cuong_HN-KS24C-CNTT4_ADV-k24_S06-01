import {useEffect, useState} from 'react';
import {formatDateDisplay} from './utils/date.js';

const CURRENT_USER = 'Nam';

export default function MySchedule() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}&status=all`)
      .then((res) => {
        if (!res.ok) throw new Error('Không tải được lịch của tôi');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Hủy lịch này?')) return;

    setCancellingId(bookingId);
    setError('');
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({status: 'cancelled'}),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Không thể hủy lịch');
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? data : item)),
      );
    } catch {
      setError('Không thể kết nối tới máy chủ');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="screen">
      <h2 className="page-title">Lịch của tôi</h2>

      {error && <p className="message error">{error}</p>}
      {loading && <p className="muted">Đang tải lịch đã đặt...</p>}

      {!loading && bookings.length === 0 && !error && (
        <p className="muted">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="cards-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article
                key={booking.id}
                className={`booking-card ${isCancelled ? 'cancelled' : ''}`}
              >
                <h3>{booking.title}</h3>
                <p className="card-meta">{booking.room_name}</p>
                <p className="card-meta">
                  {formatDateDisplay(booking.date)} · {booking.start_time}–{booking.end_time}
                </p>
                <div className="badge-row">
                  <span className={`status-badge ${isCancelled ? 'cancelled' : 'active'}`}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>
                {!isCancelled && (
                  <div className="actions">
                    <button
                      type="button"
                      className="outline-danger-btn"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                    >
                      {cancellingId === booking.id ? 'Đang hủy...' : 'Hủy lịch'}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

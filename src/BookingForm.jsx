import {useEffect, useState} from 'react';
import {getTimeSlotOptions} from './utils/date.js';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '', startTime: '', endTime: ''};

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(prefill ? {roomId: prefill.roomId || '1', date: prefill.date || ''} : {}),
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        roomId: prefill.roomId || prev.roomId,
        date: prefill.date || prev.date,
      }));
    }
  }, [prefill]);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const handleTimeChange = (event) => {
    const start = event.target.value;
    const slot = getTimeSlotOptions().find(s => s.start === start);
    setForm({...form, startTime: start, endTime: slot ? slot.end : ''});
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.endTime) {
      setIsError(true);
      setMessage('Vui lòng chọn khung giờ hợp lệ');
      return;
    }
    const response = await fetch('/api/bookings', {method: 'POST', body: JSON.stringify(form)});
    const result = await response.json();
    setIsError(!response.ok);
    setMessage(response.ok ? 'Đã đặt phòng' : result.error);
    if (response.ok) setForm(empty);
  };

  const slotOptions = getTimeSlotOptions();

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} placeholder="Ví dụ: Họp nhóm tuần" required /></label>
      <label>Ngày <input type="date" {...field('date')} required /></label>
      <label>
        Khung giờ
        <select value={form.startTime} onChange={handleTimeChange} required>
          <option value="">-- Chọn khung giờ --</option>
          {slotOptions.map(({start, end, label}) => (
            <option key={start} value={start}>{label}</option>
          ))}
        </select>
      </label>
      <input type="hidden" {...field('endTime')} />
      <button type="submit">Đặt phòng</button>
      {message && <p className={`message ${isError ? 'error' : 'success'}`}>{message}</p>}
    </form>
  );
}
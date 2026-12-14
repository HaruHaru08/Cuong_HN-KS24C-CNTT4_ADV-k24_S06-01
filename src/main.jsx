import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import BookingForm from './BookingForm.jsx';
import Rooms from './Rooms.jsx';
import MySchedule from './MySchedule.jsx';
import './styles.css';

function App() {
  const [active, setActive] = useState('book');
  const [prefill, setPrefill] = useState(null);

  const handleBookRoom = (roomId, date) => {
    setPrefill({roomId: String(roomId), date: date || ''});
    setActive('book');
  };

  return (
    <main>
      <header>
        <h1>Đặt phòng họp</h1>
        <nav>
          <button onClick={() => setActive('book')} className={active === 'book' ? 'active' : ''}>
            Đặt phòng
          </button>
          <button onClick={() => setActive('rooms')} className={active === 'rooms' ? 'active' : ''}>
            Phòng họp
          </button>
          <button onClick={() => setActive('schedule')} className={active === 'schedule' ? 'active' : ''}>
            Lịch của tôi
          </button>
        </nav>
      </header>
      {active === 'book' && <BookingForm prefill={prefill} />}
      {active === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
      {active === 'schedule' && <MySchedule />}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
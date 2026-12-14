import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const status = url.searchParams.get('status');
    let sql = 'SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON b.room_id = r.id WHERE 1=1';
    const params = [];
    if (status !== 'all') {
      sql += ' AND b.status = ?';
      params.push(status || 'active');
    }
    if (owner) {
      sql += ' AND b.owner = ?';
      params.push(owner);
    }
    if (date) {
      sql += ' AND b.date = ?';
      params.push(date);
    }
    sql += ' ORDER BY b.date, b.start_time';
    return send(response, 200, db.prepare(sql).all(...params));
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ? AND status = ?')
      .get(roomId, date, endTime, startTime, 'active');
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  if (request.method === 'PATCH') {
    const match = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
    if (match) {
      let raw = '';
      for await (const chunk of request) raw += chunk;
      const {status} = JSON.parse(raw);
      if (status !== 'cancelled') {
        return send(response, 400, {error: 'Trạng thái không hợp lệ'});
      }
      const id = match[1];
      const updated = db.prepare('UPDATE bookings SET status = ? WHERE id = ? AND status = ?').run('cancelled', id, 'active');
      if (updated.changes === 0) {
        return send(response, 404, {error: 'Không tìm thấy lịch hoặc đã hủy'});
      }
      const booking = db.prepare('SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON b.room_id = r.id WHERE b.id = ?').get(id);
      return send(response, 200, booking);
    }
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
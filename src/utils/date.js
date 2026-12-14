export function formatDateDisplay(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function formatDateTimeDisplay(isoDate, startTime, endTime) {
  return `${formatDateDisplay(isoDate)} ${startTime} - ${endTime}`;
}

export function parseDateInput(value) {
  return value;
}

export const timeSlots = [
  '08:00', '09:00', '10:00', '11:00',
  '13:00', '14:00', '15:00', '16:00', '17:00'
];

export function getTimeSlotOptions() {
  const options = [];
  for (let i = 0; i < timeSlots.length - 1; i++) {
    const start = timeSlots[i];
    const end = timeSlots[i + 1];
    // Skip lunch break (11:00 - 13:00) so only 1-hour working slots are offered
    if (start === '11:00' && end === '13:00') continue;
    options.push({ value: `${start}-${end}`, label: `${start} - ${end}`, start, end });
  }
  return options;
}
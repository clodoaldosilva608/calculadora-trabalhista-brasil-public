/**
 * Generates a Google Calendar event URL for a given deadline
 */
export function generateGoogleCalendarUrl(params: {
  title: string;
  date: Date;
  description?: string;
}): string {
  const { title, date, description } = params;

  // Format date as YYYYMMDD for all-day event
  const formatDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${day}`;
  };

  // End date is next day for all-day events
  const endDate = new Date(date);
  endDate.setDate(endDate.getDate() + 1);

  const params_url = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatDate(date)}/${formatDate(endDate)}`,
    details: description || '',
  });

  return `https://calendar.google.com/calendar/render?${params_url.toString()}`;
}

/**
 * Generates an .ics file content for download (works with any calendar app)
 */
export function generateIcsFile(params: {
  title: string;
  date: Date;
  description?: string;
}): string {
  const { title, date, description } = params;

  const formatDateIcs = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${day}`;
  };

  const endDate = new Date(date);
  endDate.setDate(endDate.getDate() + 1);

  const now = new Date();
  const uid = `${Date.now()}-${Math.random().toString(36).substring(2)}@rescisaotrabalhista.app`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Calculadora Trabalhista//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatDateIcs(now)}T000000Z`,
    `DTSTART;VALUE=DATE:${formatDateIcs(date)}`,
    `DTEND;VALUE=DATE:${formatDateIcs(endDate)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${(description || '').replace(/\n/g, '\\n')}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Lembrete: Prazo processual amanhã',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Lembrete: Prazo processual em 2 horas',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Downloads an .ics file
 */
export function downloadIcsFile(params: {
  title: string;
  date: Date;
  description?: string;
}) {
  const content = generateIcsFile(params);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `prazo-${params.title.replace(/\s+/g, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

import { PunchRecord } from '@/types';

export const calculateTotalHours = (punchIn: string, punchOut: string): string => {
  const start = new Date(punchIn);
  const end = new Date(punchOut);
  const diffMs = end.getTime() - start.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}:${minutes.toString().padStart(2, '0')}`;
};

export const determineShift = (punchInTime: Date): 'day' | 'night' => {
  const hour = punchInTime.getHours();
  // Day shift: 6 AM to 6 PM, Night shift: 6 PM to 6 AM
  return hour >= 6 && hour < 18 ? 'day' : 'night';
};

export const isLateArrival = (punchInTime: Date, shift: 'day' | 'night'): boolean => {
  const hour = punchInTime.getHours();
  const minute = punchInTime.getMinutes();
  
  if (shift === 'day') {
    // Late if after 8:20 AM
    return hour > 8 || (hour === 8 && minute > 20);
  } else {
    // Late if after 8:20 PM (20:20)
    return hour > 20 || (hour === 20 && minute > 20);
  }
};

export const formatDateForCSV = (isoString: string): string => {
  const date = new Date(isoString);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return `${month}/${day}/${year} ${hours}:${minutes.toString().padStart(2, '0')}`;
};

export const generateCSV = (records: PunchRecord[]): string => {
  const headers = ['Punching number', 'Department', 'Name', 'Punch in', 'Punch out', 'Total working hours'];
  const rows = records.map(record => [
    record.punchingNumber,
    record.department,
    record.name,
    formatDateForCSV(record.punchIn),
    record.punchOut ? formatDateForCSV(record.punchOut) : '',
    record.totalHours || '',
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');
  
  return csvContent;
};

export const downloadCSV = (csvContent: string, filename: string = 'attendance.csv') => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
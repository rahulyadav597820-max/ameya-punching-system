export interface Employee {
  punchingNumber: string;
  name: string;
  contract: 'Sai' | 'Saurabh' | 'Naps' | 'Gajanan' | 'Phule';
  department: 'Unit 1' | 'Unit 2' | 'Unit 3' | 'Logistic' | 'Packing' | 'Quality' | 'Housekeeping' | 'Process' | 'Maintenance' | 'Others';
}

export interface PunchRecord {
  id: string;
  punchingNumber: string;
  name: string;
  department: string;
  contract: string;
  punchIn: string; // ISO string
  punchOut: string | null; // ISO string or null
  totalHours: string | null; // Format: "h:mm"
  isLate: boolean;
  shift: 'day' | 'night';
}

export interface User {
  username: string;
  password: string;
  role: 'admin' | 'employee';
}
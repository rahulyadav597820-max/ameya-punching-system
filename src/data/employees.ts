import { Employee, User } from '@/types';

export const employees: Employee[] = [
  { punchingNumber: '001', name: 'Rajesh Kumar', contract: 'Sai', department: 'Unit 1' },
  { punchingNumber: '002', name: 'Priya Sharma', contract: 'Saurabh', department: 'Quality' },
  { punchingNumber: '003', name: 'Amit Patel', contract: 'Naps', department: 'Maintenance' },
  { punchingNumber: '004', name: 'Sneha Desai', contract: 'Gajanan', department: 'Housekeeping' },
  { punchingNumber: '005', name: 'Vikram Singh', contract: 'Phule', department: 'Unit 2' },
  { punchingNumber: '006', name: 'Anjali Mehta', contract: 'Sai', department: 'Quality' },
  { punchingNumber: '007', name: 'Rahul Joshi', contract: 'Saurabh', department: 'Unit 1' },
  { punchingNumber: '008', name: 'Pooja Reddy', contract: 'Naps', department: 'Packing' },
  { punchingNumber: '009', name: 'Suresh Yadav', contract: 'Gajanan', department: 'Maintenance' },
  { punchingNumber: '010', name: 'Kavita Nair', contract: 'Phule', department: 'Unit 3' },
];

export const users: User[] = [
  { username: 'admin', password: 'admin123', role: 'admin' },
  { username: 'user', password: 'user123', role: 'employee' },
];

// Initialize localStorage with employees if not exists
export const initializeData = () => {
  if (!localStorage.getItem('employees')) {
    localStorage.setItem('employees', JSON.stringify(employees));
  }
  if (!localStorage.getItem('punchRecords')) {
    localStorage.setItem('punchRecords', JSON.stringify([]));
  }
};
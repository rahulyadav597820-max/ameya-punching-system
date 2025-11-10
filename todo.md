# Employee Punch In/Out System - MVP Todo List

## Core Features to Implement

### 1. Data Types & Models (src/types/index.ts)
- Employee interface (punchingNumber, name, contract, department)
- PunchRecord interface (id, employeeId, punchIn, punchOut, totalHours, isLate, shift)
- User interface for authentication

### 2. Authentication System
- Login page (src/pages/Login.tsx)
- Simple authentication with localStorage
- Protected route wrapper

### 3. Punch In/Out Page (src/pages/PunchInOut.tsx)
- Employee lookup by punching number
- Display employee info (name, contract)
- Punch In button
- Punch Out button
- Validation: no double punch in, no punch out without punch in
- Calculate total working hours on punch out

### 4. Admin Dashboard (src/pages/AdminDashboard.tsx)
- Display all punch records in a table
- Show late arrival status (8:20 AM day shift, 8:20 PM night shift)
- CSV export button with proper formatting
- Filter/search functionality

### 5. Utilities (src/lib/punchUtils.ts)
- Calculate total working hours
- Determine if late arrival
- Format dates for CSV (m/d/yyyy h:mm)
- CSV generation logic

### 6. Mock Data (src/data/employees.ts)
- Pre-defined employee list with punching numbers

### 7. App Routing (src/App.tsx)
- Add routes for Login, PunchInOut, AdminDashboard
- Protected route logic

## File Structure
1. src/types/index.ts - TypeScript interfaces
2. src/data/employees.ts - Mock employee data
3. src/lib/punchUtils.ts - Utility functions
4. src/pages/Login.tsx - Login page
5. src/pages/PunchInOut.tsx - Punch in/out page
6. src/pages/AdminDashboard.tsx - Admin dashboard
7. src/App.tsx - Update routing
8. index.html - Update title

## Implementation Notes
- Use localStorage for: auth state, punch records, employee data
- Keep it simple: basic auth (username/password check)
- CSV format: Punching number, Department, Name, Punch in (m/d/yyyy h:mm), Punch out (m/d/yyyy h:mm), Total working hours (h:mm)
- Late logic: Compare punch in time with 8:20 AM/PM based on shift
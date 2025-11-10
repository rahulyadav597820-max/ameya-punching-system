import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { PunchRecord, Employee } from '@/types';
import { generateCSV, downloadCSV } from '@/lib/punchUtils';
import { LogOut, Download, Search, UserPlus, Trash2, TrendingUp, Users, Calendar } from 'lucide-react';
import { initializeData } from '@/data/employees';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface EmployeeStats {
  punchingNumber: string;
  name: string;
  department: string;
  totalDays: number;
  presentDays: number;
  lateDays: number;
  attendancePercentage: number;
}

export default function AdminDashboard() {
  const [records, setRecords] = useState<PunchRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<PunchRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
  const [deleteEmployeeDialogOpen, setDeleteEmployeeDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [deleteRecordDialogOpen, setDeleteRecordDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<PunchRecord | null>(null);
  
  // New employee form state
  const [newEmployee, setNewEmployee] = useState({
    punchingNumber: '',
    name: '',
    department: '' as 'Unit 1' | 'Unit 2' | 'Unit 3' | 'Logistic' | 'Packing' | 'Quality' | 'Housekeeping' | 'Process' | 'Maintenance' | 'Others' | '',
    contract: '' as 'Sai' | 'Saurabh' | 'Naps' | 'Gajanan' | 'Phule' | '',
  });
  
  const navigate = useNavigate();

  useEffect(() => {
    initializeData();
    const user = localStorage.getItem('currentUser');
    if (!user) {
      navigate('/login');
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== 'admin') {
      toast.error('Access denied. Admin only.');
      navigate('/punch');
      return;
    }

    loadRecords();
    loadEmployees();
  }, [navigate]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = records.filter(
        record =>
          record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.punchingNumber.includes(searchTerm) ||
          record.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredRecords(filtered);
    } else {
      setFilteredRecords(records);
    }
  }, [searchTerm, records]);

  useEffect(() => {
    if (employeeSearchTerm) {
      const filtered = employees.filter(
        emp =>
          emp.name.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
          emp.punchingNumber.includes(employeeSearchTerm) ||
          emp.department.toLowerCase().includes(employeeSearchTerm.toLowerCase())
      );
      setFilteredEmployees(filtered);
    } else {
      setFilteredEmployees(employees);
    }
  }, [employeeSearchTerm, employees]);

  const loadRecords = () => {
    const storedRecords: PunchRecord[] = JSON.parse(localStorage.getItem('punchRecords') || '[]');
    setRecords(storedRecords);
    setFilteredRecords(storedRecords);
  };

  const loadEmployees = () => {
    const storedEmployees: Employee[] = JSON.parse(localStorage.getItem('employees') || '[]');
    setEmployees(storedEmployees);
    setFilteredEmployees(storedEmployees);
  };

  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      toast.error('No records to export');
      return;
    }

    const completedRecords = filteredRecords.filter(record => record.punchOut !== null);
    
    if (completedRecords.length === 0) {
      toast.error('No completed records to export');
      return;
    }

    const csvContent = generateCSV(completedRecords);
    downloadCSV(csvContent, `attendance_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('CSV exported successfully!');
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newEmployee.punchingNumber || !newEmployee.name || !newEmployee.department || 
        !newEmployee.contract) {
      toast.error('All fields are required');
      return;
    }

    // Check for duplicate punching number
    const isDuplicate = employees.some(emp => emp.punchingNumber === newEmployee.punchingNumber);
    if (isDuplicate) {
      toast.error('Punching number already exists');
      return;
    }

    const employeeToAdd: Employee = {
      punchingNumber: newEmployee.punchingNumber,
      name: newEmployee.name,
      department: newEmployee.department as 'Unit 1' | 'Unit 2' | 'Unit 3' | 'Logistic' | 'Packing' | 'Quality' | 'Housekeeping' | 'Process' | 'Maintenance' | 'Others',
      contract: newEmployee.contract as 'Sai' | 'Saurabh' | 'Naps' | 'Gajanan' | 'Phule',
    };

    const updatedEmployees = [...employees, employeeToAdd];
    localStorage.setItem('employees', JSON.stringify(updatedEmployees));
    setEmployees(updatedEmployees);
    
    // Reset form
    setNewEmployee({
      punchingNumber: '',
      name: '',
      department: '',
      contract: '',
    });

    toast.success(`Employee ${employeeToAdd.name} added successfully!`);
  };

  const handleDeleteEmployeeClick = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setDeleteEmployeeDialogOpen(true);
  };

  const handleDeleteEmployeeConfirm = () => {
    if (!employeeToDelete) return;

    const updatedEmployees = employees.filter(emp => emp.punchingNumber !== employeeToDelete.punchingNumber);
    localStorage.setItem('employees', JSON.stringify(updatedEmployees));
    setEmployees(updatedEmployees);
    setDeleteEmployeeDialogOpen(false);
    setEmployeeToDelete(null);
    toast.success(`Employee ${employeeToDelete.name} deleted successfully!`);
  };

  const handleDeleteRecordClick = (record: PunchRecord) => {
    setRecordToDelete(record);
    setDeleteRecordDialogOpen(true);
  };

  const handleDeleteRecordConfirm = () => {
    if (!recordToDelete) return;

    const updatedRecords = records.filter(rec => rec.id !== recordToDelete.id);
    localStorage.setItem('punchRecords', JSON.stringify(updatedRecords));
    setRecords(updatedRecords);
    setDeleteRecordDialogOpen(false);
    setRecordToDelete(null);
    toast.success(`Punch record for ${recordToDelete.name} deleted successfully!`);
  };

  const getMonthlyStats = (): EmployeeStats[] => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get working days in current month (excluding Sundays)
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const workingDays = Array.from({ length: daysInMonth }, (_, i) => {
      const date = new Date(currentYear, currentMonth, i + 1);
      return date.getDay() !== 0; // Exclude Sundays
    }).filter(Boolean).length;

    return employees.map(emp => {
      const employeeRecords = records.filter(record => {
        const recordDate = new Date(record.punchIn);
        return record.punchingNumber === emp.punchingNumber &&
               recordDate.getMonth() === currentMonth &&
               recordDate.getFullYear() === currentYear;
      });

      const presentDays = new Set(employeeRecords.map(r => new Date(r.punchIn).toDateString())).size;
      const lateDays = employeeRecords.filter(r => r.isLate).length;
      const attendancePercentage = workingDays > 0 ? Math.round((presentDays / workingDays) * 100) : 0;

      return {
        punchingNumber: emp.punchingNumber,
        name: emp.name,
        department: emp.department,
        totalDays: workingDays,
        presentDays,
        lateDays,
        attendancePercentage,
      };
    });
  };

  const getDepartmentStats = () => {
    const stats = getMonthlyStats();
    const departmentMap = new Map<string, { total: number; present: number }>();

    stats.forEach(stat => {
      const current = departmentMap.get(stat.department) || { total: 0, present: 0 };
      departmentMap.set(stat.department, {
        total: current.total + stat.totalDays,
        present: current.present + stat.presentDays,
      });
    });

    return Array.from(departmentMap.entries()).map(([department, data]) => ({
      department,
      attendanceRate: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0,
    }));
  };

  const getAttendanceTrend = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    return Array.from({ length: Math.min(daysInMonth, now.getDate()) }, (_, i) => {
      const day = i + 1;
      const dayRecords = records.filter(record => {
        const recordDate = new Date(record.punchIn);
        return recordDate.getMonth() === currentMonth &&
               recordDate.getFullYear() === currentYear &&
               recordDate.getDate() === day;
      });

      const uniqueEmployees = new Set(dayRecords.map(r => r.punchingNumber)).size;
      const lateCount = dayRecords.filter(r => r.isLate).length;

      return {
        day: `Day ${day}`,
        present: uniqueEmployees,
        late: lateCount,
      };
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  const formatDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString();
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString();
  };

  const monthlyStats = getMonthlyStats();
  const departmentStats = getDepartmentStats();
  const attendanceTrend = getAttendanceTrend();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6 py-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Ameya Punching System - Admin Dashboard</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/punch')}>
              Go to Punch Page
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <Tabs defaultValue="attendance" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="attendance">Attendance Records</TabsTrigger>
            <TabsTrigger value="employees">Employee Management</TabsTrigger>
            <TabsTrigger value="analytics">Monthly Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="attendance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Records</CardTitle>
                <CardDescription>View and manage all employee punch records</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search by name, punching number, or department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button onClick={handleExportCSV}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Punching #</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Contract</TableHead>
                        <TableHead>Punch In</TableHead>
                        <TableHead>Punch Out</TableHead>
                        <TableHead>Total Hours</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRecords.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center text-gray-500">
                            No records found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredRecords.map((record) => (
                          <TableRow key={record.id}>
                            <TableCell className="font-medium">{record.punchingNumber}</TableCell>
                            <TableCell>{record.name}</TableCell>
                            <TableCell>{record.department}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{record.contract}</Badge>
                            </TableCell>
                            <TableCell className="text-sm">{formatDateTime(record.punchIn)}</TableCell>
                            <TableCell className="text-sm">
                              {record.punchOut ? formatDateTime(record.punchOut) : (
                                <Badge variant="secondary">Active</Badge>
                              )}
                            </TableCell>
                            <TableCell>{record.totalHours || '-'}</TableCell>
                            <TableCell>
                              {record.isLate ? (
                                <Badge variant="destructive">Late</Badge>
                              ) : (
                                <Badge variant="default" className="bg-green-600">On Time</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteRecordClick(record)}
                                className="hover:bg-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex justify-between items-center text-sm text-gray-600">
                  <p>Total Records: {filteredRecords.length}</p>
                  <p>
                    Late Arrivals: {filteredRecords.filter(r => r.isLate).length} | 
                    On Time: {filteredRecords.filter(r => !r.isLate).length}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employees" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add New Employee</CardTitle>
                <CardDescription>Register a new employee in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddEmployee} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="punchingNumber">Punching Number *</Label>
                      <Input
                        id="punchingNumber"
                        placeholder="e.g., 011"
                        value={newEmployee.punchingNumber}
                        onChange={(e) => setNewEmployee({ ...newEmployee, punchingNumber: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        placeholder="e.g., John Doe"
                        value={newEmployee.name}
                        onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department *</Label>
                      <Select
                        value={newEmployee.department}
                        onValueChange={(value: string) => setNewEmployee({ ...newEmployee, department: value as 'Unit 1' | 'Unit 2' | 'Unit 3' | 'Logistic' | 'Packing' | 'Quality' | 'Housekeeping' | 'Process' | 'Maintenance' | 'Others' })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Unit 1">Unit 1</SelectItem>
                          <SelectItem value="Unit 2">Unit 2</SelectItem>
                          <SelectItem value="Unit 3">Unit 3</SelectItem>
                          <SelectItem value="Logistic">Logistic</SelectItem>
                          <SelectItem value="Packing">Packing</SelectItem>
                          <SelectItem value="Quality">Quality</SelectItem>
                          <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                          <SelectItem value="Process">Process</SelectItem>
                          <SelectItem value="Maintenance">Maintenance</SelectItem>
                          <SelectItem value="Others">Others</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contract">Contract *</Label>
                      <Select
                        value={newEmployee.contract}
                        onValueChange={(value: string) => setNewEmployee({ ...newEmployee, contract: value as 'Sai' | 'Saurabh' | 'Naps' | 'Gajanan' | 'Phule' })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select contract" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Sai">Sai</SelectItem>
                          <SelectItem value="Saurabh">Saurabh</SelectItem>
                          <SelectItem value="Naps">Naps</SelectItem>
                          <SelectItem value="Gajanan">Gajanan</SelectItem>
                          <SelectItem value="Phule">Phule</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button type="submit" className="w-full md:w-auto">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Employee
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>All Employees</CardTitle>
                <CardDescription>View and manage registered employees</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search employees..."
                    value={employeeSearchTerm}
                    onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Punching #</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Contract</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEmployees.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-gray-500">
                            No employees found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredEmployees.map((employee) => (
                          <TableRow key={employee.punchingNumber}>
                            <TableCell className="font-medium">{employee.punchingNumber}</TableCell>
                            <TableCell>{employee.name}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{employee.department}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{employee.contract}</Badge>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteEmployeeClick(employee)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="text-sm text-gray-600">
                  Total Employees: {filteredEmployees.length}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{employees.length}</div>
                  <p className="text-xs text-muted-foreground">Active in system</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Attendance</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {monthlyStats.length > 0
                      ? Math.round(monthlyStats.reduce((sum, s) => sum + s.attendancePercentage, 0) / monthlyStats.length)
                      : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Late Arrivals</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {monthlyStats.reduce((sum, s) => sum + s.lateDays, 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Employee Monthly Statistics</CardTitle>
                <CardDescription>Detailed attendance breakdown for each employee</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Working Days</TableHead>
                        <TableHead>Present Days</TableHead>
                        <TableHead>Late Days</TableHead>
                        <TableHead>Attendance %</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthlyStats.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-gray-500">
                            No data available
                          </TableCell>
                        </TableRow>
                      ) : (
                        monthlyStats.map((stat) => (
                          <TableRow key={stat.punchingNumber}>
                            <TableCell className="font-medium">{stat.name}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{stat.department}</Badge>
                            </TableCell>
                            <TableCell>{stat.totalDays}</TableCell>
                            <TableCell>{stat.presentDays}</TableCell>
                            <TableCell>
                              {stat.lateDays > 0 ? (
                                <Badge variant="destructive">{stat.lateDays}</Badge>
                              ) : (
                                <span className="text-gray-500">0</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${
                                      stat.attendancePercentage >= 90
                                        ? 'bg-green-600'
                                        : stat.attendancePercentage >= 75
                                        ? 'bg-yellow-600'
                                        : 'bg-red-600'
                                    }`}
                                    style={{ width: `${stat.attendancePercentage}%` }}
                                  />
                                </div>
                                <span className="text-sm font-medium">{stat.attendancePercentage}%</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Attendance Trend</CardTitle>
                  <CardDescription>Present and late arrivals by day</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={attendanceTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="present" stroke="#0088FE" name="Present" />
                      <Line type="monotone" dataKey="late" stroke="#FF8042" name="Late" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Department-wise Attendance</CardTitle>
                  <CardDescription>Attendance rate by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={departmentStats}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="department" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="attendanceRate" fill="#8884d8" name="Attendance Rate %" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Late Arrivals Distribution</CardTitle>
                <CardDescription>Employee-wise late arrival count</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyStats.filter(s => s.lateDays > 0)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="lateDays" fill="#FF8042" name="Late Days" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Employee Delete Dialog */}
      <AlertDialog open={deleteEmployeeDialogOpen} onOpenChange={setDeleteEmployeeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete employee <strong>{employeeToDelete?.name}</strong> (Punching #: {employeeToDelete?.punchingNumber}).
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEmployeeConfirm} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Punch Record Delete Dialog */}
      <AlertDialog open={deleteRecordDialogOpen} onOpenChange={setDeleteRecordDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Punch Record?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the punch record for <strong>{recordToDelete?.name}</strong> on{' '}
              <strong>{recordToDelete ? formatDate(recordToDelete.punchIn) : ''}</strong>.
              <br />
              <br />
              Punch Type: {recordToDelete?.punchOut ? 'Complete (In & Out)' : 'Punch In Only'}
              <br />
              This action cannot be undone and will affect the monthly analytics.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecordConfirm} className="bg-red-600 hover:bg-red-700">
              Delete Record
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
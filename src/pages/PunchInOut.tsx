import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Employee, PunchRecord } from '@/types';
import { calculateTotalHours, determineShift, isLateArrival } from '@/lib/punchUtils';
import { initializeData } from '@/data/employees';
import { LogOut, Clock, User, Briefcase, Building2 } from 'lucide-react';

export default function PunchInOut() {
  const [punchingNumber, setPunchingNumber] = useState('');
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [hasPunchedIn, setHasPunchedIn] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<PunchRecord | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    initializeData();
    const user = localStorage.getItem('currentUser');
    if (!user) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLookup = () => {
    const employees: Employee[] = JSON.parse(localStorage.getItem('employees') || '[]');
    const found = employees.find(emp => emp.punchingNumber === punchingNumber);
    
    if (found) {
      setEmployee(found);
      checkPunchStatus(found.punchingNumber);
    } else {
      toast.error('Employee not found');
      setEmployee(null);
      setHasPunchedIn(false);
    }
  };

  const checkPunchStatus = (punchingNumber: string) => {
    const records: PunchRecord[] = JSON.parse(localStorage.getItem('punchRecords') || '[]');
    const activeRecord = records.find(
      record => record.punchingNumber === punchingNumber && record.punchOut === null
    );
    
    if (activeRecord) {
      setHasPunchedIn(true);
      setCurrentRecord(activeRecord);
    } else {
      setHasPunchedIn(false);
      setCurrentRecord(null);
    }
  };

  const handleDepartmentChange = (newDepartment: string) => {
    if (!employee) return;

    const employees: Employee[] = JSON.parse(localStorage.getItem('employees') || '[]');
    const employeeIndex = employees.findIndex(emp => emp.punchingNumber === employee.punchingNumber);

    if (employeeIndex === -1) {
      toast.error('Employee not found in system');
      return;
    }

    // Update the employee's department
    employees[employeeIndex].department = newDepartment as 'Unit 1' | 'Unit 2' | 'Unit 3' | 'Logistic' | 'Packing' | 'Quality' | 'Housekeeping' | 'Process' | 'Maintenance' | 'Others';
    
    // Save to localStorage
    localStorage.setItem('employees', JSON.stringify(employees));

    // Update local state
    setEmployee({ ...employee, department: newDepartment as 'Unit 1' | 'Unit 2' | 'Unit 3' | 'Logistic' | 'Packing' | 'Quality' | 'Housekeeping' | 'Process' | 'Maintenance' | 'Others' });

    toast.success(`Department changed to ${newDepartment} successfully!`);
  };

  const handlePunchIn = () => {
    if (!employee) return;

    const records: PunchRecord[] = JSON.parse(localStorage.getItem('punchRecords') || '[]');
    const hasActivePunch = records.some(
      record => record.punchingNumber === employee.punchingNumber && record.punchOut === null
    );

    if (hasActivePunch) {
      toast.error('You have already punched in. Please punch out first.');
      return;
    }

    const now = new Date();
    const shift = determineShift(now);
    const late = isLateArrival(now, shift);

    const newRecord: PunchRecord = {
      id: Date.now().toString(),
      punchingNumber: employee.punchingNumber,
      name: employee.name,
      department: employee.department,
      contract: employee.contract,
      punchIn: now.toISOString(),
      punchOut: null,
      totalHours: null,
      isLate: late,
      shift: shift,
    };

    records.push(newRecord);
    localStorage.setItem('punchRecords', JSON.stringify(records));
    setHasPunchedIn(true);
    setCurrentRecord(newRecord);
    toast.success(`Punched in successfully! ${late ? '(Late arrival)' : ''}`);
  };

  const handlePunchOut = () => {
    if (!employee || !currentRecord) return;

    const records: PunchRecord[] = JSON.parse(localStorage.getItem('punchRecords') || '[]');
    const recordIndex = records.findIndex(r => r.id === currentRecord.id);

    if (recordIndex === -1) {
      toast.error('No active punch in found');
      return;
    }

    const now = new Date();
    const totalHours = calculateTotalHours(currentRecord.punchIn, now.toISOString());

    records[recordIndex].punchOut = now.toISOString();
    records[recordIndex].totalHours = totalHours;

    localStorage.setItem('punchRecords', JSON.stringify(records));
    setHasPunchedIn(false);
    setCurrentRecord(null);
    toast.success(`Punched out successfully! Total hours: ${totalHours}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto space-y-6 py-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Ameya Punching System</h1>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Enter Punching Number</CardTitle>
            <CardDescription>Enter your employee punching number to continue</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="punchingNumber">Punching Number</Label>
                <Input
                  id="punchingNumber"
                  type="text"
                  placeholder="e.g., 001"
                  value={punchingNumber}
                  onChange={(e) => setPunchingNumber(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleLookup()}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleLookup}>Lookup</Button>
              </div>
            </div>

            {employee && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg space-y-3">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Employee Name</p>
                    <p className="font-semibold text-lg">{employee.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-600">Contract</p>
                    <Badge variant="secondary">{employee.contract}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <div className="flex-1">
                    <Label htmlFor="department" className="text-sm text-gray-600">
                      Change Department
                    </Label>
                    <Select
                      value={employee.department}
                      onValueChange={handleDepartmentChange}
                    >
                      <SelectTrigger id="department" className="mt-1">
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
                </div>

                {hasPunchedIn && currentRecord && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm font-medium text-green-800">
                      Punched in at: {new Date(currentRecord.punchIn).toLocaleString()}
                    </p>
                    {currentRecord.isLate && (
                      <Badge variant="destructive" className="mt-2">Late Arrival</Badge>
                    )}
                  </div>
                )}

                <div className="flex gap-3 mt-4">
                  <Button
                    onClick={handlePunchIn}
                    disabled={hasPunchedIn}
                    className="flex-1"
                    variant={hasPunchedIn ? 'secondary' : 'default'}
                  >
                    Punch In
                  </Button>
                  <Button
                    onClick={handlePunchOut}
                    disabled={!hasPunchedIn}
                    className="flex-1"
                    variant={!hasPunchedIn ? 'secondary' : 'default'}
                  >
                    Punch Out
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
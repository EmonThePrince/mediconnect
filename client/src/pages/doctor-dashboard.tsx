import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import ScheduleManager from "@/components/schedule-manager";
import { Clock, CalendarIcon, Filter, CalendarOff, Trash2, Plus, Power } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Doctor {
  id: string;
  name: string;
  designation: string;
  currentSerial: number;
  status: string;
}

interface Appointment {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  patientPhone: string;
  appointmentDate: string;
  session: string;
  serialNumber: number;
  status: string;
}

interface Holiday {
  id: string;
  doctorId: string;
  date: string;
  reason: string | null;
}

function SerialControl({ currentSerial }: { currentSerial: number }) {
  const [serial, setSerial] = useState<string>(currentSerial.toString());
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();

  const setSerialMutation = useMutation({
    mutationFn: async (newSerial: number) => {
      const res = await fetch('/api/doctor/serial', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial: newSerial }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/doctor/me'] });
      setIsEditing(false);
    },
  });

  const handleSetSerial = () => {
    const numSerial = parseInt(serial);
    if (!isNaN(numSerial) && numSerial >= 0) {
      setSerialMutation.mutate(numSerial);
    }
  };

  useEffect(() => {
    setSerial(currentSerial.toString());
  }, [currentSerial]);

  if (!isEditing) {
    return (
      <Button 
        onClick={() => setIsEditing(true)} 
        variant="outline" 
        className="w-full"
      >
        Set Serial Manually
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      <Input
        type="number"
        min="0"
        value={serial}
        onChange={(e) => setSerial(e.target.value)}
        placeholder="Enter serial number"
        className="w-full"
      />
      <div className="flex gap-2">
        <Button 
          onClick={handleSetSerial}
          className="flex-1"
          disabled={setSerialMutation.isPending}
        >
          {setSerialMutation.isPending ? "Setting..." : "Set"}
        </Button>
        <Button 
          onClick={() => {
            setIsEditing(false);
            setSerial(currentSerial.toString());
          }}
          variant="outline"
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedSession, setSelectedSession] = useState<string>("all");
  
  // Holiday management state
  const [holidayDialogOpen, setHolidayDialogOpen] = useState(false);
  const [holidayDate, setHolidayDate] = useState<Date | undefined>();
  const [holidayReason, setHolidayReason] = useState("");

  // Confirmation dialog states
  const [deleteHolidayConfirm, setDeleteHolidayConfirm] = useState<string | null>(null);
  const [deleteAppointmentConfirm, setDeleteAppointmentConfirm] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setLocation("/login");
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== "doctor") {
      setLocation("/");
      return;
    }
    setUser(parsedUser);
  }, [setLocation]);

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["doctor-dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/doctor/dashboard", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch dashboard");
      return response.json();
    },
    refetchInterval: 5000, // Poll every 5 seconds for real-time serial updates
  });

  const { data: appointments = [] } = useQuery<Appointment[]>({
    queryKey: ["doctor-appointments"],
    queryFn: async () => {
      const response = await fetch("/api/doctor/appointments", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch appointments");
      return response.json();
    },
  });

  const { data: schedules = [] } = useQuery<Array<{
    id: string;
    dayOfWeek: string;
    session: 'Morning' | 'Evening';
    startTime: string;
    endTime: string;
  }>>({
    queryKey: ['/api/doctor/schedules'],
  });

  const nextPatientMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/doctor/next-patient", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to increment serial");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-dashboard"] });
    },
  });

  // Holiday queries and mutations
  const { data: holidays = [] } = useQuery<Holiday[]>({
    queryKey: ["doctor-holidays"],
    queryFn: async () => {
      const response = await fetch("/api/doctor/holidays", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch holidays");
      return response.json();
    },
  });

  const createHolidayMutation = useMutation({
    mutationFn: async (data: { date: string; reason: string }) => {
      const response = await fetch("/api/doctor/holidays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create holiday");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-holidays"] });
      setHolidayDialogOpen(false);
      setHolidayDate(undefined);
      setHolidayReason("");
      toast({
        title: "Off Day Added",
        description: "Patients cannot book appointments on this date.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Add Off Day",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteHolidayMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/doctor/holidays/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete holiday");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-holidays"] });
      setDeleteHolidayConfirm(null);
      toast({
        title: "Off Day Removed",
        description: "Patients can now book appointments on this date.",
      });
    },
  });

  const toggleAvailabilityMutation = useMutation({
    mutationFn: async (status: 'Available' | 'Unavailable') => {
      const response = await fetch("/api/doctor/availability", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update availability");
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["doctor-dashboard"] });
      toast({
        title: data.status === 'Available' ? "Now Available" : "Now Unavailable",
        description: data.status === 'Available' 
          ? "Your serial counter has been reset to 0." 
          : "Patients cannot book appointments until you're available again.",
      });
    },
  });

  const handleAddHoliday = () => {
    if (!holidayDate) {
      toast({
        title: "Missing Date",
        description: "Please select a date for the off day.",
        variant: "destructive",
      });
      return;
    }

    createHolidayMutation.mutate({
      date: holidayDate.toISOString(),
      reason: holidayReason || "Off Day",
    });
  };

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`/api/doctor/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
    },
  });

  const deleteAppointmentMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/doctor/appointments/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete appointment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
      setDeleteAppointmentConfirm(null);
      toast({
        title: "Appointment Deleted",
        description: "The appointment has been removed successfully.",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      return response.json();
    },
    onSuccess: () => {
      localStorage.removeItem("user");
      setLocation("/login");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const doctor = dashboardData?.doctor as Doctor;
  const todayAppointments = dashboardData?.todayAppointments || [];

  // Get current session info
  const getCurrentSession = () => {
    const now = new Date();
    const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const todaySchedules = schedules.filter(s => s.dayOfWeek === dayName);
    
    for (const schedule of todaySchedules) {
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const [endHour, endMin] = schedule.endTime.split(':').map(Number);
      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;
      
      if (currentTime >= startTime && currentTime <= endTime) {
        return {
          active: true,
          session: schedule.session,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
        };
      }
    }
    
    // Find next session today
    for (const schedule of todaySchedules) {
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const startTime = startHour * 60 + startMin;
      
      if (currentTime < startTime) {
        return {
          active: false,
          session: schedule.session,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
        };
      }
    }
    
    return null;
  };

  const currentSession = getCurrentSession();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome, {doctor?.name}</p>
            </div>
            <Button onClick={() => logoutMutation.mutate()} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Current Serial</CardTitle>
            </CardHeader>
            <CardContent>
              {doctor?.currentSerial && doctor.currentSerial > 0 ? (
                <div className="text-3xl font-bold mb-4">{doctor.currentSerial}</div>
              ) : (
                <div className="mb-4">
                  <div className="text-lg font-medium text-gray-500 mb-1">Not inspecting anyone</div>
                  <p className="text-sm text-gray-400">Click "Next Patient" to start</p>
                </div>
              )}
              <div className="space-y-2">
                <Button 
                  onClick={() => nextPatientMutation.mutate()} 
                  className="w-full"
                  disabled={nextPatientMutation.isPending}
                >
                  Next Patient
                </Button>
                <SerialControl currentSerial={doctor?.currentSerial || 0} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                <Clock className="h-4 w-4 mr-2" />
                Current Session
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentSession ? (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={currentSession.active ? 'default' : 'secondary'} className={currentSession.active ? 'bg-green-600' : ''}>
                      {currentSession.active ? 'Active Now' : 'Upcoming'}
                    </Badge>
                  </div>
                  <div className="text-lg font-semibold">{currentSession.session}</div>
                  <p className="text-sm text-gray-600 mt-1">
                    {currentSession.startTime} - {currentSession.endTime}
                  </p>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-sm text-gray-500">No session today</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Availability Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Power className={`h-5 w-5 ${doctor?.status === 'Available' ? 'text-green-600' : 'text-gray-400'}`} />
                  <span className="text-lg font-semibold">
                    {doctor?.status === 'Available' ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <Switch
                  checked={doctor?.status === 'Available'}
                  onCheckedChange={(checked) => {
                    toggleAvailabilityMutation.mutate(checked ? 'Available' : 'Unavailable');
                  }}
                  disabled={toggleAvailabilityMutation.isPending}
                />
              </div>
              <p className="text-xs text-gray-500">
                {doctor?.status === 'Available' 
                  ? 'Patients can book appointments' 
                  : 'Booking is currently disabled'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Today's Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{todayAppointments.length}</div>
              <p className="text-sm text-gray-600 mt-2">Scheduled for today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={doctor?.status === 'Available' ? 'default' : 'secondary'} className="text-lg">
                {doctor?.status}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Tabbed Management Section */}
        <Tabs defaultValue="schedule" className="mb-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="schedule">Schedule Management</TabsTrigger>
            <TabsTrigger value="holidays">Off Days Management</TabsTrigger>
          </TabsList>

          <TabsContent value="schedule" className="mt-6">
            <ScheduleManager />
          </TabsContent>

          <TabsContent value="holidays" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Off Days / Holidays</CardTitle>
                    <CardDescription>
                      Mark dates when you're unavailable. Patients cannot book appointments on these dates.
                    </CardDescription>
                  </div>
                  <Button onClick={() => setHolidayDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Off Day
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {holidays.length === 0 ? (
                  <div className="text-center py-12">
                    <CalendarOff className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No off days scheduled</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Add dates when you won't be available for appointments
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {holidays
                      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                      .map((holiday) => {
                        const holidayDate = new Date(holiday.date);
                        const isPast = holidayDate < new Date();
                        
                        return (
                          <div
                            key={holiday.id}
                            className={`flex items-center justify-between p-4 border rounded-lg ${
                              isPast ? 'bg-gray-50 opacity-60' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <CalendarOff className={`h-5 w-5 ${isPast ? 'text-gray-400' : 'text-red-600'}`} />
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-gray-900">
                                    {format(holidayDate, 'EEEE, MMMM d, yyyy')}
                                  </p>
                                  {isPast && (
                                    <Badge variant="secondary" className="text-xs">Past</Badge>
                                  )}
                                </div>
                                {holiday.reason && (
                                  <p className="text-sm text-gray-600 mt-1">{holiday.reason}</p>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteHolidayConfirm(holiday.id)}
                              disabled={deleteHolidayMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Appointments Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle>Appointments Management</CardTitle>
                <CardDescription>View and manage all your appointments (Serial numbers are per session)</CardDescription>
              </div>
              
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex flex-col gap-2">
                  <Label className="text-xs text-gray-600">Filter by Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-[200px] justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="flex flex-col gap-2">
                  <Label className="text-xs text-gray-600">Filter by Session</Label>
                  <Select value={selectedSession} onValueChange={setSelectedSession}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sessions</SelectItem>
                      <SelectItem value="Morning">Morning Only</SelectItem>
                      <SelectItem value="Evening">Evening Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSelectedDate(new Date());
                      setSelectedSession("all");
                    }}
                    className="h-10"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {(() => {
              // Filter appointments based on selected date and session
              const filteredAppointments = appointments.filter(appointment => {
                const appointmentDate = new Date(appointment.appointmentDate);
                const dateMatch = selectedDate 
                  ? appointmentDate.toDateString() === selectedDate.toDateString()
                  : true;
                
                const sessionMatch = selectedSession === 'all' 
                  ? true 
                  : appointment.session === selectedSession;
                
                return dateMatch && sessionMatch;
              }).sort((a, b) => {
                // Sort by date first
                const dateCompare = new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime();
                if (dateCompare !== 0) return dateCompare;
                // Then by session (Morning before Evening)
                if (a.session !== b.session) return a.session === 'Morning' ? -1 : 1;
                // Finally by serial number
                return a.serialNumber - b.serialNumber;
              });

              if (filteredAppointments.length === 0) {
                return (
                  <Alert>
                    <AlertDescription>
                      No appointments found for the selected filters.
                      {selectedDate && ` (${format(selectedDate, "PPP")}${selectedSession !== 'all' ? ` - ${selectedSession}` : ''})`}
                    </AlertDescription>
                  </Alert>
                );
              }

              // Count appointments by session for the summary
              const morningCount = filteredAppointments.filter(a => a.session === 'Morning').length;
              const eveningCount = filteredAppointments.filter(a => a.session === 'Evening').length;

              return (
                <>
                  {/* Summary Card */}
                  <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          {selectedDate ? format(selectedDate, "PPPP") : "All Dates"}
                        </p>
                        <div className="flex gap-4 mt-2">
                          {(selectedSession === 'all' || selectedSession === 'Morning') && morningCount > 0 && (
                            <div className="flex items-center gap-2">
                              <Badge variant="default">Morning</Badge>
                              <span className="text-sm text-gray-700">{morningCount} patient{morningCount !== 1 ? 's' : ''}</span>
                            </div>
                          )}
                          {(selectedSession === 'all' || selectedSession === 'Evening') && eveningCount > 0 && (
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">Evening</Badge>
                              <span className="text-sm text-gray-700">{eveningCount} patient{eveningCount !== 1 ? 's' : ''}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-blue-600">{filteredAppointments.length}</p>
                        <p className="text-xs text-gray-600">Total Appointments</p>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Session</TableHead>
                      <TableHead>Serial</TableHead>
                      <TableHead>Patient Name</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell>
                          {new Date(appointment.appointmentDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={appointment.session === 'Morning' ? 'default' : 'secondary'}>
                            {appointment.session}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-bold text-lg">{appointment.serialNumber}</TableCell>
                        <TableCell>{appointment.patientName}</TableCell>
                        <TableCell>{appointment.patientAge}</TableCell>
                        <TableCell>{appointment.patientGender}</TableCell>
                        <TableCell>{appointment.patientPhone}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              appointment.status === 'Normal' ? 'default' :
                              appointment.status === 'Late' ? 'secondary' :
                              'destructive'
                            }
                          >
                            {appointment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {appointment.status !== 'Late' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'Late' })}
                              >
                                Mark Late
                              </Button>
                            )}
                            {appointment.status !== 'Cancelled' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'Cancelled' })}
                              >
                                Cancel
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setDeleteAppointmentConfirm(appointment.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                  </div>
                </>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* Add Off Day Dialog */}
      <Dialog open={holidayDialogOpen} onOpenChange={setHolidayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Off Day / Holiday</DialogTitle>
            <DialogDescription>
              Select a date when you'll be unavailable. Patients won't be able to book appointments on this date.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {holidayDate ? format(holidayDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={holidayDate}
                    onSelect={setHolidayDate}
                    disabled={(date) => {
                      // Allow any future date
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      return date < today;
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <p className="text-xs text-gray-500">Select any future date without restriction</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason (Optional)</Label>
              <Textarea
                id="reason"
                value={holidayReason}
                onChange={(e) => setHolidayReason(e.target.value)}
                placeholder="e.g., Personal leave, Conference, Vacation"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHolidayDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAddHoliday}
              disabled={!holidayDate || createHolidayMutation.isPending}
            >
              {createHolidayMutation.isPending ? "Adding..." : "Add Off Day"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Holiday Confirmation Dialog */}
      <AlertDialog open={!!deleteHolidayConfirm} onOpenChange={() => setDeleteHolidayConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Off Day?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this off day? Patients will be able to book appointments on this date again. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteHolidayConfirm && deleteHolidayMutation.mutate(deleteHolidayConfirm)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Appointment Confirmation Dialog */}
      <AlertDialog open={!!deleteAppointmentConfirm} onOpenChange={() => setDeleteAppointmentConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete this appointment? The patient will not be notified. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteAppointmentConfirm && deleteAppointmentMutation.mutate(deleteAppointmentConfirm)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

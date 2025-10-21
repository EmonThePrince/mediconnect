import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import AppointmentModal from "@/components/appointment-modal";
import type { Doctor, Hospital, Department, Appointment } from "@shared/schema-sqlite";
import { AppointmentBooking, QueueStatus } from "@/lib/types";
import { ArrowLeft, Phone, Mail, MapPin, Hospital as HospitalIcon, Award, GraduationCap, CheckCircle, CalendarIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

export default function DoctorProfile() {
  const [, params] = useRoute("/doctors/:doctorId");
  const doctorId = params?.doctorId;
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAppointment, setNewAppointment] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [bookingData, setBookingData] = useState({
    doctorId: doctorId || '',
    patientName: '',
    patientAge: 0,
    patientGender: '',
    patientPhone: '',
    session: 'Morning' as 'Morning' | 'Evening',
  });

  const { data: doctor, isLoading: doctorLoading } = useQuery<Doctor & { hospitalId?: string }>({
    queryKey: ['/api/doctors', doctorId],
    enabled: !!doctorId,
  });

  const { data: hospital } = useQuery<Hospital>({
    queryKey: ['/api/hospitals', (doctor as any)?.hospitalId],
    enabled: !!(doctor as any)?.hospitalId,
  });

  const { data: department } = useQuery<Department>({
    queryKey: ['/api/departments', doctor?.departmentId],
    enabled: !!doctor?.departmentId,
  });

  const { data: schedules = [] } = useQuery<Array<{
    id: string;
    dayOfWeek: string;
    session: 'Morning' | 'Evening';
    startTime: string;
    endTime: string;
  }>>({
    queryKey: ['/api/doctors', doctorId, 'schedules'],
    enabled: !!doctorId,
  });

  const { data: holidays = [] } = useQuery<Array<{
    id: string;
    date: string;
  }>>({
    queryKey: ['/api/doctors', doctorId, 'holidays'],
    enabled: !!doctorId,
  });

  const bookAppointmentMutation = useMutation({
    mutationFn: async (data: { date: Date; booking: Omit<AppointmentBooking, 'appointmentDate'> }) => {
      const appointmentPayload = {
        ...data.booking,
        appointmentDate: data.date.toISOString(),
      };
      
      const response = await apiRequest('POST', '/api/appointments', appointmentPayload);
      return response.json();
    },
    onSuccess: (appointment: Appointment) => {
      setNewAppointment(appointment);
      setIsModalOpen(true);
      toast({
        title: "Appointment Booked!",
        description: `Your serial number is ${appointment.serialNumber}`,
      });
      // Reset form
      setSelectedDate(new Date());
      setBookingData(prev => ({
        ...prev,
        patientName: '',
        patientAge: 0,
        patientGender: '',
        patientPhone: '',
        session: 'Morning',
      }));
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "Unable to book appointment. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (doctorLoading) {
    return (
      <div className="pb-20 md:pb-0 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-64"></div>
            <div className="h-48 bg-gray-300 rounded-xl"></div>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-32 bg-gray-300 rounded-xl"></div>
                <div className="h-48 bg-gray-300 rounded-xl"></div>
              </div>
              <div className="space-y-6">
                <div className="h-32 bg-gray-300 rounded-xl"></div>
                <div className="h-48 bg-gray-300 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="pb-20 md:pb-0 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="p-12 text-center">
              <i className="fas fa-user-md text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Doctor not found</h3>
              <p className="text-gray-600">The doctor you're looking for doesn't exist.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const queueStatus: QueueStatus = {
    currentSerial: doctor.currentSerial,
    patientsInQueue: Math.floor(Math.random() * 10) + 5,
    estimatedWait: `${Math.floor(Math.random() * 60) + 15} minutes`,
  };

  const handleBookAppointment = () => {
    if (!selectedDate) {
      toast({
        title: "Missing Date",
        description: "Please select an appointment date",
        variant: "destructive",
      });
      return;
    }

    if (!bookingData.patientName || !bookingData.patientPhone || !bookingData.patientAge || !bookingData.patientGender) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields (name, age, gender, phone)",
        variant: "destructive",
      });
      return;
    }

    bookAppointmentMutation.mutate({
      date: selectedDate,
      booking: bookingData,
    });
  };

  return (
    <div className="pb-20 md:pb-0 bg-medical-gray">
      {/* Breadcrumb Navigation */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center">
            <Link href={`/hospitals/${doctor.hospitalId}/departments/${doctor.departmentId}`}>
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-blue-600">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="ml-4 flex items-center text-sm text-gray-500">
              <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/hospitals" className="hover:text-blue-600 transition-colors">Hospitals</Link>
              <span className="mx-2">/</span>
              <Link href={`/hospitals/${doctor.hospitalId}`} className="hover:text-blue-600 transition-colors">
                {hospital?.name || 'Hospital'}
              </Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900 font-medium">{doctor.name}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Doctor Profile Header - Enhanced */}
      <section className="gradient-blue py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Doctor Image with Border */}
            <div className="relative">
              <img 
                src={doctor.imageUrl || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop"}
                alt={doctor.name}
                className="w-40 h-40 rounded-full object-cover border-4 border-white shadow-2xl"
              />
              <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-4 border-white rounded-full"></div>
            </div>
            
            {/* Doctor Info */}
            <div className="text-center md:text-left flex-1 text-white">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-3">
                <h1 className="text-4xl font-bold">{doctor.name}</h1>
                <Badge className="bg-green-500 hover:bg-green-600 text-white border-0 px-3 py-1">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              </div>
              <p className="text-xl text-white/90 mb-2 font-medium">{doctor.designation}</p>
              <p className="text-white/80 mb-6">{doctor.qualifications}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-white/90">
                <span className="flex items-center">
                  <HospitalIcon className="h-4 w-4 mr-2" />
                  {hospital?.name}
                </span>
                <span className="flex items-center">
                  <GraduationCap className="h-4 w-4 mr-2" />
                  {doctor.experience}
                </span>
                <span className="flex items-center">
                  <Award className="h-4 w-4 mr-2" />
                  {department?.name}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Quick Info Bar */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {/* Consultation Fees - Compact */}
            <Card className="border-2 border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-blue-700 font-semibold mb-1">First Visit</p>
                    <p className="text-2xl font-bold text-blue-600">৳{doctor.consultationFee || 800}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                    <i className="fas fa-money-bill-wave text-white"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-green-700 font-semibold mb-1">Follow-up</p>
                    <p className="text-2xl font-bold text-green-600">৳{doctor.followUpFee || 500}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                    <i className="fas fa-redo text-white"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Serial - Compact */}
            <Card className="border-2 border-purple-200 bg-purple-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-purple-700 font-semibold mb-1 real-time-indicator">Current Serial</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {queueStatus.currentSerial > 0 ? queueStatus.currentSerial : 'Not Active'}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                    <i className="fas fa-users text-white"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Left Column - Doctor Info (60% width) */}
            <div className="lg:col-span-3 space-y-6">
              {/* About Section - Simplified */}
              <Card className="hover:shadow-lg transition-all border border-gray-200">
                <CardHeader className="bg-gray-50 border-b">
                  <CardTitle className="text-gray-900">About Dr. {doctor.name.split(' ')[doctor.name.split(' ').length - 1]}</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Dr. {doctor.name} is a highly experienced medical professional with extensive expertise in {department?.name || 'specialized care'}. 
                    With {doctor.experience} of dedicated practice, they have established a strong reputation for providing exceptional patient care and implementing innovative treatment approaches.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    Committed to excellence, Dr. {doctor.name} stays current with the latest medical advances and regularly participates in continuing education 
                    to ensure the highest quality care for every patient.
                  </p>
                </CardContent>
              </Card>

              {/* Specializations - Simplified */}
              <Card className="hover:shadow-lg transition-all border border-gray-200">
                <CardHeader className="bg-gray-50 border-b">
                  <CardTitle className="text-gray-900 flex items-center">
                    <i className="fas fa-stethoscope text-teal-600 mr-2"></i>
                    Areas of Expertise
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    {doctor.specializations?.map((specialization) => (
                      <div key={specialization} className="flex items-center p-4 bg-teal-50 rounded-lg border border-teal-200 hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center mr-3">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-gray-900 font-medium">{specialization}</span>
                      </div>
                    )) || [
                      <div key="1" className="flex items-center p-4 bg-teal-50 rounded-lg border border-teal-200">
                        <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center mr-3">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-gray-900 font-medium">General Consultation</span>
                      </div>,
                      <div key="2" className="flex items-center p-4 bg-teal-50 rounded-lg border border-teal-200">
                        <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center mr-3">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-gray-900 font-medium">Diagnostic Services</span>
                      </div>
                    ]}
                  </div>
                </CardContent>
              </Card>

              {/* Education & Experience - Simplified */}
              <Card className="hover:shadow-lg transition-all border border-gray-200">
                <CardHeader className="bg-gray-50 border-b">
                  <CardTitle className="text-gray-900 flex items-center">
                    <GraduationCap className="h-5 w-5 text-amber-600 mr-2" />
                    Education & Experience
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div className="relative pl-6 border-l-4 border-amber-500">
                      <div className="absolute -left-3 top-0 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                        <i className="fas fa-user-md text-white text-xs"></i>
                      </div>
                      <h4 className="font-semibold text-gray-900 text-lg mb-1">Current Position</h4>
                      <p className="text-amber-600 font-medium mb-1">{doctor.designation}</p>
                      <p className="text-sm text-gray-600">{hospital?.name}</p>
                    </div>
                    <div className="relative pl-6 border-l-4 border-amber-500">
                      <div className="absolute -left-3 top-0 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                        <i className="fas fa-graduation-cap text-white text-xs"></i>
                      </div>
                      <h4 className="font-semibold text-gray-900 text-lg mb-1">Medical Education</h4>
                      <p className="text-amber-600 font-medium mb-1">{doctor.qualifications}</p>
                      <p className="text-sm text-gray-600">Specialized Medical Training & Certification</p>
                    </div>
                    <div className="relative pl-6 border-l-4 border-amber-500">
                      <div className="absolute -left-3 top-0 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                        <i className="fas fa-award text-white text-xs"></i>
                      </div>
                      <h4 className="font-semibold text-gray-900 text-lg mb-1">Clinical Experience</h4>
                      <p className="text-amber-600 font-medium mb-1">{doctor.experience}</p>
                      <p className="text-sm text-gray-600">Active Medical Practice</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Appointment Booking (40% width) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Today's Schedule - Simplified */}
              <Card className="hover:shadow-lg transition-all border border-gray-200">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
                  <CardTitle className="flex items-center text-gray-800">
                    <i className="fas fa-clock text-purple-600 mr-2"></i>
                    Today's Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  {(() => {
                    const today = new Date();
                    const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
                    const todaySchedules = schedules.filter(s => s.dayOfWeek === dayName);
                    
                    if (todaySchedules.length === 0) {
                      return (
                        <div className="text-center py-6 text-gray-500">
                          <p>No sessions scheduled for today</p>
                        </div>
                      );
                    }
                    
                    return (
                      <div className="space-y-3">
                        {todaySchedules.map((schedule, index) => {
                          const now = new Date();
                          const [startHour, startMin] = schedule.startTime.split(':').map(Number);
                          const [endHour, endMin] = schedule.endTime.split(':').map(Number);
                          const startTime = new Date(now.setHours(startHour, startMin, 0));
                          const endTime = new Date(now.setHours(endHour, endMin, 0));
                          const currentTime = new Date();
                          const isActive = currentTime >= startTime && currentTime <= endTime;
                          
                          return (
                            <div 
                              key={schedule.id}
                              className={`flex items-center justify-between p-3 rounded-lg border ${
                                isActive 
                                  ? 'bg-green-50 border-green-200' 
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <div>
                                <div className="font-medium text-gray-900">{schedule.session} Session</div>
                                <div className="text-sm text-gray-600">
                                  {schedule.startTime} - {schedule.endTime}
                                </div>
                              </div>
                              <Badge 
                                variant={isActive ? 'default' : 'secondary'}
                                className={isActive ? 'bg-green-600' : ''}
                              >
                                {isActive ? 'Active' : schedule.session === 'Morning' ? 'Later' : 'Evening'}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>

              {/* Appointment Booking - Streamlined */}
              <Card className="hover:shadow-lg transition-all border border-gray-200">
                <CardHeader className="bg-blue-50 border-b py-4">
                  <CardTitle className="flex items-center text-gray-900 text-lg">
                    <i className="fas fa-calendar-check text-blue-600 mr-2"></i>
                    Book Appointment
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="appointmentDate">Appointment Date *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            disabled={(date) => {
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              const threeDaysLater = new Date(today);
                              threeDaysLater.setDate(today.getDate() + 3);
                              
                              // Check date range
                              if (date < today || date > threeDaysLater) return true;
                              
                              // Check if date is in holidays list
                              const dateStr = date.toDateString();
                              const isHoliday = holidays.some(h => {
                                const holidayDate = new Date(h.date);
                                return holidayDate.toDateString() === dateStr;
                              });
                              
                              return isHoliday;
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label htmlFor="session">Session *</Label>
                      {(() => {
                        if (!selectedDate) {
                          return (
                            <div className="w-full p-3 border border-gray-300 rounded-md bg-gray-50 text-gray-500 text-sm">
                              Please select a date first
                            </div>
                          );
                        }

                        // Get day name for selected date
                        const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
                        
                        // Filter schedules for this day
                        const daySchedules = schedules.filter(s => s.dayOfWeek === dayName);
                        
                        // Check current time if selected date is today
                        const isToday = selectedDate.toDateString() === new Date().toDateString();
                        const now = new Date();
                        const currentTime = now.getHours() * 60 + now.getMinutes(); // minutes since midnight
                        
                        const availableSchedules = daySchedules.filter(schedule => {
                          if (!isToday) return true; // All sessions available for future dates
                          
                          // Parse schedule end time
                          const [endHour, endMin] = schedule.endTime.split(':').map(Number);
                          const scheduleEndTime = endHour * 60 + endMin;
                          
                          // Only show if session hasn't ended yet
                          return currentTime < scheduleEndTime;
                        });
                        
                        if (availableSchedules.length === 0) {
                          return (
                            <div className="w-full p-3 border border-gray-300 rounded-md bg-gray-50 text-gray-500 text-sm">
                              {daySchedules.length > 0 ? 'No sessions available (time passed)' : 'No sessions scheduled for this day'}
                            </div>
                          );
                        }

                        return (
                          <Select 
                            value={bookingData.session} 
                            onValueChange={(value) => setBookingData(prev => ({ ...prev, session: value as 'Morning' | 'Evening' }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a session" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableSchedules.map(schedule => (
                                <SelectItem key={schedule.id} value={schedule.session}>
                                  {schedule.session} ({schedule.startTime} - {schedule.endTime})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        );
                      })()}
                    </div>
                    <div>
                      <Label htmlFor="patientName">Patient Name *</Label>
                      <Input
                        id="patientName"
                        type="text"
                        placeholder="Enter patient name"
                        value={bookingData.patientName}
                        onChange={(e) => setBookingData(prev => ({ ...prev, patientName: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="patientAge">Age *</Label>
                        <Input
                          id="patientAge"
                          type="number"
                          min="1"
                          max="120"
                          placeholder="Age"
                          value={bookingData.patientAge || ''}
                          onChange={(e) => setBookingData(prev => ({ ...prev, patientAge: parseInt(e.target.value) || 0 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="patientGender">Gender *</Label>
                        <Select 
                          value={bookingData.patientGender} 
                          onValueChange={(value) => setBookingData(prev => ({ ...prev, patientGender: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="patientPhone">Phone Number *</Label>
                      <Input
                        id="patientPhone"
                        type="tel"
                        placeholder="Enter phone number"
                        value={bookingData.patientPhone}
                        onChange={(e) => setBookingData(prev => ({ ...prev, patientPhone: e.target.value }))}
                      />
                    </div>
                    <Button 
                      onClick={handleBookAppointment} 
                      disabled={bookAppointmentMutation.isPending}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      <i className="fas fa-calendar-check mr-2"></i>
                      {bookAppointmentMutation.isPending ? 'Booking...' : 'Book Appointment'}
                    </Button>
                  </div>
                  
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-start">
                      <i className="fas fa-info-circle text-blue-600 mt-0.5 mr-2 text-sm"></i>
                      <div className="text-xs text-gray-700">
                        <p className="font-medium mb-0.5">No Login Required</p>
                        <p>You'll receive a serial number immediately. Arrive 15 minutes early.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Contact Information - Full Width Below */}
          <Card className="hover:shadow-lg transition-all border-2 border-green-200">
            <CardHeader className="bg-green-50 border-b py-4">
              <CardTitle className="text-gray-900 flex items-center text-lg">
                <Phone className="h-5 w-5 text-green-600 mr-2" />
                Doctor's Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Chamber Info */}
                {(doctor as any).chamberAddress && (
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <p className="text-xs text-purple-700 font-semibold uppercase mb-2">Private Chamber</p>
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                        <MapPin className="h-5 w-5 text-white" />
                      </div>
                      <p className="font-medium text-gray-900 pt-2">{(doctor as any).chamberAddress}</p>
                    </div>
                  </div>
                )}

                {/* Direct Contact */}
                {(doctor as any).contactNumber && (
                  <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
                    <p className="text-xs text-teal-700 font-semibold uppercase mb-2">Direct Contact</p>
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center mr-3">
                        <Phone className="h-5 w-5 text-white" />
                      </div>
                      <a href={`tel:${(doctor as any).contactNumber}`} className="font-semibold text-teal-600 hover:text-teal-700 text-lg">
                        {(doctor as any).contactNumber}
                      </a>
                    </div>
                  </div>
                )}

                {/* Visiting Hours */}
                {(doctor as any).visitingHours && (
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                        <i className="fas fa-clock text-white"></i>
                      </div>
                      <div>
                        <p className="text-xs text-amber-700 font-semibold uppercase mb-1">Visiting Hours</p>
                        <p className="font-semibold text-gray-900 text-lg">{(doctor as any).visitingHours}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Appointment Confirmation Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        appointment={newAppointment}
        doctorName={doctor.name}
        hospitalName={hospital?.name}
      />
    </div>
  );
}

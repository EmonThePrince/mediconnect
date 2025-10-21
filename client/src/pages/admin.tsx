import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertHospitalSchema, insertDepartmentSchema, insertDoctorSchema } from "@shared/schema";
import type { Hospital, Department, Doctor, Appointment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Building2, Users, Stethoscope, Calendar } from "lucide-react";
import { z } from "zod";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("hospitals");
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);

  // Queries
  const { data: hospitals = [], isLoading: hospitalsLoading } = useQuery<Hospital[]>({
    queryKey: ['/api/hospitals'],
  });

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery<Appointment[]>({
    queryKey: ['/api/admin/appointments'],
  });

  // Hospital form
  const hospitalForm = useForm({
    resolver: zodResolver(insertHospitalSchema),
    defaultValues: {
      name: "",
      location: "",
      address: "",
      phone: "",
      email: "",
      totalIcuBeds: 0,
      availableIcuBeds: 0,
      totalDepartments: 0,
      isEmergency24x7: true,
      imageUrl: "",
    },
  });

  // Department form
  const departmentForm = useForm({
    resolver: zodResolver(insertDepartmentSchema),
    defaultValues: {
      hospitalId: "",
      name: "",
      description: "",
      icon: "",
      color: "",
      totalDoctors: 0,
      services: [],
      equipment: [],
      operatingHours: "",
    },
  });

  // Doctor form
  const doctorForm = useForm({
    resolver: zodResolver(insertDoctorSchema),
    defaultValues: {
      hospitalId: "",
      departmentId: "",
      name: "",
      designation: "",
      qualifications: "",
      specializations: [],
      experience: "",
      imageUrl: "",
      availability: "",
      currentSerial: 1,
      totalPatients: 0,
      isAvailableToday: true,
    },
  });

  // Mutations
  const createHospitalMutation = useMutation({
    mutationFn: (data: z.infer<typeof insertHospitalSchema>) =>
      apiRequest('/api/admin/hospitals', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hospitals'] });
      toast({ title: "Hospital created successfully" });
      setShowDialog(false);
      hospitalForm.reset();
    },
    onError: () => {
      toast({ title: "Failed to create hospital", variant: "destructive" });
    },
  });

  const updateHospitalMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<z.infer<typeof insertHospitalSchema>> }) =>
      apiRequest(`/api/admin/hospitals/${id}`, 'PUT', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hospitals'] });
      toast({ title: "Hospital updated successfully" });
      setShowDialog(false);
      setEditingItem(null);
      hospitalForm.reset();
    },
    onError: () => {
      toast({ title: "Failed to update hospital", variant: "destructive" });
    },
  });

  const deleteHospitalMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/admin/hospitals/${id}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hospitals'] });
      toast({ title: "Hospital deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete hospital", variant: "destructive" });
    },
  });

  const updateIcuBedsMutation = useMutation({
    mutationFn: ({ id, available }: { id: string; available: number }) =>
      apiRequest(`/api/hospitals/${id}/icu-beds`, 'PATCH', { available }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hospitals'] });
      toast({ title: "ICU beds updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update ICU beds", variant: "destructive" });
    },
  });

  const handleEditHospital = (hospital: Hospital) => {
    setEditingItem(hospital);
    hospitalForm.reset({
      name: hospital.name,
      location: hospital.location,
      address: hospital.address,
      phone: hospital.phone,
      email: hospital.email || "",
      totalIcuBeds: hospital.totalIcuBeds,
      availableIcuBeds: hospital.availableIcuBeds,
      totalDepartments: hospital.totalDepartments,
      isEmergency24x7: hospital.isEmergency24x7,
      imageUrl: hospital.imageUrl || "",
    });
    setShowDialog(true);
  };

  const handleHospitalSubmit = (data: z.infer<typeof insertHospitalSchema>) => {
    if (editingItem) {
      updateHospitalMutation.mutate({ id: editingItem.id, data });
    } else {
      createHospitalMutation.mutate(data);
    }
  };

  const handleIcuUpdate = (hospitalId: string, currentAvailable: number) => {
    const newAvailable = prompt(`Update ICU beds (current: ${currentAvailable}):`);
    if (newAvailable && !isNaN(Number(newAvailable))) {
      updateIcuBedsMutation.mutate({ id: hospitalId, available: Number(newAvailable) });
    }
  };

  const getIcuStatus = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return { status: "Available", color: "bg-green-500" };
    if (percentage > 20) return { status: "Limited", color: "bg-yellow-500" };
    return { status: "Full", color: "bg-red-500" };
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">MediConnect+ Admin Panel</h1>
        <p className="text-gray-600 mt-2">Manage hospitals, departments, doctors, and appointments</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="hospitals" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Hospitals
          </TabsTrigger>
          <TabsTrigger value="departments" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Departments
          </TabsTrigger>
          <TabsTrigger value="doctors" className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4" />
            Doctors
          </TabsTrigger>
          <TabsTrigger value="appointments" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Appointments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hospitals" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Hospital Management</h2>
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button onClick={() => { setEditingItem(null); hospitalForm.reset(); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Hospital
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingItem ? 'Edit Hospital' : 'Add New Hospital'}</DialogTitle>
                  <DialogDescription>
                    {editingItem ? 'Update hospital information' : 'Enter hospital details to add to the system'}
                  </DialogDescription>
                </DialogHeader>
                <Form {...hospitalForm}>
                  <form onSubmit={hospitalForm.handleSubmit(handleHospitalSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={hospitalForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hospital Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Hospital name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={hospitalForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="City, Area" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={hospitalForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Address</FormLabel>
                          <FormControl>
                            <Textarea {...field} placeholder="Complete address" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={hospitalForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="+880-2-xxxxxxx" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={hospitalForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input {...field} type="email" placeholder="info@hospital.com" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={hospitalForm.control}
                        name="totalIcuBeds"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total ICU Beds</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" onChange={(e) => field.onChange(Number(e.target.value))} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={hospitalForm.control}
                        name="availableIcuBeds"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Available ICU Beds</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" onChange={(e) => field.onChange(Number(e.target.value))} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={hospitalForm.control}
                        name="totalDepartments"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Departments</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" onChange={(e) => field.onChange(Number(e.target.value))} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={hospitalForm.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Image URL</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://example.com/image.jpg" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createHospitalMutation.isPending || updateHospitalMutation.isPending}>
                        {editingItem ? 'Update' : 'Create'} Hospital
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {hospitalsLoading ? (
              <div>Loading hospitals...</div>
            ) : (
              hospitals.map((hospital) => {
                const icuStatus = getIcuStatus(hospital.availableIcuBeds, hospital.totalIcuBeds);
                return (
                  <Card key={hospital.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">{hospital.name}</CardTitle>
                          <CardDescription>{hospital.location}</CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditHospital(hospital)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => deleteHospitalMutation.mutate(hospital.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Phone</p>
                          <p className="font-medium">{hospital.phone}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Departments</p>
                          <p className="font-medium">{hospital.totalDepartments}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">ICU Beds</p>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{hospital.availableIcuBeds}/{hospital.totalIcuBeds}</span>
                            <Badge variant="secondary" className={`${icuStatus.color} text-white`}>
                              {icuStatus.status}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleIcuUpdate(hospital.id, hospital.availableIcuBeds)}
                            >
                              Update
                            </Button>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Emergency 24/7</p>
                          <Badge variant={hospital.isEmergency24x7 ? "default" : "secondary"}>
                            {hospital.isEmergency24x7 ? "Yes" : "No"}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="departments">
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold mb-2">Department Management</h3>
            <p className="text-gray-600">Department management features coming soon...</p>
          </div>
        </TabsContent>

        <TabsContent value="doctors">
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold mb-2">Doctor Management</h3>
            <p className="text-gray-600">Doctor management features coming soon...</p>
          </div>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-6">
          <h2 className="text-2xl font-semibold">Appointment Overview</h2>
          
          <div className="grid gap-4">
            {appointmentsLoading ? (
              <div>Loading appointments...</div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Appointments Yet</h3>
                <p className="text-gray-600">No appointments have been booked yet.</p>
              </div>
            ) : (
              appointments.map((appointment) => (
                <Card key={appointment.id}>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Patient</p>
                        <p className="font-medium">{appointment.patientName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">{appointment.patientPhone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Serial</p>
                        <p className="font-medium">#{appointment.serialNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Session</p>
                        <p className="font-medium">{appointment.session}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <Badge variant={appointment.status === 'pending' ? 'secondary' : 'default'}>
                          {appointment.status}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
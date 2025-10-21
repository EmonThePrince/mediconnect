import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Users, Building, Activity } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Hospital {
  id: string;
  name: string;
  totalIcuBeds: number;
  availableIcuBeds: number;
}

interface Department {
  id: string;
  hospitalId: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}

interface Doctor {
  id: string;
  userId: string;
  departmentId: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
}

export default function HospitalDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [availableBeds, setAvailableBeds] = useState(0);
  
  // Department Management State
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [deleteDepartmentId, setDeleteDepartmentId] = useState<string | null>(null);
  const [deptFormData, setDeptFormData] = useState({
    name: "",
    description: "",
    icon: "Activity",
    color: "#3b82f6"
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setLocation("/login");
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== "hospital") {
      setLocation("/");
      return;
    }
  }, [setLocation]);

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["hospital-dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/hospital/dashboard", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch dashboard");
      return response.json();
    },
    refetchInterval: 10000, // Poll every 10 seconds
  });

  const updateIcuMutation = useMutation({
    mutationFn: async (available: number) => {
      const response = await fetch("/api/hospital/icu-beds", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available }),
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update ICU beds");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hospital-dashboard"] });
      toast({
        title: "ICU Beds Updated",
        description: "The ICU bed availability has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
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

  // Department Queries
  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["hospital-departments"],
    queryFn: async () => {
      const response = await fetch("/api/hospital/departments", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch departments");
      return response.json();
    },
  });

  const { data: doctors = [] } = useQuery<Doctor[]>({
    queryKey: ["hospital-doctors"],
    queryFn: async () => {
      const response = await fetch("/api/hospital/doctors", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch doctors");
      return response.json();
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["hospital-stats"],
    queryFn: async () => {
      const response = await fetch("/api/hospital/stats", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  // Department Mutations
  const createDepartmentMutation = useMutation({
    mutationFn: async (data: typeof deptFormData) => {
      const response = await fetch("/api/hospital/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to create department");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hospital-departments"] });
      queryClient.invalidateQueries({ queryKey: ["hospital-stats"] });
      setDepartmentDialogOpen(false);
      setDeptFormData({ name: "", description: "", icon: "Activity", color: "#3b82f6" });
    },
  });

  const updateDepartmentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof deptFormData }) => {
      const response = await fetch(`/api/hospital/departments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to update department");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hospital-departments"] });
      setDepartmentDialogOpen(false);
      setEditingDepartment(null);
      setDeptFormData({ name: "", description: "", icon: "Activity", color: "#3b82f6" });
    },
  });

  const deleteDepartmentMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/hospital/departments/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete department");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hospital-departments"] });
      queryClient.invalidateQueries({ queryKey: ["hospital-stats"] });
      setDeleteDepartmentId(null);
    },
  });

  useEffect(() => {
    if (dashboardData?.hospital) {
      setAvailableBeds(dashboardData.hospital.availableIcuBeds);
    }
  }, [dashboardData]);

  const handleDepartmentSubmit = () => {
    if (editingDepartment) {
      updateDepartmentMutation.mutate({ id: editingDepartment.id, data: deptFormData });
    } else {
      createDepartmentMutation.mutate(deptFormData);
    }
  };

  const handleEditDepartment = (dept: Department) => {
    setEditingDepartment(dept);
    setDeptFormData({
      name: dept.name,
      description: dept.description || "",
      icon: dept.icon || "Activity",
      color: dept.color || "#3b82f6"
    });
    setDepartmentDialogOpen(true);
  };

  const handleNewDepartment = () => {
    setEditingDepartment(null);
    setDeptFormData({ name: "", description: "", icon: "Activity", color: "#3b82f6" });
    setDepartmentDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const hospital = dashboardData?.hospital as Hospital;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Hospital Dashboard</h1>
              <p className="text-sm text-gray-600">{hospital?.name}</p>
            </div>
            <Button onClick={() => logoutMutation.mutate()} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total Departments</p>
                  <p className="text-3xl font-bold text-blue-600">{stats?.totalDepartments || 0}</p>
                </div>
                <Building className="h-10 w-10 text-blue-600 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total Doctors</p>
                  <p className="text-3xl font-bold text-green-600">{stats?.totalDoctors || 0}</p>
                </div>
                <Users className="h-10 w-10 text-green-600 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Total ICU Beds</p>
                  <p className="text-3xl font-bold text-purple-600">{hospital?.totalIcuBeds}</p>
                </div>
                <Activity className="h-10 w-10 text-purple-600 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Available ICU Beds</p>
                  <p className="text-3xl font-bold text-emerald-600">{hospital?.availableIcuBeds}</p>
                </div>
                <Activity className="h-10 w-10 text-emerald-600 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabbed Interface */}
        <Tabs defaultValue="icu" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="icu">ICU Management</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="doctors">Doctors</TabsTrigger>
          </TabsList>

          {/* ICU Management Tab */}
          <TabsContent value="icu">
            <Card>
          <CardHeader>
            <CardTitle>ICU Bed Management</CardTitle>
            <CardDescription>Update real-time ICU bed availability</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Total ICU Beds</p>
                <p className="text-3xl font-bold text-blue-600">{hospital?.totalIcuBeds}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 font-medium">Available ICU Beds</p>
                <p className="text-3xl font-bold text-green-600">{hospital?.availableIcuBeds}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="available-beds">Update Available Beds</Label>
                <div className="flex gap-2">
                  <Input
                    id="available-beds"
                    type="number"
                    min="0"
                    max={hospital?.totalIcuBeds}
                    value={availableBeds}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 0;
                      // Ensure available beds don't exceed total beds
                      const validValue = Math.min(Math.max(0, value), hospital?.totalIcuBeds || 0);
                      setAvailableBeds(validValue);
                    }}
                  />
                  <Button 
                    onClick={() => {
                      // Double-check validation before updating
                      const validValue = Math.min(Math.max(0, availableBeds), hospital?.totalIcuBeds || 0);
                      updateIcuMutation.mutate(validValue);
                    }}
                    disabled={updateIcuMutation.isPending || availableBeds > (hospital?.totalIcuBeds || 0)}
                  >
                    Update
                  </Button>
                </div>
                {availableBeds > (hospital?.totalIcuBeds || 0) && (
                  <p className="text-sm text-red-600 mt-1">
                    Available beds cannot exceed total beds ({hospital?.totalIcuBeds})
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const newValue = Math.max(0, availableBeds - 1);
                    setAvailableBeds(newValue);
                    updateIcuMutation.mutate(newValue);
                  }}
                >
                  - Decrease
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const newValue = Math.min(hospital?.totalIcuBeds || 0, availableBeds + 1);
                    setAvailableBeds(newValue);
                    updateIcuMutation.mutate(newValue);
                  }}
                >
                  + Increase
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600">
                <strong>Note:</strong> Updates will be reflected in real-time across the platform.
                Patients can see the current ICU bed availability on the hospital listing page.
              </p>
            </div>
          </CardContent>
        </Card>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Department Management</CardTitle>
                    <CardDescription>Manage hospital departments</CardDescription>
                  </div>
                  <Button onClick={handleNewDepartment}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Department
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {departments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No departments yet. Click "Add Department" to create one.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {departments.map((dept) => (
                      <div
                        key={dept.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{dept.name}</h3>
                          {dept.description && (
                            <p className="text-sm text-gray-600 mt-1">{dept.description}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditDepartment(dept)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeleteDepartmentId(dept.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Doctors Tab */}
          <TabsContent value="doctors">
            <Card>
              <CardHeader>
                <CardTitle>Doctor Management</CardTitle>
                <CardDescription>View all doctors in your hospital</CardDescription>
              </CardHeader>
              <CardContent>
                {doctors.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No doctors assigned yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {doctors.map((doctor) => (
                      <div
                        key={doctor.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{doctor.name}</h3>
                          <p className="text-sm text-gray-600">{doctor.specialization}</p>
                          <div className="flex gap-3 mt-2">
                            <Badge variant="secondary">{doctor.qualification}</Badge>
                            <Badge variant="outline">{doctor.experience} years exp.</Badge>
                            <Badge variant="outline">৳{doctor.consultationFee}</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Department Dialog */}
      <Dialog open={departmentDialogOpen} onOpenChange={setDepartmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDepartment ? "Edit Department" : "Add Department"}</DialogTitle>
            <DialogDescription>
              {editingDepartment ? "Update department information" : "Create a new department for your hospital"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dept-name">Department Name</Label>
              <Input
                id="dept-name"
                value={deptFormData.name}
                onChange={(e) => setDeptFormData({ ...deptFormData, name: e.target.value })}
                placeholder="e.g., Cardiology"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-desc">Description</Label>
              <Textarea
                id="dept-desc"
                value={deptFormData.description}
                onChange={(e) => setDeptFormData({ ...deptFormData, description: e.target.value })}
                placeholder="Brief description of the department"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dept-icon">Icon</Label>
                <Input
                  id="dept-icon"
                  value={deptFormData.icon}
                  onChange={(e) => setDeptFormData({ ...deptFormData, icon: e.target.value })}
                  placeholder="Activity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dept-color">Color</Label>
                <Input
                  id="dept-color"
                  type="color"
                  value={deptFormData.color}
                  onChange={(e) => setDeptFormData({ ...deptFormData, color: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDepartmentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleDepartmentSubmit} disabled={!deptFormData.name}>
              {editingDepartment ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDepartmentId} onOpenChange={() => setDeleteDepartmentId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Department?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the department.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDepartmentId && deleteDepartmentMutation.mutate(deleteDepartmentId)}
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

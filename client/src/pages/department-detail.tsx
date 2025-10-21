import { useQuery } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DoctorCard from "@/components/doctor-card";
import { Department, Doctor, Hospital } from "@shared/schema";
import { ArrowLeft, Clock, CheckCircle } from "lucide-react";

export default function DepartmentDetail() {
  const [, params] = useRoute("/hospitals/:hospitalId/departments/:departmentId");
  const { hospitalId, departmentId } = params || {};

  const { data: hospital } = useQuery<Hospital>({
    queryKey: ['/api/hospitals', hospitalId],
    enabled: !!hospitalId,
  });

  const { data: department, isLoading: departmentLoading } = useQuery<Department>({
    queryKey: ['/api/departments', departmentId],
    enabled: !!departmentId,
  });

  const { data: doctors, isLoading: doctorsLoading } = useQuery<Doctor[]>({
    queryKey: ['/api/departments', departmentId, 'doctors'],
    enabled: !!departmentId,
  });

  if (departmentLoading) {
    return (
      <div className="pb-20 md:pb-0 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-64"></div>
            <div className="h-48 bg-gray-300 rounded-xl"></div>
            <div className="h-64 bg-gray-300 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!department) {
    return (
      <div className="pb-20 md:pb-0 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="p-12 text-center">
              <i className="fas fa-user-md text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Department not found</h3>
              <p className="text-gray-600">The department you're looking for doesn't exist.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getDepartmentColor = (name: string) => {
    const colors: Record<string, string> = {
      'Cardiology': 'from-red-500 to-red-600',
      'Neurology': 'from-purple-500 to-purple-600',
      'Orthopedics': 'from-blue-500 to-blue-600',
      'Pediatrics': 'from-yellow-500 to-yellow-600',
      'Gynecology': 'from-pink-500 to-pink-600',
      'Ophthalmology': 'from-green-500 to-green-600',
    };
    return colors[name] || 'from-gray-500 to-gray-600';
  };

  return (
    <div className="pb-20 md:pb-0">
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center mb-6">
            <Link href={`/hospitals/${hospitalId}`}>
              <Button variant="outline" className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Hospital
              </Button>
            </Link>
            <div className="w-px h-6 bg-gray-300 mr-4"></div>
            <nav className="text-sm text-gray-500">
              <Link href="/" className="hover:text-blue-600">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/hospitals" className="hover:text-blue-600">Hospitals</Link>
              <span className="mx-2">/</span>
              <Link href={`/hospitals/${hospitalId}`} className="hover:text-blue-600">
                {hospital?.name || 'Hospital'}
              </Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900">{department.name}</span>
            </nav>
          </div>

          {/* Department Header */}
          <div className={`bg-gradient-to-r ${getDepartmentColor(department.name)} text-white rounded-xl p-8 mb-8`}>
            <div className="flex items-center">
              <div className="w-16 h-16 bg-white/20 rounded-lg flex items-center justify-center mr-6 backdrop-blur">
                <i className={`${department.icon} text-3xl`}></i>
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">{department.name} Department</h1>
                <p className="text-white/90 mb-2">{hospital?.name}</p>
                <div className="flex items-center space-x-4 text-sm">
                  <span className="flex items-center">
                    <i className="fas fa-user-md mr-1"></i>
                    {department.totalDoctors} Doctors
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    24/7 Emergency Care
                  </span>
                  <span className="flex items-center">
                    <i className="fas fa-procedures mr-1"></i>
                    Advanced Care
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Department Overview */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Services Offered</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  {department.services?.map((service) => (
                    <li key={service} className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      {service}
                    </li>
                  )) || [
                    <li key="1" className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      Consultation Services
                    </li>,
                    <li key="2" className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      Diagnostic Tests
                    </li>,
                    <li key="3" className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      Treatment Plans
                    </li>
                  ]}
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Equipment & Facilities</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  {department.equipment?.map((equipment) => (
                    <li key={equipment} className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      {equipment}
                    </li>
                  )) || [
                    <li key="1" className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      Modern Equipment
                    </li>,
                    <li key="2" className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      Advanced Monitors
                    </li>,
                    <li key="3" className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      Emergency Equipment
                    </li>
                  ]}
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Operating Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Regular OPD:</span>
                    <span className="font-medium">8:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Emergency:</span>
                    <span className="font-medium text-red-600">24/7</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Surgery:</span>
                    <span className="font-medium">24/7</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Doctors List */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Available Doctors</h2>
            {doctorsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex items-center">
                        <div className="w-20 h-20 bg-gray-300 rounded-full mr-6"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-300 rounded mb-2 w-48"></div>
                          <div className="h-3 bg-gray-300 rounded mb-2 w-32"></div>
                          <div className="h-3 bg-gray-300 rounded w-64"></div>
                        </div>
                        <div className="w-24 h-10 bg-gray-300 rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : doctors && doctors.length > 0 ? (
              <div className="space-y-4">
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <i className="fas fa-user-md text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No doctors available</h3>
                  <p className="text-gray-600">Please check back later or contact the hospital directly.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

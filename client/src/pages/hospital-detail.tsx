import { useQuery } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ICUStatusComponent from "@/components/icu-status";
import { Hospital, Department } from "@shared/schema";
import { ArrowLeft, Phone, Mail, MapPin, Ambulance, Navigation } from "lucide-react";

export default function HospitalDetail() {
  const [, params] = useRoute("/hospitals/:hospitalId");
  const hospitalId = params?.hospitalId;

  const { data: hospital, isLoading: hospitalLoading } = useQuery<Hospital>({
    queryKey: ['/api/hospitals', hospitalId],
    enabled: !!hospitalId,
  });

  const { data: departments, isLoading: departmentsLoading } = useQuery<Department[]>({
    queryKey: ['/api/hospitals', hospitalId, 'departments'],
    enabled: !!hospitalId,
  });

  if (hospitalLoading) {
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

  if (!hospital) {
    return (
      <div className="pb-20 md:pb-0 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="p-12 text-center">
              <i className="fas fa-hospital text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hospital not found</h3>
              <p className="text-gray-600">The hospital you're looking for doesn't exist.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getDepartmentIcon = (name: string) => {
    const icons: Record<string, string> = {
      'Cardiology': 'fas fa-heartbeat',
      'Neurology': 'fas fa-brain',
      'Orthopedics': 'fas fa-bone',
      'Pediatrics': 'fas fa-baby',
      'Gynecology': 'fas fa-female',
      'Ophthalmology': 'fas fa-eye',
    };
    return icons[name] || 'fas fa-user-md';
  };

  const getDepartmentColor = (name: string) => {
    const colors: Record<string, string> = {
      'Cardiology': 'bg-red-100 text-red-600',
      'Neurology': 'bg-purple-100 text-purple-600',
      'Orthopedics': 'bg-blue-100 text-blue-600',
      'Pediatrics': 'bg-yellow-100 text-yellow-600',
      'Gynecology': 'bg-pink-100 text-pink-600',
      'Ophthalmology': 'bg-green-100 text-green-600',
    };
    return colors[name] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="pb-20 md:pb-0">
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center mb-6">
            <Link href="/hospitals">
              <Button variant="outline" className="mr-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Hospitals
              </Button>
            </Link>
            <div className="w-px h-6 bg-gray-300 mr-4"></div>
            <nav className="text-sm text-gray-500">
              <Link href="/" className="hover:text-blue-600">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/hospitals" className="hover:text-blue-600">Hospitals</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900">{hospital.name}</span>
            </nav>
          </div>

          {/* Hospital Info Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl p-8 mb-8">
            <div className="grid md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2">
                <h1 className="text-3xl font-bold mb-2">{hospital.name}</h1>
                <p className="text-blue-100 mb-4 flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  {hospital.address}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center">
                    <Phone className="h-4 w-4 mr-1" />
                    {hospital.phone}
                  </span>
                  {hospital.email && (
                    <span className="flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {hospital.email}
                    </span>
                  )}
                  <span className="flex items-center">
                    <i className="fas fa-clock mr-1"></i>
                    24/7 Emergency
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-white/20 rounded-lg p-4 backdrop-blur">
                  <div className="text-2xl font-bold">
                    {hospital.availableIcuBeds} <span className="text-sm font-normal">available</span>
                  </div>
                  <div className="text-blue-200">out of {hospital.totalIcuBeds} ICU beds</div>
                </div>
              </div>
            </div>
          </div>

          {/* ICU Availability Checker */}
          <div className="mb-8">
            <ICUStatusComponent hospital={hospital} />
          </div>

          {/* Departments Grid */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Medical Departments</h2>
            {departmentsLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-300 rounded-lg h-20"></div>
                  </div>
                ))}
              </div>
            ) : departments && departments.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map((department) => (
                  <Link key={department.id} href={`/hospitals/${hospitalId}/departments/${department.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-center">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center mr-4 ${getDepartmentColor(department.name)}`}>
                            <i className={getDepartmentIcon(department.name)}></i>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{department.name}</h3>
                            <p className="text-sm text-gray-600">{department.totalDoctors} doctors available</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-gray-600">No departments information available</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Button className="bg-red-600 hover:bg-red-700 p-6 h-auto flex flex-col items-center">
                  <Ambulance className="h-6 w-6 mb-2" />
                  <div className="font-semibold">Emergency</div>
                  <div className="text-sm opacity-90">24/7 Available</div>
                </Button>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 p-6 h-auto flex flex-col items-center"
                  onClick={() => window.open(`tel:${hospital.phone}`)}
                >
                  <Phone className="h-6 w-6 mb-2" />
                  <div className="font-semibold">Call Hospital</div>
                  <div className="text-sm opacity-90">{hospital.phone}</div>
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700 p-6 h-auto flex flex-col items-center"
                  onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(hospital.address)}`)}
                >
                  <Navigation className="h-6 w-6 mb-2" />
                  <div className="font-semibold">Get Directions</div>
                  <div className="text-sm opacity-90">Navigate to hospital</div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

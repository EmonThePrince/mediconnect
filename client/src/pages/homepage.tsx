import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import HospitalCard from "@/components/hospital-card";
import { Hospital } from "@shared/schema";

export default function Homepage() {
  const { data: hospitals, isLoading } = useQuery<Hospital[]>({
    queryKey: ['/api/hospitals'],
  });

  const featuredHospitals = hospitals?.slice(0, 3) || [];

  return (
    <div className="pb-20 md:pb-0">
      {/* Hero Section - Enhanced */}
      <section className="relative overflow-hidden gradient-blue">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE0YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDRjMCAyLjIxLTEuNzkgNC00IDRzLTQtMS43OS00LTR6bTggOGMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0YzAgMi4yMS0xLjc5IDQtNCA0cy00LTEuNzktNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-block mb-4 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                <span className="text-white/90 text-sm font-medium">🏥 Bangladesh's Healthcare Hub</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white leading-tight">
                Healthcare Access<br />
                <span className="text-blue-200">Made Simple</span>
              </h1>
              <p className="text-xl mb-8 text-white/90 leading-relaxed">
                Connect with hospitals across Bangladesh. Find ICU beds, book appointments, and access healthcare without barriers.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/hospitals">
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 font-semibold shadow-lg">
                    <i className="fas fa-hospital mr-2"></i>
                    Find Hospitals
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button 
                    size="lg" 
                    className="bg-blue-500 text-white hover:bg-blue-600 font-semibold border-2 border-white"
                  >
                    <i className="fas fa-phone mr-2"></i>
                    Contact Us
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden md:block animate-slide-up">
              <div className="relative">
                <div className="absolute -inset-4 bg-white/20 rounded-2xl blur-2xl"></div>
                <img 
                  src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&h=500&fit=crop" 
                  alt="Modern medical facility" 
                  className="relative rounded-2xl shadow-2xl border-4 border-white/20" 
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Section - Fixed */}
      <section className="bg-white py-16 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
                <i className="fas fa-hospital text-2xl text-blue-600"></i>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">{hospitals?.length || 0}</div>
              <div className="text-gray-600 font-medium">Connected Hospitals</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                <i className="fas fa-clock text-2xl text-green-600"></i>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">24/7</div>
              <div className="text-gray-600 font-medium">Available Service</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 mb-4">
                <i className="fas fa-heartbeat text-2xl text-orange-600"></i>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2 real-time-indicator">Live</div>
              <div className="text-gray-600 font-medium">ICU Status Updates</div>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-4">
                <i className="fas fa-calendar-check text-2xl text-purple-600"></i>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">Easy</div>
              <div className="text-gray-600 font-medium">Appointment Booking</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Hospitals Section - Enhanced */}
      <section className="py-20 bg-medical-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-100 rounded-full">
              <span className="text-blue-700 text-sm font-semibold">🏥 Top-Rated Facilities</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Hospitals</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Top-rated healthcare facilities across Bangladesh with real-time availability and instant booking.
            </p>
          </div>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse overflow-hidden">
                  <div className="h-48 bg-gray-300"></div>
                  <CardContent className="p-6">
                    <div className="h-6 bg-gray-300 rounded mb-3"></div>
                    <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                    <div className="space-y-3">
                      <div className="h-4 bg-gray-300 rounded"></div>
                      <div className="h-4 bg-gray-300 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredHospitals.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 animate-slide-up">
              {featuredHospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-hospital text-gray-400 text-4xl"></i>
              </div>
              <p className="text-gray-600 text-lg">No hospitals available at the moment.</p>
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link href="/hospitals">
              <Button size="lg" className="bg-blue-600 text-white hover:bg-blue-700 font-semibold shadow-md">
                <i className="fas fa-th-large mr-2"></i>
                View All Hospitals
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

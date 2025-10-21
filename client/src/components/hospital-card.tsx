import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Hospital } from "@shared/schema";
import { ICUStatus } from "@/lib/types";

interface HospitalCardProps {
  hospital: Hospital;
  showDetails?: boolean;
}

export default function HospitalCard({ hospital, showDetails = false }: HospitalCardProps) {
  const getICUStatus = (available: number, total: number): ICUStatus => {
    const percentage = (available / total) * 100;
    if (percentage === 0) return { available, occupied: total - available, total, status: 'full' };
    if (percentage < 20) return { available, occupied: total - available, total, status: 'limited' };
    return { available, occupied: total - available, total, status: 'available' };
  };

  const icuStatus = getICUStatus(hospital.availableIcuBeds, hospital.totalIcuBeds);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'limited': return 'bg-orange-500';
      case 'full': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'ICU Available';
      case 'limited': return 'ICU Limited';
      case 'full': return 'ICU Full';
      default: return 'Unknown';
    }
  };

  return (
    <Card className="card-smooth hover:shadow-card-hover overflow-hidden">
      <div className="relative">
        <img 
          src={hospital.imageUrl || `https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&h=400&fit=crop`} 
          alt={hospital.name}
          className={`w-full object-cover ${showDetails ? 'h-40' : 'h-48'}`}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
        <div className="absolute top-4 right-4">
          <Badge className={`${getStatusColor(icuStatus.status)} text-white border-0 shadow-lg backdrop-blur-sm`}>
            <i className="fas fa-circle text-xs mr-1 animate-pulse"></i>
            {getStatusText(icuStatus.status)}
          </Badge>
        </div>
      </div>
      
      <CardContent className={showDetails ? "p-5" : "p-6"}>
        <h3 className={`font-bold text-gray-900 mb-3 ${showDetails ? 'text-lg' : 'text-xl'}`}>
          {hospital.name}
        </h3>
        <p className="text-gray-600 mb-5 flex items-center">
          <i className="fas fa-map-marker-alt text-blue-600 mr-2"></i>
          {hospital.location}
        </p>
        
        <div className="space-y-3 mb-5">
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
            <span className="text-sm text-gray-700 font-medium">ICU Beds</span>
            <span className="font-bold text-blue-600">
              {hospital.availableIcuBeds}/{hospital.totalIcuBeds} Available
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-100">
            <span className="text-sm text-gray-700 font-medium">Departments</span>
            <span className="font-bold text-purple-600">{hospital.totalDepartments}</span>
          </div>
          {showDetails && (
            <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
              <span className="text-sm text-gray-700 font-medium">Contact</span>
              <span className="font-medium text-green-600">{hospital.phone}</span>
            </div>
          )}
        </div>
        
        <Link href={`/hospitals/${hospital.id}`}>
          <Button className="w-full bg-blue-600 text-white hover:bg-blue-700 font-semibold shadow-sm">
            <i className="fas fa-arrow-right mr-2"></i>
            View Hospital Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

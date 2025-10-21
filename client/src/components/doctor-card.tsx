import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Doctor } from "@shared/schema";

interface DoctorCardProps {
  doctor: Doctor;
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
  const availability = doctor.availability ? JSON.parse(doctor.availability) : {};
  
  // Use professional medical stock images
  const doctorImages = [
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop", // Doctor with stethoscope
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop", // Male doctor
    "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&h=200&fit=crop", // Female doctor
    "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&h=200&fit=crop", // Doctor smiling
    "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=200&h=200&fit=crop", // Professional doctor
    "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&h=200&fit=crop", // Doctor portrait
  ];
  
  const imageIndex = parseInt(doctor.id) % doctorImages.length;
  const doctorImage = doctorImages[imageIndex];

  return (
    <Card className="hover:shadow-lg transition-all border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center gap-6">
          {/* Doctor Image - Fixed */}
          <div className="relative flex-shrink-0">
            <img 
              src={doctor.imageUrl || doctorImage}
              alt={doctor.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-blue-100 shadow-md"
            />
            {doctor.isAvailableToday && (
              <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-4 border-white rounded-full"></div>
            )}
          </div>
          
          {/* Doctor Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">{doctor.name}</h3>
            <p className="text-blue-600 font-semibold mb-2">{doctor.designation}</p>
            <p className="text-gray-600 text-sm mb-3 line-clamp-1">{doctor.qualifications}</p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {availability.morning && (
                <span className="flex items-center bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                  <i className="fas fa-clock text-amber-600 mr-2"></i>
                  <span className="font-medium text-amber-800">Today: {availability.morning}</span>
                </span>
              )}
              <span className="flex items-center bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 real-time-indicator">
                <i className="fas fa-users text-blue-600 mr-2"></i>
                <span className="font-medium text-blue-800">Serial: {doctor.currentSerial}</span>
              </span>
            </div>
          </div>
          
          {/* Action Column */}
          <div className="flex flex-col items-end gap-3 flex-shrink-0">
            <Badge className={`px-3 py-1 font-medium ${doctor.isAvailableToday ? 'bg-green-500 hover:bg-green-600' : 'bg-orange-500 hover:bg-orange-600'} text-white`}>
              {doctor.isAvailableToday ? (
                <><i className="fas fa-check-circle mr-1"></i>Available Today</>
              ) : (
                <><i className="fas fa-calendar mr-1"></i>Tomorrow</>
              )}
            </Badge>
            <Link href={`/doctors/${doctor.id}`}>
              <Button className="bg-blue-600 text-white hover:bg-blue-700 font-semibold">
                <i className="fas fa-user-md mr-2"></i>
                View Profile
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

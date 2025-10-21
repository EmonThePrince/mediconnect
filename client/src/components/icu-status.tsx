import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Hospital } from "@shared/schema";
import { ICUStatus } from "@/lib/types";

interface ICUStatusProps {
  hospital: Hospital;
  lastUpdated?: string;
}

export default function ICUStatusComponent({ hospital, lastUpdated = "2 minutes ago" }: ICUStatusProps) {
  const getICUStatus = (available: number, total: number): ICUStatus => {
    const percentage = (available / total) * 100;
    if (percentage === 0) return { available, occupied: total - available, total, status: 'full' };
    if (percentage < 20) return { available, occupied: total - available, total, status: 'limited' };
    return { available, occupied: total - available, total, status: 'available' };
  };

  const icuStatus = getICUStatus(hospital.availableIcuBeds, hospital.totalIcuBeds);

  return (
    <Card className="border border-gray-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <i className="fas fa-heartbeat text-red-500 mr-2"></i>
            Live ICU Status
          </span>
          <span className="text-sm text-gray-500 real-time-indicator font-normal">
            Updated {lastUpdated}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-600 font-semibold">Available</span>
              <i className="fas fa-check-circle text-green-600"></i>
            </div>
            <div className="text-2xl font-bold text-green-600">{icuStatus.available} beds</div>
            <div className="text-sm text-gray-600">Ready for patients</div>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-orange-600 font-semibold">Occupied</span>
              <i className="fas fa-user-injured text-orange-600"></i>
            </div>
            <div className="text-2xl font-bold text-orange-600">{icuStatus.occupied} beds</div>
            <div className="text-sm text-gray-600">Currently in use</div>
          </div>
          
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 font-semibold">Total Capacity</span>
              <i className="fas fa-bed text-gray-600"></i>
            </div>
            <div className="text-2xl font-bold text-gray-600">{icuStatus.total} beds</div>
            <div className="text-sm text-gray-600">Maximum capacity</div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start">
            <i className="fas fa-info-circle text-blue-600 mt-1 mr-3"></i>
            <div>
              <p className="text-gray-700 text-sm">
                <strong>Emergency Admission:</strong> Call {hospital.phone} for immediate ICU admission. Priority given to critical cases.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

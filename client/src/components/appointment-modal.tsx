import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Appointment } from "@shared/schema";

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  doctorName?: string;
  hospitalName?: string;
}

export default function AppointmentModal({ 
  isOpen, 
  onClose, 
  appointment, 
  doctorName = "Dr. Mohammad Rahman",
  hospitalName = "Square Hospital"
}: AppointmentModalProps) {
  if (!appointment) return null;

  const handleShare = () => {
    const text = `Appointment Confirmed!\nSerial: ${appointment.serialNumber}\nDoctor: ${doctorName}\nHospital: ${hospitalName}\nSession: ${appointment.session}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Medical Appointment',
        text: text,
      });
    } else {
      navigator.clipboard.writeText(text);
      // You could add a toast notification here
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-4 animate-fade-in">
        <DialogHeader>
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-check-circle text-3xl text-green-600"></i>
            </div>
            <DialogTitle className="text-xl font-semibold text-gray-900 mb-2">
              Appointment Confirmed!
            </DialogTitle>
            <p className="text-gray-600 mb-4">Your appointment has been successfully booked.</p>
          </div>
        </DialogHeader>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Serial Number:</span>
              <Badge variant="outline" className="font-bold text-blue-600 text-lg">
                {appointment.serialNumber}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Doctor:</span>
              <span className="font-medium">{doctorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Session:</span>
              <span className="font-medium">{appointment.session}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Hospital:</span>
              <span className="font-medium">{hospitalName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Patient:</span>
              <span className="font-medium">{appointment.patientName}</span>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <Button 
            onClick={onClose} 
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Got It
          </Button>
          <Button 
            variant="outline"
            onClick={handleShare}
            className="w-full"
          >
            <i className="fas fa-share mr-2"></i>
            Share Appointment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

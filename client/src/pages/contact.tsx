import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Clock, MessageCircle, AlertCircle } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="pb-20 md:pb-0">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Need help? We're here for you 24/7. Reach out to us through any of the channels below.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {/* Emergency Hotline */}
            <Card className="border-2 border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  Emergency Hotline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-red-600 mr-3" />
                    <div>
                      <p className="font-bold text-2xl text-red-700">999</p>
                      <p className="text-sm text-gray-600">National Emergency</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-red-600 mr-3" />
                    <div>
                      <p className="font-bold text-lg text-red-700">+880-1XXX-XXXXXX</p>
                      <p className="text-sm text-gray-600">MediConnect Helpline</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    * For life-threatening emergencies, call 999 immediately
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* General Support */}
            <Card className="border-2 border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center text-blue-700">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  General Support
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-semibold text-blue-900">+880-2-XXXXXXX</p>
                      <p className="text-sm text-gray-600">Main Office</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 text-blue-600 mr-3" />
                    <div>
                      <p className="font-semibold text-blue-900">support@mediconnect.bd</p>
                      <p className="text-sm text-gray-600">Email Us</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Clock className="h-5 w-5 text-blue-600 mr-3 mt-1" />
                    <div>
                      <p className="font-semibold text-blue-900">24/7 Available</p>
                      <p className="text-sm text-gray-600">Round-the-clock support</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Office Location */}
            <Card className="border-2 border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center text-green-700">
                  <MapPin className="h-5 w-5 mr-2" />
                  Office Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 text-green-600 mr-3 mt-1" />
                    <div>
                      <p className="font-semibold text-green-900">MediConnect Bangladesh</p>
                      <p className="text-sm text-gray-600">
                        House #123, Road #45<br />
                        Dhanmondi, Dhaka - 1205<br />
                        Bangladesh
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Clock className="h-5 w-5 text-green-600 mr-3 mt-1" />
                    <div>
                      <p className="font-semibold text-green-900">Office Hours</p>
                      <p className="text-sm text-gray-600">
                        Saturday - Thursday: 9 AM - 6 PM<br />
                        Friday: Closed
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Support Categories */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How Can We Help?</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4 border rounded-lg hover:border-blue-500 transition-colors">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-user-md text-blue-600 text-xl"></i>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Doctor Queries</h3>
                <p className="text-sm text-gray-600">
                  Information about doctors, specializations, and availability
                </p>
              </div>

              <div className="text-center p-4 border rounded-lg hover:border-blue-500 transition-colors">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-calendar-alt text-green-600 text-xl"></i>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Appointments</h3>
                <p className="text-sm text-gray-600">
                  Help with booking, canceling, or rescheduling appointments
                </p>
              </div>

              <div className="text-center p-4 border rounded-lg hover:border-blue-500 transition-colors">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-bed text-orange-600 text-xl"></i>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">ICU Information</h3>
                <p className="text-sm text-gray-600">
                  Real-time ICU bed availability and admission queries
                </p>
              </div>

              <div className="text-center p-4 border rounded-lg hover:border-blue-500 transition-colors">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-question-circle text-purple-600 text-xl"></i>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Technical Support</h3>
                <p className="text-sm text-gray-600">
                  Website issues, login problems, or technical assistance
                </p>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-12 bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-900 mb-2">How do I book an appointment?</h3>
                <p className="text-gray-600">
                  Visit the Hospitals page, select a hospital and department, choose a doctor, 
                  and fill out the appointment booking form. You'll receive a serial number immediately.
                </p>
              </div>
              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-900 mb-2">Do I need to register to book an appointment?</h3>
                <p className="text-gray-600">
                  No registration required! Simply provide your basic information (name, age, phone) 
                  when booking an appointment.
                </p>
              </div>
              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-900 mb-2">How can I check ICU bed availability?</h3>
                <p className="text-gray-600">
                  ICU bed availability is displayed on each hospital's page in real-time. 
                  The information is updated continuously by hospital staff.
                </p>
              </div>
              <div className="border-b pb-4">
                <h3 className="font-semibold text-gray-900 mb-2">What if I need to cancel my appointment?</h3>
                <p className="text-gray-600">
                  Please contact the hospital directly using the phone number provided on their page. 
                  Early cancellation helps other patients get timely care.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Is this service free?</h3>
                <p className="text-gray-600">
                  Yes! MediConnect is a free platform connecting patients with healthcare facilities. 
                  You only pay the regular consultation fees directly to the hospital or doctor.
                </p>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="mt-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white text-center">
            <h2 className="text-2xl font-bold mb-4">Still Have Questions?</h2>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              Our support team is always ready to assist you. Don't hesitate to reach out.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                <Phone className="h-4 w-4 mr-2" />
                Call Support
              </Button>
              <Button size="lg" className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600">
                <Mail className="h-4 w-4 mr-2" />
                Email Us
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

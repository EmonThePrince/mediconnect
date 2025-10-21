import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/navigation";
import Homepage from "@/pages/homepage";
import Hospitals from "@/pages/hospitals";
import HospitalDetail from "@/pages/hospital-detail";
import DepartmentDetail from "@/pages/department-detail";
import DoctorProfile from "@/pages/doctor-profile";
import AdminPanel from "@/pages/admin";
import LoginPage from "@/pages/login";
import DoctorDashboard from "@/pages/doctor-dashboard";
import HospitalDashboard from "@/pages/hospital-dashboard";
import ContactPage from "@/pages/contact";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Homepage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/hospitals" component={Hospitals} />
      <Route path="/hospitals/:hospitalId" component={HospitalDetail} />
      <Route path="/hospitals/:hospitalId/departments/:departmentId" component={DepartmentDetail} />
      <Route path="/doctors/:doctorId" component={DoctorProfile} />
      <Route path="/doctor/dashboard" component={DoctorDashboard} />
      <Route path="/hospital/dashboard" component={HospitalDashboard} />
      <Route path="/admin" component={AdminPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50">
          <Navigation />
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

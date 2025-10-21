import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Globe, User, LogOut } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navigation() {
  const [location, setLocation] = useLocation();
  const [language, setLanguage] = useState<'en' | 'bn'>('en');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, [location]);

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
      setUser(null);
      setLocation("/");
    },
  });

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'bn' : 'en');
  };

  const getPublicNavLinks = () => [
    { href: "/", label: "Home", labelBn: "হোম" },
    { href: "/hospitals", label: "Hospitals", labelBn: "হাসপাতাল" },
    { href: "/contact", label: "Contact", labelBn: "যোগাযোগ" },
  ];

  const getRoleBasedNavLinks = () => {
    if (!user) return getPublicNavLinks();
    
    const links = getPublicNavLinks();
    
    if (user.role === 'admin') {
      links.push({ href: "/admin", label: "Admin Panel", labelBn: "অ্যাডমিন" });
    } else if (user.role === 'doctor') {
      links.push({ href: "/doctor/dashboard", label: "Dashboard", labelBn: "ড্যাশবোর্ড" });
    } else if (user.role === 'hospital') {
      links.push({ href: "/hospital/dashboard", label: "Dashboard", labelBn: "ড্যাশবোর্ড" });
    }
    
    return links;
  };

  const navLinks = getRoleBasedNavLinks();

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <>
      {/* Desktop Navigation - Enhanced */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50 backdrop-blur-lg bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/">
                <div className="flex-shrink-0 cursor-pointer group flex items-center gap-3">
                  {/* Logo Icon */}
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-all">
                      <i className="fas fa-hospital-alt text-white text-lg"></i>
                    </div>
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  </div>
                  {/* Logo Text */}
                  <div className="flex flex-col">
                    <span className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      MediConnect<span className="text-blue-600">+</span>
                    </span>
                    <span className="text-xs text-gray-500 font-medium -mt-1">বাংলাদেশ Healthcare</span>
                  </div>
                </div>
              </Link>
            </div>
            
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-2">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <Button
                      variant={isActive(link.href) ? "default" : "ghost"}
                      className={`px-4 py-2 text-sm font-medium transition-all rounded-lg ${
                        isActive(link.href) 
                          ? "bg-blue-600 text-white shadow-sm hover:bg-blue-700" 
                          : "text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                      }`}
                    >
                      {language === 'en' ? link.label : link.labelBn}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleLanguage}
                className="bg-gray-50 hover:bg-gray-100 border-gray-200 transition-smooth"
              >
                <Globe className="h-4 w-4 mr-1.5 text-blue-600" />
                <span className="font-medium">{language === 'en' ? 'EN' : 'বাং'}</span>
              </Button>

              {/* User Menu or Login Button - Enhanced */}
              <div className="hidden md:block">
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="transition-smooth hover:shadow-md border-gray-200">
                        <div className="w-7 h-7 rounded-full bg-gradient-blue flex items-center justify-center mr-2">
                          <User className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-medium">{user.username}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 shadow-lg">
                      <DropdownMenuLabel>
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-semibold">{user.username}</p>
                          <p className="text-xs text-gray-500 capitalize bg-blue-50 px-2 py-1 rounded inline-block">{user.role}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {user.role === 'doctor' && (
                        <Link href="/doctor/dashboard">
                          <DropdownMenuItem className="cursor-pointer">
                            <i className="fas fa-tachometer-alt mr-2 text-blue-600"></i>
                            Dashboard
                          </DropdownMenuItem>
                        </Link>
                      )}
                      {user.role === 'hospital' && (
                        <Link href="/hospital/dashboard">
                          <DropdownMenuItem className="cursor-pointer">
                            <i className="fas fa-tachometer-alt mr-2 text-blue-600"></i>
                            Dashboard
                          </DropdownMenuItem>
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link href="/admin">
                          <DropdownMenuItem className="cursor-pointer">
                            <i className="fas fa-cog mr-2 text-blue-600"></i>
                            Admin Panel
                          </DropdownMenuItem>
                        </Link>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => logoutMutation.mutate()} className="cursor-pointer text-red-600">
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link href="/login">
                    <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700 font-semibold shadow-sm">
                      <User className="h-4 w-4 mr-2" />
                      Login
                    </Button>
                  </Link>
                )}
              </div>
              
              {/* Mobile menu button */}
              <div className="md:hidden">
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Menu className="h-5 w-5 text-gray-500" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-64">
                    {/* Mobile Menu Logo */}
                    <div className="flex items-center gap-3 pb-6 border-b mb-6">
                      <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-md">
                          <i className="fas fa-hospital-alt text-white text-lg"></i>
                        </div>
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-gray-900">
                          MediConnect<span className="text-blue-600">+</span>
                        </span>
                        <span className="text-xs text-gray-500">বাংলাদেশ Healthcare</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-4">
                      {navLinks.map((link) => (
                        <Link key={link.href} href={link.href}>
                          <Button
                            variant={isActive(link.href) ? "default" : "ghost"}
                            className="w-full justify-start"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {language === 'en' ? link.label : link.labelBn}
                          </Button>
                        </Link>
                      ))}
                      
                      <div className="pt-4 border-t">
                        {user ? (
                          <>
                            <div className="px-3 py-2 mb-2">
                              <p className="text-sm font-medium">{user.username}</p>
                              <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                            </div>
                            <Button
                              variant="outline"
                              className="w-full justify-start"
                              onClick={() => {
                                logoutMutation.mutate();
                                setIsMobileMenuOpen(false);
                              }}
                            >
                              <LogOut className="h-4 w-4 mr-2" />
                              Logout
                            </Button>
                          </>
                        ) : (
                          <Link href="/login">
                            <Button
                              className="w-full justify-start bg-blue-600 hover:bg-blue-700"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              <User className="h-4 w-4 mr-2" />
                              Login
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation - Enhanced */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-40 shadow-lg">
        <div className="grid grid-cols-4 py-2">
          <Link href="/">
            <Button 
              variant="ghost" 
              className={`flex flex-col items-center py-3 h-auto transition-smooth ${
                isActive("/") ? "text-blue-600 bg-blue-50" : "text-gray-600"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1 ${
                isActive("/") ? "bg-blue-100" : ""
              }`}>
                <i className={`fas fa-home text-lg ${isActive("/") ? "text-blue-600" : ""}`}></i>
              </div>
              <span className="text-xs font-medium">Home</span>
            </Button>
          </Link>
          <Link href="/hospitals">
            <Button 
              variant="ghost" 
              className={`flex flex-col items-center py-3 h-auto transition-smooth ${
                isActive("/hospitals") ? "text-blue-600 bg-blue-50" : "text-gray-600"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1 ${
                isActive("/hospitals") ? "bg-blue-100" : ""
              }`}>
                <i className={`fas fa-hospital text-lg ${isActive("/hospitals") ? "text-blue-600" : ""}`}></i>
              </div>
              <span className="text-xs font-medium">Hospitals</span>
            </Button>
          </Link>
          {user ? (
            <Link href={
              user.role === 'doctor' ? '/doctor/dashboard' :
              user.role === 'hospital' ? '/hospital/dashboard' :
              user.role === 'admin' ? '/admin' : '/'
            }>
              <Button 
                variant="ghost" 
                className={`flex flex-col items-center py-3 h-auto transition-smooth ${
                  isActive("/dashboard") || isActive("/admin") ? "text-blue-600 bg-blue-50" : "text-gray-600"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1 ${
                  isActive("/dashboard") || isActive("/admin") ? "bg-blue-100" : ""
                }`}>
                  <i className={`fas fa-tachometer-alt text-lg ${isActive("/dashboard") || isActive("/admin") ? "text-blue-600" : ""}`}></i>
                </div>
                <span className="text-xs font-medium">Dashboard</span>
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button 
                variant="ghost" 
                className={`flex flex-col items-center py-3 h-auto transition-smooth ${
                  isActive("/login") ? "text-blue-600 bg-blue-50" : "text-gray-600"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1 ${
                  isActive("/login") ? "bg-blue-100" : ""
                }`}>
                  <User className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium">Login</span>
              </Button>
            </Link>
          )}
          <Link href="/contact">
            <Button 
              variant="ghost" 
              className={`flex flex-col items-center py-3 h-auto transition-smooth ${
                isActive("/contact") ? "text-blue-600 bg-blue-50" : "text-gray-600"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1 ${
                isActive("/contact") ? "bg-blue-100" : ""
              }`}>
                <i className={`fas fa-phone text-lg ${isActive("/contact") ? "text-blue-600" : ""}`}></i>
              </div>
              <span className="text-xs font-medium">Contact</span>
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}

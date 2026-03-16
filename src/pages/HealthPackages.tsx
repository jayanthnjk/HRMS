import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, Search, Plus, Edit, Eye, CheckCircle2, Clock,
  Heart, Activity, Baby, Briefcase, Star,
  ShoppingCart, X, CreditCard, Smartphone, Wallet, Calendar, MapPin
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal } from '../components/ui';
import { HealthPackage, HealthPackageBooking, PaymentGateway } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';
import { paymentService } from '../services/payment';

// Mock data
const mockPackages: HealthPackage[] = [
  { id: 'hp1', name: 'Executive Health Checkup', description: 'Comprehensive health screening for executives and professionals', category: 'preventive', tests: [
    { testId: 't1', testName: 'Complete Blood Count', category: 'Hematology' },
    { testId: 't2', testName: 'Lipid Profile', category: 'Biochemistry' },
    { testId: 't3', testName: 'Liver Function Test', category: 'Biochemistry' },
    { testId: 't4', testName: 'Kidney Function Test', category: 'Biochemistry' },
    { testId: 't5', testName: 'Thyroid Profile', category: 'Endocrinology' },
    { testId: 't6', testName: 'HbA1c', category: 'Diabetes' },
    { testId: 't7', testName: 'Vitamin D', category: 'Vitamins' },
    { testId: 't8', testName: 'Vitamin B12', category: 'Vitamins' },
  ], consultations: [{ department: 'General Medicine', consultationType: 'initial' }], originalPrice: 7999, discountedPrice: 3999, validityDays: 30, isActive: true, popularityRank: 1 },
  { id: 'hp2', name: 'Cardiac Health Package', description: 'Complete heart health assessment with ECG and Echo', category: 'diagnostic', tests: [
    { testId: 't1', testName: 'Lipid Profile', category: 'Biochemistry' },
    { testId: 't2', testName: 'ECG', category: 'Cardiology' },
    { testId: 't3', testName: '2D Echo', category: 'Cardiology' },
    { testId: 't4', testName: 'Treadmill Test', category: 'Cardiology' },
    { testId: 't5', testName: 'hs-CRP', category: 'Cardiac Markers' },
  ], consultations: [{ department: 'Cardiology', consultationType: 'initial' }], originalPrice: 8999, discountedPrice: 4999, validityDays: 30, isActive: true, popularityRank: 2 },
  { id: 'hp3', name: 'Women Wellness Package', description: 'Comprehensive health checkup designed for women', category: 'wellness', tests: [
    { testId: 't1', testName: 'Complete Blood Count', category: 'Hematology' },
    { testId: 't2', testName: 'Thyroid Profile', category: 'Endocrinology' },
    { testId: 't3', testName: 'Pap Smear', category: 'Gynecology' },
    { testId: 't4', testName: 'Mammography', category: 'Radiology' },
    { testId: 't5', testName: 'Bone Density', category: 'Radiology' },
    { testId: 't6', testName: 'Vitamin D', category: 'Vitamins' },
    { testId: 't7', testName: 'Iron Studies', category: 'Hematology' },
  ], consultations: [{ department: 'Gynecology', consultationType: 'initial' }], originalPrice: 9999, discountedPrice: 5499, validityDays: 30, isActive: true, popularityRank: 3 },
  { id: 'hp4', name: 'Diabetes Care Package', description: 'Complete diabetes screening and management', category: 'diagnostic', tests: [
    { testId: 't1', testName: 'Fasting Blood Sugar', category: 'Diabetes' },
    { testId: 't2', testName: 'Post Prandial Sugar', category: 'Diabetes' },
    { testId: 't3', testName: 'HbA1c', category: 'Diabetes' },
    { testId: 't4', testName: 'Kidney Function Test', category: 'Biochemistry' },
    { testId: 't5', testName: 'Lipid Profile', category: 'Biochemistry' },
    { testId: 't6', testName: 'Urine Microalbumin', category: 'Urine' },
  ], consultations: [{ department: 'General Medicine', consultationType: 'initial' }], originalPrice: 3999, discountedPrice: 1999, validityDays: 30, isActive: true, popularityRank: 4 },
  { id: 'hp5', name: 'Corporate Wellness Package', description: 'Basic health screening for corporate employees', category: 'corporate', tests: [
    { testId: 't1', testName: 'Complete Blood Count', category: 'Hematology' },
    { testId: 't2', testName: 'Blood Sugar Fasting', category: 'Diabetes' },
    { testId: 't3', testName: 'Lipid Profile', category: 'Biochemistry' },
    { testId: 't4', testName: 'Liver Function Test', category: 'Biochemistry' },
    { testId: 't5', testName: 'Kidney Function Test', category: 'Biochemistry' },
  ], consultations: [], originalPrice: 2499, discountedPrice: 999, validityDays: 30, isActive: true, popularityRank: 5 },
];

const mockBookings: HealthPackageBooking[] = [
  { id: 'hpb1', packageId: 'hp1', packageName: 'Executive Health Checkup', patientId: 'p1', patientName: 'Rajesh Kumar', bookingDate: '2024-01-15', scheduledDate: '2024-01-20', status: 'booked', amountPaid: 3999, testsCompleted: [], consultationsCompleted: [] },
  { id: 'hpb2', packageId: 'hp2', packageName: 'Cardiac Health Package', patientId: 'p2', patientName: 'Priya Sharma', bookingDate: '2024-01-14', scheduledDate: '2024-01-18', status: 'in-progress', amountPaid: 4999, testsCompleted: ['Lipid Profile', 'ECG'], consultationsCompleted: [] },
  { id: 'hpb3', packageId: 'hp3', packageName: 'Women Wellness Package', patientId: 'p3', patientName: 'Sunita Devi', bookingDate: '2024-01-10', scheduledDate: '2024-01-12', status: 'completed', amountPaid: 5499, testsCompleted: ['Complete Blood Count', 'Thyroid Profile', 'Pap Smear', 'Mammography', 'Bone Density', 'Vitamin D', 'Iron Studies'], consultationsCompleted: ['Gynecology'] },
];

const categoryIcons = {
  preventive: <Heart className="w-5 h-5" />,
  diagnostic: <Activity className="w-5 h-5" />,
  wellness: <Baby className="w-5 h-5" />,
  corporate: <Briefcase className="w-5 h-5" />,
};

const categoryColors = {
  preventive: 'bg-rose-500',
  diagnostic: 'bg-blue-500',
  wellness: 'bg-purple-500',
  corporate: 'bg-emerald-500',
};

export const HealthPackages: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('packages');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [packages] = useState<HealthPackage[]>(mockPackages);
  const [bookings, setBookings] = useState<HealthPackageBooking[]>(mockBookings);
  const [selectedPackage, setSelectedPackage] = useState<HealthPackage | null>(null);
  
  // Patient-specific state
  const isPatient = user?.role === 'patient';
  const [cart, setCart] = useState<HealthPackage[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCenter, setSelectedCenter] = useState('main');
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'health-packages', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'health-packages', 'update') : false;
  // canDelete available for future use
  const canDelete = user ? hasPermission(user.role, 'health-packages', 'delete') : false;
  void canDelete; // Available for future use

  // Cart functions
  const addToCart = (pkg: HealthPackage) => {
    if (!cart.find(p => p.id === pkg.id)) {
      setCart([...cart, pkg]);
    }
  };

  const removeFromCart = (pkgId: string) => {
    setCart(cart.filter(p => p.id !== pkgId));
  };

  const cartTotal = cart.reduce((sum, p) => sum + p.discountedPrice, 0);
  const cartSavings = cart.reduce((sum, p) => sum + (p.originalPrice - p.discountedPrice), 0);

  // Patient's own bookings
  const myBookings = useMemo(() => {
    if (isPatient) {
      return bookings.filter(b => b.patientId === 'p1' || b.patientName === user?.name);
    }
    return bookings;
  }, [bookings, isPatient, user]);

  // Checkout handler
  const handleCheckout = async () => {
    if (checkoutStep < 3) {
      setCheckoutStep(checkoutStep + 1);
    } else {
      setProcessing(true);
      try {
        const result = await paymentService.initiatePayment(selectedGateway, cartTotal, `pkg-${Date.now()}`, {
          name: user?.name || 'Patient',
          email: user?.email || 'patient@example.com',
          phone: '9876543210'
        });
        if (result.success) {
          // Simulate payment success
          setTimeout(() => {
            // Create bookings for each package
            const newBookings: HealthPackageBooking[] = cart.map(pkg => ({
              id: `hpb${Date.now()}-${pkg.id}`,
              packageId: pkg.id,
              packageName: pkg.name,
              patientId: 'p1',
              patientName: user?.name || 'Patient',
              bookingDate: new Date().toISOString().split('T')[0],
              scheduledDate: selectedDate,
              status: 'booked' as const,
              amountPaid: pkg.discountedPrice,
              testsCompleted: [],
              consultationsCompleted: []
            }));
            setBookings(prev => [...prev, ...newBookings]);
            setCart([]);
            setProcessing(false);
            setOrderComplete(true);
          }, 2000);
        }
      } catch {
        setProcessing(false);
      }
    }
  };

  // Diagnostic centers
  const centers = [
    { id: 'main', name: 'Main Hospital - Jubilee Hills', address: 'Road No. 36, Jubilee Hills, Hyderabad' },
    { id: 'branch1', name: 'Gachibowli Branch', address: 'Financial District, Gachibowli, Hyderabad' },
    { id: 'branch2', name: 'Secunderabad Branch', address: 'Paradise Circle, Secunderabad' },
  ];

  const gatewayConfig: Record<string, { name: string; color: string; icon: React.ReactNode }> = {
    razorpay: { name: 'Razorpay', color: 'bg-blue-600', icon: <CreditCard className="w-5 h-5" /> },
    paytm: { name: 'Paytm', color: 'bg-sky-500', icon: <Wallet className="w-5 h-5" /> },
    phonepe: { name: 'PhonePe', color: 'bg-purple-600', icon: <Smartphone className="w-5 h-5" /> },
    gpay: { name: 'Google Pay', color: 'bg-green-500', icon: <Smartphone className="w-5 h-5" /> },
  };

  const stats = useMemo(() => ({
    totalPackages: packages.length,
    activePackages: packages.filter(p => p.isActive).length,
    totalBookings: bookings.length,
    completedBookings: bookings.filter(b => b.status === 'completed').length,
    revenue: bookings.reduce((sum, b) => sum + b.amountPaid, 0),
  }), [packages, bookings]);

  const filteredPackages = useMemo(() => {
    let list = packages;
    if (categoryFilter !== 'all') list = list.filter(p => p.category === categoryFilter);
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    return list.sort((a, b) => a.popularityRank - b.popularityRank);
  }, [packages, categoryFilter, search]);

  const tabs = isPatient ? [
    { id: 'packages', label: 'Browse Packages' },
    { id: 'bookings', label: 'My Bookings', count: myBookings.length },
  ] : [
    { id: 'packages', label: 'Packages' },
    { id: 'bookings', label: 'Bookings', count: bookings.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">{isPatient ? 'Health Packages' : 'Health Packages'}</h1>
          <p className="text-sm text-slate-500">{isPatient ? 'Book preventive health checkups at discounted prices' : 'Manage health checkup packages and bookings'}</p>
        </div>
        <div className="flex items-center gap-3">
          {isPatient && cart.length > 0 && (
            <Button variant="secondary" onClick={() => setShowCartModal(true)} className="relative">
              <ShoppingCart className="w-4 h-4" />
              Cart
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center">{cart.length}</span>
            </Button>
          )}
          {canCreate && <Button><Plus className="w-4 h-4" />Create Package</Button>}
        </div>
      </div>

      {/* Stats - Different for patient vs admin */}
      {!isPatient && (
      <div className="grid grid-cols-5 gap-4">
        <Card className="text-center">
          <div className="text-2xl font-bold text-slate-700">{stats.totalPackages}</div>
          <p className="text-xs text-slate-500">Total Packages</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-emerald-600">{stats.activePackages}</div>
          <p className="text-xs text-slate-500">Active Packages</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-blue-600">{stats.totalBookings}</div>
          <p className="text-xs text-slate-500">Total Bookings</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-purple-600">{stats.completedBookings}</div>
          <p className="text-xs text-slate-500">Completed</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-amber-600">₹{(stats.revenue / 1000).toFixed(1)}K</div>
          <p className="text-xs text-slate-500">Revenue</p>
        </Card>
      </div>
      )}

      <Card>
        <div className="flex items-center justify-between mb-4 gap-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          {activeTab === 'packages' && (
            <div className="flex items-center gap-3">
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
                <option value="all">All Categories</option>
                <option value="preventive">Preventive</option>
                <option value="diagnostic">Diagnostic</option>
                <option value="wellness">Wellness</option>
                <option value="corporate">Corporate</option>
              </select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Search packages..." value={search} onChange={e => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
              </div>
            </div>
          )}
        </div>

        {activeTab === 'packages' && (
          <div className="grid grid-cols-2 gap-4">
            {filteredPackages.map((pkg, idx) => (
              <div key={pkg.id} className="p-4 border border-slate-200 rounded-lg hover:border-primary-300 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 ${categoryColors[pkg.category]} rounded-xl flex items-center justify-center text-white`}>
                      {categoryIcons[pkg.category]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-800">{pkg.name}</p>
                        {idx < 3 && <Badge variant="warning"><Star className="w-3 h-3 mr-1 fill-current" />Popular</Badge>}
                      </div>
                      <p className="text-xs text-slate-500 capitalize">{pkg.category}</p>
                    </div>
                  </div>
                  <Badge variant={pkg.isActive ? 'success' : 'default'}>{pkg.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>

                <p className="text-sm text-slate-600 mb-3">{pkg.description}</p>

                <div className="flex items-center gap-4 mb-3 text-sm">
                  <span className="text-slate-500">{pkg.tests.length} Tests</span>
                  <span className="text-slate-500">{pkg.consultations.length} Consultations</span>
                  <span className="text-slate-500">Valid {pkg.validityDays} days</span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xl font-bold text-primary-600">₹{pkg.discountedPrice.toLocaleString()}</span>
                    <span className="text-sm text-slate-400 line-through ml-2">₹{pkg.originalPrice.toLocaleString()}</span>
                    <Badge variant="success" className="ml-2">{Math.round((1 - pkg.discountedPrice / pkg.originalPrice) * 100)}% OFF</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setSelectedPackage(pkg)}>
                      <Eye className="w-3 h-3" />View
                    </Button>
                    {isPatient ? (
                      cart.find(p => p.id === pkg.id) ? (
                        <Button size="sm" variant="secondary" onClick={() => removeFromCart(pkg.id)}>
                          <X className="w-3 h-3" />Remove
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => addToCart(pkg)}>
                          <ShoppingCart className="w-3 h-3" />Add to Cart
                        </Button>
                      )
                    ) : (
                      canUpdate && <Button size="sm" variant="secondary"><Edit className="w-3 h-3" /></Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  {!isPatient && <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Patient</th>}
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Package</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Booked On</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Scheduled</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Progress</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myBookings.map(booking => {
                  const pkg = packages.find(p => p.id === booking.packageId);
                  const totalTests = pkg?.tests.length || 0;
                  const progress = totalTests > 0 ? Math.round((booking.testsCompleted.length / totalTests) * 100) : 0;
                  return (
                    <tr key={booking.id} className="hover:bg-slate-50">
                      {!isPatient && <td className="px-4 py-3 text-sm font-medium text-slate-800">{booking.patientName}</td>}
                      <td className="px-4 py-3 text-sm text-slate-600">{booking.packageName}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{new Date(booking.bookingDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{new Date(booking.scheduledDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="text-xs text-slate-500">{progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-800 text-right">₹{booking.amountPaid.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant={booking.status === 'completed' ? 'success' : booking.status === 'in-progress' ? 'warning' : 'info'}>
                          {booking.status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                          {booking.status === 'in-progress' && <Clock className="w-3 h-3 mr-1" />}
                          {booking.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="secondary"><Eye className="w-3 h-3" />View</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {myBookings.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 font-medium">{isPatient ? 'No bookings yet' : 'No bookings found'}</p>
                {isPatient && <p className="text-sm text-slate-400">Browse packages and book your health checkup</p>}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Package Details Modal */}
      <Modal isOpen={!!selectedPackage} onClose={() => setSelectedPackage(null)} title="Package Details" size="lg">
        {selectedPackage && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${categoryColors[selectedPackage.category]} rounded-xl flex items-center justify-center text-white`}>
                {categoryIcons[selectedPackage.category]}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">{selectedPackage.name}</p>
                <p className="text-sm text-slate-500">{selectedPackage.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-primary-600">₹{selectedPackage.discountedPrice.toLocaleString()}</p>
                <p className="text-xs text-slate-500 line-through">₹{selectedPackage.originalPrice.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-slate-700">{selectedPackage.tests.length}</p>
                <p className="text-xs text-slate-500">Tests Included</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-slate-700">{selectedPackage.validityDays}</p>
                <p className="text-xs text-slate-500">Days Validity</p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-slate-800 mb-2">Tests Included</h4>
              <div className="grid grid-cols-2 gap-2">
                {selectedPackage.tests.map(test => (
                  <div key={test.testId} className="flex items-center gap-2 p-2 bg-slate-50 rounded">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm text-slate-700">{test.testName}</span>
                    <span className="text-xs text-slate-400">({test.category})</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedPackage.consultations.length > 0 && (
              <div>
                <h4 className="font-medium text-slate-800 mb-2">Consultations Included</h4>
                <div className="flex gap-2">
                  {selectedPackage.consultations.map((cons, idx) => (
                    <Badge key={idx} variant="info">{cons.department} ({cons.consultationType})</Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedPackage(null)}>Close</Button>
              {isPatient ? (
                cart.find(p => p.id === selectedPackage.id) ? (
                  <Button variant="secondary" onClick={() => { removeFromCart(selectedPackage.id); setSelectedPackage(null); }}>
                    <X className="w-4 h-4" />Remove from Cart
                  </Button>
                ) : (
                  <Button onClick={() => { addToCart(selectedPackage); setSelectedPackage(null); }}>
                    <ShoppingCart className="w-4 h-4" />Add to Cart
                  </Button>
                )
              ) : (
                canUpdate && <Button><Edit className="w-4 h-4" />Edit Package</Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Cart Modal - Patient Only */}
      <Modal isOpen={showCartModal} onClose={() => setShowCartModal(false)} title="Your Cart" size="md">
        <div className="space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500">Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.map(pkg => (
                  <div key={pkg.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 ${categoryColors[pkg.category]} rounded-lg flex items-center justify-center text-white`}>
                        {categoryIcons[pkg.category]}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{pkg.name}</p>
                        <p className="text-xs text-slate-500">{pkg.tests.length} tests</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold text-slate-800">₹{pkg.discountedPrice.toLocaleString()}</p>
                        <p className="text-xs text-slate-400 line-through">₹{pkg.originalPrice.toLocaleString()}</p>
                      </div>
                      <button onClick={() => removeFromCart(pkg.id)} className="p-1.5 hover:bg-slate-200 rounded text-slate-500">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="text-slate-800">₹{(cartTotal + cartSavings).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-600">Discount</span>
                  <span className="text-emerald-600">-₹{cartSavings.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-slate-800">Total</span>
                  <span className="text-primary-600">₹{cartTotal.toLocaleString()}</span>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="secondary" onClick={() => setShowCartModal(false)}>Continue Shopping</Button>
                <Button onClick={() => { setShowCartModal(false); navigate('/health-packages/checkout', { state: { cart } }); }}>
                  <CreditCard className="w-4 h-4" />Proceed to Checkout
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Checkout Modal - Patient Only */}
      <Modal isOpen={showCheckoutModal} onClose={() => { if (!processing) { setShowCheckoutModal(false); setCheckoutStep(1); setOrderComplete(false); } }} title={orderComplete ? 'Booking Confirmed' : 'Checkout'} size="md">
        <div className="space-y-6">
          {orderComplete ? (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-emerald-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Booking Successful!</h3>
              <p className="text-slate-500 mb-4">Your health package has been booked successfully.</p>
              <p className="text-sm text-slate-600">You will receive a confirmation email with details.</p>
              <Button className="mt-6" onClick={() => { setShowCheckoutModal(false); setOrderComplete(false); setCheckoutStep(1); setActiveTab('bookings'); }}>
                View My Bookings
              </Button>
            </div>
          ) : (
            <>
              {/* Progress Steps */}
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map(step => (
                  <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${checkoutStep >= step ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      {step}
                    </div>
                    {step < 3 && <div className={`w-12 h-1 ${checkoutStep > step ? 'bg-primary-600' : 'bg-slate-200'}`} />}
                  </div>
                ))}
              </div>
              <p className="text-center text-sm text-slate-500">
                {checkoutStep === 1 ? 'Select Date & Center' : checkoutStep === 2 ? 'Choose Payment Method' : 'Confirm & Pay'}
              </p>

              {/* Step 1: Date & Center */}
              {checkoutStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2"><Calendar className="w-4 h-4 inline mr-1" />Select Date</label>
                    <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                      min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2"><MapPin className="w-4 h-4 inline mr-1" />Select Diagnostic Center</label>
                    <div className="space-y-2">
                      {centers.map(center => (
                        <button key={center.id} onClick={() => setSelectedCenter(center.id)}
                          className={`w-full p-4 rounded-lg border-2 text-left transition-all ${selectedCenter === center.id ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
                          <p className="font-medium text-slate-800">{center.name}</p>
                          <p className="text-sm text-slate-500">{center.address}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Payment Method */}
              {checkoutStep === 2 && (
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Select Payment Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['razorpay', 'paytm', 'phonepe', 'gpay'] as PaymentGateway[]).map(gw => (
                      <button key={gw} onClick={() => setSelectedGateway(gw)}
                        className={`p-4 rounded-lg border-2 flex items-center gap-3 ${selectedGateway === gw ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
                        <div className={`w-10 h-10 ${gatewayConfig[gw].color} rounded-lg flex items-center justify-center text-white`}>
                          {gatewayConfig[gw].icon}
                        </div>
                        <span className="font-medium text-slate-800">{gatewayConfig[gw].name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Confirm */}
              {checkoutStep === 3 && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-xl space-y-3">
                    <h4 className="font-medium text-slate-800">Order Summary</h4>
                    {cart.map(pkg => (
                      <div key={pkg.id} className="flex justify-between text-sm">
                        <span className="text-slate-600">{pkg.name}</span>
                        <span className="text-slate-800">₹{pkg.discountedPrice.toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Total</span>
                      <span className="text-primary-600">₹{cartTotal.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Scheduled Date</span>
                      <span className="text-slate-800">{selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Center</span>
                      <span className="text-slate-800">{centers.find(c => c.id === selectedCenter)?.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Payment Method</span>
                      <span className="text-slate-800">{gatewayConfig[selectedGateway].name}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-4 border-t">
                <Button variant="secondary" onClick={() => checkoutStep > 1 ? setCheckoutStep(checkoutStep - 1) : setShowCheckoutModal(false)} disabled={processing}>
                  {checkoutStep > 1 ? '← Back' : 'Cancel'}
                </Button>
                <Button onClick={handleCheckout} disabled={(checkoutStep === 1 && !selectedDate) || processing}>
                  {processing ? 'Processing...' : checkoutStep < 3 ? 'Continue →' : `Pay ₹${cartTotal.toLocaleString()}`}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart, Calendar, MapPin, CreditCard, Smartphone, Wallet,
  ChevronLeft, CheckCircle2, Package, ArrowRight, Trash2
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { HealthPackage, PaymentGateway } from '../types';
import { paymentService } from '../services/payment';

const gatewayConfig: Record<string, { name: string; color: string; icon: React.ReactNode }> = {
  razorpay: { name: 'Razorpay', color: 'bg-blue-600', icon: <CreditCard className="w-5 h-5" /> },
  paytm: { name: 'Paytm', color: 'bg-sky-500', icon: <Wallet className="w-5 h-5" /> },
  phonepe: { name: 'PhonePe', color: 'bg-purple-600', icon: <Smartphone className="w-5 h-5" /> },
  gpay: { name: 'Google Pay', color: 'bg-green-500', icon: <Smartphone className="w-5 h-5" /> },
};

const centers = [
  { id: 'main', name: 'Main Hospital - Jubilee Hills', address: 'Road No. 36, Jubilee Hills, Hyderabad' },
  { id: 'branch1', name: 'Gachibowli Branch', address: 'Financial District, Gachibowli, Hyderabad' },
  { id: 'branch2', name: 'Secunderabad Branch', address: 'Paradise Circle, Secunderabad' },
];

export const HealthPackageCheckout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [cart, setCart] = useState<HealthPackage[]>([]);
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCenter, setSelectedCenter] = useState('main');
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  useEffect(() => {
    const cartData = location.state?.cart as HealthPackage[] | undefined;
    if (cartData && cartData.length > 0) {
      setCart(cartData);
    }
  }, [location.state]);


  const removeFromCart = (pkgId: string) => {
    setCart(cart.filter(p => p.id !== pkgId));
  };

  const cartTotal = cart.reduce((sum, p) => sum + p.discountedPrice, 0);
  const cartSavings = cart.reduce((sum, p) => sum + (p.originalPrice - p.discountedPrice), 0);

  const handleCheckout = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      setProcessing(true);
      try {
        const result = await paymentService.initiatePayment(selectedGateway, cartTotal, `pkg-${Date.now()}`, {
          name: user?.name || 'Patient',
          email: user?.email || 'patient@example.com',
          phone: '9876543210'
        });
        if (result.success) {
          setTimeout(() => {
            setProcessing(false);
            setOrderComplete(true);
          }, 2000);
        }
      } catch {
        setProcessing(false);
      }
    }
  };

  const canProceed = () => {
    if (step === 1) return cart.length > 0;
    if (step === 2) return !!selectedDate && !!selectedCenter;
    if (step === 3) return !!selectedGateway;
    return false;
  };

  if (cart.length === 0 && !orderComplete) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="text-center py-12">
          <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
          <p className="text-slate-500 mb-6">Add health packages to your cart to proceed with checkout</p>
          <Button onClick={() => navigate('/health-packages')}>Browse Packages</Button>
        </Card>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="text-center py-12">
          <div className="w-24 h-24 bg-emerald-100 rounded-full mx-auto mb-6 flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Booking Successful!</h1>
          <p className="text-slate-500 mb-6">Your health package has been booked successfully.</p>
          
          <div className="bg-slate-50 rounded-xl p-6 mb-6 text-left max-w-md mx-auto">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Packages</span>
                <span className="font-medium text-slate-800">{cart.length} package(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Scheduled Date</span>
                <span className="font-medium text-slate-800">
                  {selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Center</span>
                <span className="font-medium text-slate-800">{centers.find(c => c.id === selectedCenter)?.name}</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-bold text-emerald-600">₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-500 mb-6">
            You will receive a confirmation SMS and email with your appointment details.
          </p>

          <div className="flex justify-center gap-4">
            <Button variant="secondary" onClick={() => navigate('/health-packages')}>
              View My Bookings
            </Button>
            <Button onClick={() => navigate('/patient-portal')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }


  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/health-packages')} className="p-2 hover:bg-slate-100 rounded-lg">
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Checkout</h1>
          <p className="text-sm text-slate-500">Complete your health package booking</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2">
        {[
          { num: 1, label: 'Review Cart' },
          { num: 2, label: 'Schedule' },
          { num: 3, label: 'Payment' }
        ].map((s, idx) => (
          <div key={s.num} className="flex items-center">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${step >= s.num ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-medium">
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </span>
              <span className="text-sm font-medium hidden sm:inline">{s.label}</span>
            </div>
            {idx < 2 && <ArrowRight className={`w-5 h-5 mx-2 ${step > s.num ? 'text-primary-600' : 'text-slate-300'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="col-span-2">
          <Card className="p-6">
            {/* Step 1: Review Cart */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-800">Your Cart ({cart.length} items)</h3>
                {cart.map(pkg => (
                  <div key={pkg.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                        <Package className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{pkg.name}</p>
                        <p className="text-sm text-slate-500">{pkg.tests.length} tests included</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-slate-800">₹{pkg.discountedPrice.toLocaleString()}</p>
                        <p className="text-xs text-slate-400 line-through">₹{pkg.originalPrice.toLocaleString()}</p>
                      </div>
                      <button onClick={() => removeFromCart(pkg.id)} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 2: Schedule */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" /> Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" /> Select Diagnostic Center
                  </label>
                  <div className="space-y-2">
                    {centers.map(center => (
                      <button
                        key={center.id}
                        onClick={() => setSelectedCenter(center.id)}
                        className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                          selectedCenter === center.id ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-slate-800">{center.name}</p>
                            <p className="text-sm text-slate-500">{center.address}</p>
                          </div>
                          {selectedCenter === center.id && <CheckCircle2 className="w-5 h-5 text-primary-600" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <div className="space-y-6">
                <h3 className="font-semibold text-slate-800">Select Payment Method</h3>
                <div className="grid grid-cols-2 gap-4">
                  {(['razorpay', 'paytm', 'phonepe', 'gpay'] as PaymentGateway[]).map(gw => (
                    <button
                      key={gw}
                      onClick={() => setSelectedGateway(gw)}
                      className={`p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${
                        selectedGateway === gw ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-12 h-12 ${gatewayConfig[gw].color} rounded-xl flex items-center justify-center text-white`}>
                        {gatewayConfig[gw].icon}
                      </div>
                      <span className="font-medium text-slate-800">{gatewayConfig[gw].name}</span>
                      {selectedGateway === gw && <CheckCircle2 className="w-5 h-5 text-primary-600 ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button variant="secondary" onClick={() => step > 1 ? setStep(step - 1) : navigate('/health-packages')}>
                {step > 1 ? '← Back' : 'Cancel'}
              </Button>
              <Button onClick={handleCheckout} disabled={!canProceed() || processing}>
                {processing ? 'Processing...' : step < 3 ? 'Continue →' : `Pay ₹${cartTotal.toLocaleString()}`}
              </Button>
            </div>
          </Card>
        </div>

        {/* Order Summary Sidebar */}
        <div>
          <Card className="p-6 sticky top-6">
            <h3 className="font-semibold text-slate-800 mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {cart.map(pkg => (
                <div key={pkg.id} className="flex justify-between text-sm">
                  <span className="text-slate-600">{pkg.name}</span>
                  <span className="text-slate-800">₹{pkg.discountedPrice.toLocaleString()}</span>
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
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span className="text-slate-800">Total</span>
                <span className="text-primary-600">₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>
            {step >= 2 && selectedDate && (
              <div className="mt-4 pt-4 border-t text-sm">
                <p className="text-slate-500">Scheduled for</p>
                <p className="font-medium text-slate-800">
                  {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                <p className="text-slate-600">{centers.find(c => c.id === selectedCenter)?.name}</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

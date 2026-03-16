import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Receipt, CreditCard, Smartphone, Wallet, ChevronLeft, CheckCircle2,
  FileText, User, Calendar, AlertCircle
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { PaymentGateway, Payment } from '../types';
import { paymentService } from '../services/payment';

const gatewayConfig: Record<string, { name: string; color: string; icon: React.ReactNode; description: string }> = {
  razorpay: { name: 'Razorpay', color: 'bg-blue-600', icon: <CreditCard className="w-5 h-5" />, description: 'Credit/Debit Card, UPI, Netbanking' },
  paytm: { name: 'Paytm', color: 'bg-sky-500', icon: <Wallet className="w-5 h-5" />, description: 'Paytm Wallet, UPI' },
  phonepe: { name: 'PhonePe', color: 'bg-purple-600', icon: <Smartphone className="w-5 h-5" />, description: 'UPI Payment' },
  gpay: { name: 'Google Pay', color: 'bg-green-500', icon: <Smartphone className="w-5 h-5" />, description: 'UPI Payment' },
};

export const PayBill: React.FC = () => {
  const navigate = useNavigate();
  const { billId } = useParams<{ billId: string }>();
  const { user } = useAuth();
  const { bills, updateBill } = useData();
  
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const bill = bills.find(b => b.id === billId);

  if (!bill) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Bill Not Found</h2>
          <p className="text-slate-500 mb-6">The bill you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/billing')}>View All Bills</Button>
        </Card>
      </div>
    );
  }

  if (bill.balanceAmount <= 0) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="text-center py-12">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Bill Already Paid</h2>
          <p className="text-slate-500 mb-6">This bill has already been fully paid.</p>
          <Button onClick={() => navigate('/billing')}>View All Bills</Button>
        </Card>
      </div>
    );
  }


  const handlePayment = async () => {
    setProcessing(true);
    try {
      const result = await paymentService.initiatePayment(selectedGateway, bill.balanceAmount, bill.id, {
        name: bill.patientName,
        email: user?.email || 'patient@example.com',
        phone: '9876543210'
      });
      
      if (result.success) {
        setTimeout(() => {
          const newPayment: Payment = {
            id: `pm${Date.now()}`,
            amount: bill.balanceAmount,
            method: 'upi',
            date: new Date().toISOString().split('T')[0],
            reference: result.paymentId,
            receivedBy: 'Online Payment'
          };
          
          updateBill(bill.id, {
            paidAmount: bill.totalAmount,
            balanceAmount: 0,
            status: 'paid',
            payments: [...bill.payments, newPayment]
          });
          
          setTransactionId(result.paymentId);
          setProcessing(false);
          setPaymentComplete(true);
        }, 2000);
      }
    } catch {
      setProcessing(false);
    }
  };

  if (paymentComplete) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="text-center py-12">
          <div className="w-24 h-24 bg-emerald-100 rounded-full mx-auto mb-6 flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Payment Successful!</h1>
          <p className="text-slate-500 mb-6">Your payment has been processed successfully.</p>
          
          <div className="bg-slate-50 rounded-xl p-6 mb-6 text-left max-w-md mx-auto">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Bill Number</span>
                <span className="font-medium text-slate-800">{bill.billNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-bold text-emerald-600">₹{bill.balanceAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-mono text-sm text-slate-800">{transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-medium text-slate-800">{gatewayConfig[selectedGateway].name}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-500 mb-6">
            A receipt has been sent to your registered email address.
          </p>

          <div className="flex justify-center gap-4">
            <Button variant="secondary" onClick={() => navigate('/billing')}>
              View All Bills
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
        <button onClick={() => navigate('/billing')} className="p-2 hover:bg-slate-100 rounded-lg">
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Pay Bill</h1>
          <p className="text-sm text-slate-500">Complete your payment securely</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Payment Options */}
        <div className="col-span-2">
          <Card className="p-6">
            <h3 className="font-semibold text-slate-800 mb-6">Select Payment Method</h3>
            
            <div className="space-y-3">
              {(['razorpay', 'paytm', 'phonepe', 'gpay'] as PaymentGateway[]).map(gw => (
                <button
                  key={gw}
                  onClick={() => setSelectedGateway(gw)}
                  className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${
                    selectedGateway === gw ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-14 h-14 ${gatewayConfig[gw].color} rounded-xl flex items-center justify-center text-white`}>
                    {gatewayConfig[gw].icon}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-slate-800">{gatewayConfig[gw].name}</p>
                    <p className="text-sm text-slate-500">{gatewayConfig[gw].description}</p>
                  </div>
                  {selectedGateway === gw && <CheckCircle2 className="w-6 h-6 text-primary-600" />}
                </button>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t">
              <Button onClick={handlePayment} disabled={processing} className="w-full py-3 text-lg">
                {processing ? 'Processing Payment...' : `Pay ₹${bill.balanceAmount.toLocaleString()}`}
              </Button>
              <p className="text-xs text-slate-500 text-center mt-3">
                By proceeding, you agree to our terms and conditions. Your payment is secured with 256-bit encryption.
              </p>
            </div>
          </Card>
        </div>

        {/* Bill Summary */}
        <div>
          <Card className="p-6 sticky top-6">
            <h3 className="font-semibold text-slate-800 mb-4">Bill Summary</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{bill.billNumber}</p>
                    <p className="text-xs text-slate-500">{bill.billType}</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <User className="w-4 h-4" />
                    <span>{bill.patientName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(bill.billDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Total Amount</span>
                  <span className="text-slate-800">₹{bill.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Already Paid</span>
                  <span className="text-emerald-600">₹{bill.paidAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span className="text-slate-800">Balance Due</span>
                  <span className="text-rose-600">₹{bill.balanceAmount.toLocaleString()}</span>
                </div>
              </div>

              {bill.insuranceClaim && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-blue-800">
                    <FileText className="w-4 h-4 inline mr-1" />
                    Insurance claim in progress
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

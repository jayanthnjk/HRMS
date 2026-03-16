import React, { useState, useMemo } from 'react';
import {
  CreditCard, Search, IndianRupee, Smartphone, QrCode, CheckCircle2,
  XCircle, Clock, RefreshCw, Download, Filter, ArrowUpRight, Wallet
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal } from '../components/ui';
import { useData } from '../context/DataContext';
import { OnlinePayment, PaymentGateway, Bill } from '../types';
import { paymentService } from '../services/payment';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Mock online payments data
const mockOnlinePayments: OnlinePayment[] = [
  { id: 'op1', billId: 'b1', patientId: 'p1', patientName: 'Rajesh Kumar', amount: 5500, gateway: 'razorpay', transactionId: 'pay_NxYz123456', orderId: 'order_Abc123', status: 'success', paymentMethod: 'upi', createdAt: '2024-01-15T10:30:00', completedAt: '2024-01-15T10:31:00' },
  { id: 'op2', billId: 'b2', patientId: 'p2', patientName: 'Priya Sharma', amount: 12000, gateway: 'phonepe', transactionId: 'PP789456123', status: 'success', paymentMethod: 'upi', upiId: 'priya@ybl', createdAt: '2024-01-15T11:00:00', completedAt: '2024-01-15T11:01:00' },
  { id: 'op3', billId: 'b3', patientId: 'p3', patientName: 'Amit Patel', amount: 3200, gateway: 'gpay', transactionId: 'GP456789012', status: 'pending', createdAt: '2024-01-15T14:20:00' },
  { id: 'op4', billId: 'b4', patientId: 'p4', patientName: 'Sunita Devi', amount: 8500, gateway: 'paytm', transactionId: 'PAYTM123456789', status: 'failed', errorMessage: 'Transaction timeout', createdAt: '2024-01-15T09:15:00' },
  { id: 'op5', billId: 'b5', patientId: 'p5', patientName: 'Vikram Singh', amount: 25000, gateway: 'razorpay', transactionId: 'pay_AbCd789012', status: 'success', paymentMethod: 'card', cardLast4: '4242', createdAt: '2024-01-14T16:45:00', completedAt: '2024-01-14T16:46:00' },
];

const gatewayLogos: Record<PaymentGateway, { name: string; color: string; icon: React.ReactNode }> = {
  razorpay: { name: 'Razorpay', color: 'bg-blue-500', icon: <CreditCard className="w-5 h-5" /> },
  paytm: { name: 'Paytm', color: 'bg-sky-500', icon: <Wallet className="w-5 h-5" /> },
  phonepe: { name: 'PhonePe', color: 'bg-purple-600', icon: <Smartphone className="w-5 h-5" /> },
  gpay: { name: 'Google Pay', color: 'bg-green-500', icon: <Smartphone className="w-5 h-5" /> },
  cash: { name: 'Cash', color: 'bg-emerald-500', icon: <IndianRupee className="w-5 h-5" /> },
  card: { name: 'Card', color: 'bg-slate-600', icon: <CreditCard className="w-5 h-5" /> },
  netbanking: { name: 'Net Banking', color: 'bg-orange-500', icon: <ArrowUpRight className="w-5 h-5" /> },
  insurance: { name: 'Insurance', color: 'bg-teal-500', icon: <CheckCircle2 className="w-5 h-5" /> },
};

export const Payments: React.FC = () => {
  const { bills, updateBill } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [gatewayFilter, setGatewayFilter] = useState<PaymentGateway | 'all'>('all');
  const [payments] = useState<OnlinePayment[]>(mockOnlinePayments);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState<{ success: boolean; message: string } | null>(null);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'payments', 'create') : false;

  const stats = useMemo(() => ({
    total: payments.reduce((sum, p) => sum + (p.status === 'success' ? p.amount : 0), 0),
    success: payments.filter(p => p.status === 'success').length,
    pending: payments.filter(p => p.status === 'pending').length,
    failed: payments.filter(p => p.status === 'failed').length,
  }), [payments]);

  const filteredPayments = useMemo(() => {
    let list = payments;
    if (activeTab !== 'all') list = list.filter(p => p.status === activeTab);
    if (gatewayFilter !== 'all') list = list.filter(p => p.gateway === gatewayFilter);
    if (search) list = list.filter(p => p.patientName.toLowerCase().includes(search.toLowerCase()) || p.transactionId?.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [payments, activeTab, gatewayFilter, search]);

  const pendingBills = bills.filter(b => b.status === 'pending' || b.status === 'partial');

  const tabs = [
    { id: 'all', label: 'All', count: payments.length },
    { id: 'success', label: 'Success', count: stats.success },
    { id: 'pending', label: 'Pending', count: stats.pending },
    { id: 'failed', label: 'Failed', count: stats.failed },
  ];

  const handleInitiatePayment = async () => {
    if (!selectedBill) return;
    setProcessing(true);
    try {
      const result = await paymentService.initiatePayment(selectedGateway, selectedBill.balanceAmount, selectedBill.id, {
        name: selectedBill.patientName, email: 'patient@example.com', phone: '9876543210'
      });
      if (result.success) {
        setPaymentResult({ success: true, message: `Payment initiated! Order ID: ${result.orderId}` });
        // Simulate successful payment after 2 seconds
        setTimeout(() => {
          updateBill(selectedBill.id, { status: 'paid', paidAmount: selectedBill.totalAmount, balanceAmount: 0 });
          setPaymentResult({ success: true, message: 'Payment completed successfully!' });
        }, 2000);
      } else {
        setPaymentResult({ success: false, message: result.error || 'Payment failed' });
      }
    } catch {
      setPaymentResult({ success: false, message: 'Payment processing error' });
    }
    setProcessing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Online Payments</h1>
          <p className="text-sm text-slate-500">Manage payment gateway transactions</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center">
          <div className="text-2xl font-bold text-emerald-600">₹{(stats.total / 1000).toFixed(1)}K</div>
          <p className="text-xs text-slate-500">Total Collected</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-green-600">{stats.success}</div>
          <p className="text-xs text-slate-500">Successful</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          <p className="text-xs text-slate-500">Pending</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-rose-600">{stats.failed}</div>
          <p className="text-xs text-slate-500">Failed</p>
        </Card>
      </div>

      {/* Payment Gateways */}
      <Card>
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Payment Gateways</h3>
        <div className="grid grid-cols-4 gap-4">
          {(['razorpay', 'paytm', 'phonepe', 'gpay'] as PaymentGateway[]).map(gw => (
            <div key={gw} className="p-4 border border-slate-200 rounded-lg hover:border-primary-300 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 ${gatewayLogos[gw].color} rounded-lg flex items-center justify-center text-white`}>
                  {gatewayLogos[gw].icon}
                </div>
                <div>
                  <p className="font-medium text-slate-800">{gatewayLogos[gw].name}</p>
                  <p className="text-xs text-emerald-600">Active</p>
                </div>
              </div>
              <div className="text-xs text-slate-500">
                {payments.filter(p => p.gateway === gw && p.status === 'success').length} transactions
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Pending Bills for Payment */}
      {pendingBills.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Pending Bills - Collect Payment</h3>
          <div className="grid grid-cols-3 gap-4">
            {pendingBills.slice(0, 6).map(bill => (
              <div key={bill.id} className="p-4 border border-slate-200 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-slate-800">{bill.patientName}</p>
                    <p className="text-xs text-slate-500">{bill.billNumber}</p>
                  </div>
                  <Badge variant="warning">{bill.status}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-rose-600">₹{bill.balanceAmount.toLocaleString()}</span>
                  {canCreate && (
                    <Button size="sm" onClick={() => setSelectedBill(bill)}>
                      <IndianRupee className="w-3 h-3" />Collect
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Transactions Table */}
      <Card>
        <div className="flex items-center justify-between mb-4 gap-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          <div className="flex items-center gap-3">
            <select value={gatewayFilter} onChange={e => setGatewayFilter(e.target.value as PaymentGateway | 'all')}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
              <option value="all">All Gateways</option>
              <option value="razorpay">Razorpay</option>
              <option value="paytm">Paytm</option>
              <option value="phonepe">PhonePe</option>
              <option value="gpay">Google Pay</option>
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Transaction</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Gateway</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Method</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map(payment => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-mono text-slate-700">{payment.transactionId || '-'}</p>
                    <p className="text-xs text-slate-500">{payment.orderId}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-800">{payment.patientName}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 ${gatewayLogos[payment.gateway].color} rounded flex items-center justify-center text-white`}>
                        {React.cloneElement(gatewayLogos[payment.gateway].icon as React.ReactElement, { className: 'w-3 h-3' })}
                      </div>
                      <span className="text-sm text-slate-700">{gatewayLogos[payment.gateway].name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600 capitalize">{payment.paymentMethod || '-'}</span>
                    {payment.upiId && <p className="text-xs text-slate-400">{payment.upiId}</p>}
                    {payment.cardLast4 && <p className="text-xs text-slate-400">****{payment.cardLast4}</p>}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-800 text-right">₹{payment.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Badge variant={payment.status === 'success' ? 'success' : payment.status === 'pending' ? 'warning' : 'error'}>
                      {payment.status === 'success' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {payment.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                      {payment.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                      {payment.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{new Date(payment.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {payment.status === 'pending' && (
                        <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500" title="Refresh Status">
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                      <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500" title="Download Receipt">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Payment Modal */}
      <Modal isOpen={!!selectedBill} onClose={() => { setSelectedBill(null); setPaymentResult(null); }} title="Collect Online Payment" size="md">
        {selectedBill && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Bill Number:</span>
                <span className="text-sm font-medium">{selectedBill.billNumber}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Patient:</span>
                <span className="text-sm font-medium">{selectedBill.patientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">Amount Due:</span>
                <span className="text-lg font-bold text-rose-600">₹{selectedBill.balanceAmount.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">Select Payment Gateway</label>
              <div className="grid grid-cols-2 gap-3">
                {(['razorpay', 'paytm', 'phonepe', 'gpay'] as PaymentGateway[]).map(gw => (
                  <button key={gw} onClick={() => setSelectedGateway(gw)}
                    className={`p-4 rounded-lg border-2 flex items-center gap-3 transition-all ${selectedGateway === gw ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className={`w-10 h-10 ${gatewayLogos[gw].color} rounded-lg flex items-center justify-center text-white`}>
                      {gatewayLogos[gw].icon}
                    </div>
                    <span className="font-medium text-slate-800">{gatewayLogos[gw].name}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentResult && (
              <div className={`p-4 rounded-lg ${paymentResult.success ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                <div className="flex items-center gap-2">
                  {paymentResult.success ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                  <span className="font-medium">{paymentResult.message}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => { setSelectedBill(null); setPaymentResult(null); }}>Cancel</Button>
              <Button onClick={handleInitiatePayment} disabled={processing}>
                {processing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <IndianRupee className="w-4 h-4" />}
                {processing ? 'Processing...' : 'Initiate Payment'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

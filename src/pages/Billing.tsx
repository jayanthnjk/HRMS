import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt, Search, Plus, Eye, Printer, IndianRupee, CreditCard, Banknote, Smartphone, Wallet } from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { Bill, Payment, PaymentGateway } from '../types';
import { paymentService } from '../services/payment';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

const gatewayConfig: Record<string, { name: string; color: string; icon: React.ReactNode }> = {
  cash: { name: 'Cash', color: 'bg-emerald-500', icon: <Banknote className="w-5 h-5" /> },
  card: { name: 'Card', color: 'bg-slate-600', icon: <CreditCard className="w-5 h-5" /> },
  upi: { name: 'UPI', color: 'bg-purple-500', icon: <IndianRupee className="w-5 h-5" /> },
  netbanking: { name: 'Net Banking', color: 'bg-blue-500', icon: <Receipt className="w-5 h-5" /> },
  razorpay: { name: 'Razorpay', color: 'bg-blue-600', icon: <CreditCard className="w-5 h-5" /> },
  paytm: { name: 'Paytm', color: 'bg-sky-500', icon: <Wallet className="w-5 h-5" /> },
  phonepe: { name: 'PhonePe', color: 'bg-purple-600', icon: <Smartphone className="w-5 h-5" /> },
  gpay: { name: 'Google Pay', color: 'bg-green-500', icon: <Smartphone className="w-5 h-5" /> },
};

export const Billing: React.FC = () => {
  const navigate = useNavigate();
  const { bills, updateBill } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Payment['method']>('cash');
  const [showOnlinePayment, setShowOnlinePayment] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'billing', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'billing', 'update') : false;
  const isPatient = user?.role === 'patient';

  // Filter bills for patient
  const filteredByRole = useMemo(() => {
    if (isPatient) {
      // Patient sees only their own bills
      return bills.filter(b => b.patientName === user?.name || b.patientUHID === 'UHID001234');
    }
    return bills;
  }, [bills, isPatient, user]);

  const pending = filteredByRole.filter(b => b.status === 'pending' || b.status === 'partial');
  const paid = filteredByRole.filter(b => b.status === 'paid');
  const totalPending = pending.reduce((sum, b) => sum + b.balanceAmount, 0);
  const todayCollection = filteredByRole.filter(b => b.payments.some(p => p.date === new Date().toISOString().split('T')[0]))
    .reduce((sum, b) => sum + b.payments.filter(p => p.date === new Date().toISOString().split('T')[0]).reduce((s, p) => s + p.amount, 0), 0);

  const filteredBills = useMemo(() => {
    const list = activeTab === 'pending' ? pending : activeTab === 'paid' ? paid : filteredByRole;
    return list.filter(b => b.patientName.toLowerCase().includes(search.toLowerCase()) || b.billNumber.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime());
  }, [filteredByRole, activeTab, search, pending, paid]);

  const totalPages = Math.ceil(filteredBills.length / itemsPerPage);
  const paginatedBills = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredBills.slice(start, start + itemsPerPage);
  }, [filteredBills, currentPage, itemsPerPage]);

  const tabs = isPatient ? [
    { id: 'pending', label: 'Pending', count: pending.length },
    { id: 'paid', label: 'Paid', count: paid.length },
    { id: 'all', label: 'All Bills', count: filteredByRole.length },
  ] : [
    { id: 'pending', label: 'Pending', count: pending.length },
    { id: 'paid', label: 'Paid', count: paid.length },
    { id: 'all', label: 'All Bills', count: filteredByRole.length },
  ];

  const handlePayment = () => {
    if (!selectedBill || !paymentAmount) return;
    const amount = parseFloat(paymentAmount);
    const newPaidAmount = selectedBill.paidAmount + amount;
    const newBalance = selectedBill.totalAmount - newPaidAmount;
    const newPayment: Payment = { id: `pm${Date.now()}`, amount, method: paymentMethod, date: new Date().toISOString().split('T')[0], receivedBy: 'Current User' };
    updateBill(selectedBill.id, {
      paidAmount: newPaidAmount, balanceAmount: newBalance,
      status: newBalance <= 0 ? 'paid' : 'partial',
      payments: [...selectedBill.payments, newPayment]
    });
    setSelectedBill(null);
    setPaymentAmount('');
    setShowOnlinePayment(false);
  };

  const handleOnlinePayment = async () => {
    if (!selectedBill) return;
    setProcessing(true);
    try {
      const result = await paymentService.initiatePayment(selectedGateway, selectedBill.balanceAmount, selectedBill.id, {
        name: selectedBill.patientName, email: 'patient@example.com', phone: '9876543210'
      });
      if (result.success) {
        // Simulate successful payment
        setTimeout(() => {
          const newPayment: Payment = { 
            id: `pm${Date.now()}`, 
            amount: selectedBill.balanceAmount, 
            method: 'upi', 
            date: new Date().toISOString().split('T')[0], 
            reference: result.paymentId,
            receivedBy: 'Online Payment' 
          };
          updateBill(selectedBill.id, {
            paidAmount: selectedBill.totalAmount, 
            balanceAmount: 0,
            status: 'paid',
            payments: [...selectedBill.payments, newPayment]
          });
          setSelectedBill(null);
          setShowOnlinePayment(false);
          setProcessing(false);
        }, 2000);
      }
    } catch {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">{isPatient ? 'My Bills' : 'Billing'}</h1>
          <p className="text-sm text-slate-500">{isPatient ? `${pending.length} pending bills` : `${filteredByRole.length} total bills`}</p>
        </div>
        {canCreate && !isPatient && <Button><Plus className="w-4 h-4" />New Bill</Button>}
      </div>

      {/* Stats - Different for patient */}
      {isPatient ? (
        <div className="grid grid-cols-3 gap-4">
          <Card className="text-center">
            <div className="text-2xl font-bold text-rose-600">₹{totalPending.toLocaleString()}</div>
            <p className="text-xs text-slate-500">Total Pending</p>
          </Card>
          <Card className="text-center">
            <div className="text-2xl font-bold text-blue-600">{pending.length}</div>
            <p className="text-xs text-slate-500">Pending Bills</p>
          </Card>
          <Card className="text-center">
            <div className="text-2xl font-bold text-emerald-600">{paid.length}</div>
            <p className="text-xs text-slate-500">Paid Bills</p>
          </Card>
        </div>
      ) : (
      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">₹{(todayCollection / 1000).toFixed(1)}K</div><p className="text-xs text-slate-500">Today's Collection</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-rose-600">₹{(totalPending / 1000).toFixed(1)}K</div><p className="text-xs text-slate-500">Pending Amount</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-blue-600">{pending.length}</div><p className="text-xs text-slate-500">Pending Bills</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-amber-600">{filteredByRole.filter(b => b.insuranceClaim).length}</div><p className="text-xs text-slate-500">Insurance Claims</p></Card>
      </div>
      )}

      <Card>
        <div className="flex items-center justify-between mb-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search bills..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Bill No</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Total</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Paid</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Balance</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedBills.map(bill => (
                <tr key={bill.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm font-mono text-slate-700">{bill.billNumber}</td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">{bill.patientName}</p>
                    <p className="text-xs text-slate-500">{bill.patientUHID}</p>
                  </td>
                  <td className="px-4 py-3"><Badge variant="info">{bill.billType}</Badge></td>
                  <td className="px-4 py-3 text-sm text-slate-600">{new Date(bill.billDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-800 text-right">₹{bill.totalAmount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-emerald-600 text-right">₹{bill.paidAmount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-rose-600 font-medium text-right">₹{bill.balanceAmount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Badge variant={bill.status === 'paid' ? 'success' : bill.status === 'partial' ? 'warning' : 'error'}>{bill.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500"><Eye className="w-4 h-4" /></button>
                      <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500"><Printer className="w-4 h-4" /></button>
                      {bill.balanceAmount > 0 && (isPatient ? (
                        <Button size="sm" onClick={() => navigate(`/billing/pay/${bill.id}`)}>
                          <IndianRupee className="w-3 h-3" />Pay Online
                        </Button>
                      ) : canUpdate && (
                        <Button size="sm" onClick={() => { setSelectedBill(bill); setPaymentAmount(bill.balanceAmount.toString()); }}>
                          <IndianRupee className="w-3 h-3" />Pay
                        </Button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredBills.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredBills.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      <Modal isOpen={!!selectedBill} onClose={() => { setSelectedBill(null); setShowOnlinePayment(false); }} title="Receive Payment" size="md">
        {selectedBill && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Bill Number:</span>
                <span className="text-sm font-medium text-slate-800">{selectedBill.billNumber}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Patient:</span>
                <span className="text-sm font-medium text-slate-800">{selectedBill.patientName}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-600">Total Amount:</span>
                <span className="text-sm font-medium text-slate-800">₹{selectedBill.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">Balance Due:</span>
                <span className="text-sm font-bold text-rose-600">₹{selectedBill.balanceAmount.toLocaleString()}</span>
              </div>
            </div>

            {!showOnlinePayment ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Payment Amount</label>
                  <input type="number" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['cash', 'card', 'upi', 'netbanking'] as const).map(method => (
                      <button key={method} onClick={() => setPaymentMethod(method)}
                        className={`p-3 rounded-lg border-2 text-center ${paymentMethod === method ? 'border-primary-500 bg-primary-50' : 'border-slate-200'}`}>
                        <div className={`w-8 h-8 ${gatewayConfig[method].color} rounded-lg flex items-center justify-center text-white mx-auto mb-1`}>
                          {gatewayConfig[method].icon}
                        </div>
                        <span className="text-xs capitalize">{method}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <button onClick={() => setShowOnlinePayment(true)} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                    Pay Online (Razorpay/PhonePe/GPay)
                  </button>
                  <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => setSelectedBill(null)}>Cancel</Button>
                    <Button onClick={handlePayment}>Receive Payment</Button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-2">Select Payment Gateway</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['razorpay', 'paytm', 'phonepe', 'gpay'] as PaymentGateway[]).map(gw => (
                      <button key={gw} onClick={() => setSelectedGateway(gw)}
                        className={`p-4 rounded-lg border-2 flex items-center gap-3 ${selectedGateway === gw ? 'border-primary-500 bg-primary-50' : 'border-slate-200'}`}>
                        <div className={`w-10 h-10 ${gatewayConfig[gw].color} rounded-lg flex items-center justify-center text-white`}>
                          {gatewayConfig[gw].icon}
                        </div>
                        <span className="font-medium text-slate-800">{gatewayConfig[gw].name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <button onClick={() => setShowOnlinePayment(false)} className="text-sm text-slate-600 hover:text-slate-700">
                    ← Back to Cash/Card
                  </button>
                  <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => { setSelectedBill(null); setShowOnlinePayment(false); }}>Cancel</Button>
                    <Button onClick={handleOnlinePayment} disabled={processing}>
                      {processing ? 'Processing...' : 'Initiate Payment'}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

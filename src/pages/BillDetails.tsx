import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, User, CreditCard, Calendar, Printer, Download, Plus,
  CheckCircle, Clock, AlertTriangle, Receipt, Banknote, Smartphone
} from 'lucide-react';
import { Button, Card, Badge, Modal, Input } from '../components/ui';
import { useData } from '../context/DataContext';

export const BillDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { bills, patients, updateBill } = useData();
  const printRef = useRef<HTMLDivElement>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi'>('cash');

  const bill = bills.find(b => b.id === id);
  const patient = bill ? patients.find(p => p.id === bill.patientId) : null;

  if (!bill || !patient) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Receipt className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Bill Not Found</h2>
        <Button onClick={() => navigate('/billing')} className="mt-4">Back to Billing</Button>
      </div>
    );
  }

  const handlePayment = () => {
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) return;
    
    const newPaidAmount = bill.paidAmount + amount;
    const newBalance = bill.totalAmount - newPaidAmount;
    const newStatus = newBalance <= 0 ? 'paid' : newPaidAmount > 0 ? 'partial' : 'pending';
    
    const newPayment = {
      id: `pay${Date.now()}`,
      amount,
      method: paymentMethod,
      date: new Date().toISOString().split('T')[0],
      receivedBy: 'Cashier'
    };
    
    updateBill(bill.id, {
      paidAmount: newPaidAmount,
      balanceAmount: Math.max(0, newBalance),
      status: newStatus as 'paid' | 'partial' | 'pending',
      payments: [...bill.payments, newPayment]
    });
    
    setShowPaymentModal(false);
    setPaymentAmount('');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${bill.billNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #0891B2; padding-bottom: 20px; margin-bottom: 20px; }
          .hospital-name { font-size: 24px; font-weight: bold; color: #0891B2; }
          .invoice-title { font-size: 18px; margin-top: 10px; }
          .section { margin-bottom: 20px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
          .label { color: #666; font-size: 12px; }
          .value { font-weight: 500; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #f5f5f5; }
          .total-row { font-weight: bold; background: #f0f9ff; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="hospital-name">Multispecialty Hospital</div>
          <div>123 Healthcare Avenue, Medical District</div>
          <div>Phone: +91 1234567890 | Email: billing@hospital.com</div>
          <div class="invoice-title">TAX INVOICE</div>
        </div>
        
        <div class="section">
          <div class="grid">
            <div>
              <p class="label">Bill To:</p>
              <p class="value">${patient.firstName} ${patient.lastName}</p>
              <p>${patient.address}, ${patient.city}</p>
              <p>Phone: ${patient.phone}</p>
            </div>
            <div style="text-align: right;">
              <p><span class="label">Invoice No:</span> <span class="value">${bill.billNumber}</span></p>
              <p><span class="label">Date:</span> ${new Date(bill.billDate).toLocaleDateString()}</p>
              <p><span class="label">UHID:</span> ${patient.uhid}</p>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${bill.items.map(item => `
              <tr>
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>₹${item.unitPrice.toLocaleString()}</td>
                <td>₹${item.totalPrice.toLocaleString()}</td>
              </tr>
            `).join('')}
            <tr>
              <td colspan="3" style="text-align: right;">Subtotal</td>
              <td>₹${bill.subtotal.toLocaleString()}</td>
            </tr>
            ${bill.discount > 0 ? `
            <tr>
              <td colspan="3" style="text-align: right;">Discount</td>
              <td>-₹${bill.discount.toLocaleString()}</td>
            </tr>
            ` : ''}
            <tr>
              <td colspan="3" style="text-align: right;">Tax (5%)</td>
              <td>₹${bill.tax.toLocaleString()}</td>
            </tr>
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">Total Amount</td>
              <td>₹${bill.totalAmount.toLocaleString()}</td>
            </tr>
            <tr>
              <td colspan="3" style="text-align: right;">Paid Amount</td>
              <td>₹${bill.paidAmount.toLocaleString()}</td>
            </tr>
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">Balance Due</td>
              <td>₹${bill.balanceAmount.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <p>Thank you for choosing Multispecialty Hospital</p>
          <p>This is a computer generated invoice</p>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/billing')} className="p-2 hover:bg-slate-100 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Invoice Details</h1>
            <p className="text-sm text-slate-500">{bill.billNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handlePrint}><Printer className="w-4 h-4" />Print</Button>
          <Button variant="secondary"><Download className="w-4 h-4" />Download PDF</Button>
          {bill.status !== 'paid' && (
            <Button onClick={() => setShowPaymentModal(true)}><CreditCard className="w-4 h-4" />Record Payment</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card ref={printRef}>
            <div className="flex items-center justify-between mb-6 pb-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-primary-600">Multispecialty Hospital</h2>
                <p className="text-sm text-slate-500">123 Healthcare Avenue, Medical District</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-800">{bill.billNumber}</p>
                <p className="text-sm text-slate-500">{new Date(bill.billDate).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-xs text-slate-500 mb-1">Bill To</p>
                <p className="font-semibold text-slate-800">{patient.firstName} {patient.lastName}</p>
                <p className="text-sm text-slate-600">{patient.uhid}</p>
                <p className="text-sm text-slate-600">{patient.phone}</p>
                <p className="text-sm text-slate-600">{patient.address}, {patient.city}</p>
              </div>
              <div className="text-right">
                <Badge variant={bill.status === 'paid' ? 'success' : bill.status === 'partial' ? 'warning' : 'error'} className="text-sm px-3 py-1">
                  {bill.status.toUpperCase()}
                </Badge>
                <p className="text-sm text-slate-500 mt-2">Due Date: {new Date(bill.dueDate).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 uppercase">Qty</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Unit Price</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bill.items.map(item => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-slate-800">{item.description}</p>
                        <p className="text-xs text-slate-500">{item.category}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700 text-center">{item.quantity}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 text-right">₹{item.unitPrice.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-800 text-right">₹{item.totalPrice.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="text-slate-700">₹{bill.subtotal.toLocaleString()}</span>
                  </div>
                  {bill.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Discount</span>
                      <span className="text-emerald-600">-₹{bill.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Tax (5%)</span>
                    <span className="text-slate-700">₹{bill.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span className="text-slate-800">Total</span>
                    <span className="text-slate-800">₹{bill.totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Paid</span>
                    <span className="text-emerald-600">₹{bill.paidAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span className="text-slate-800">Balance Due</span>
                    <span className={bill.balanceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}>₹{bill.balanceAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Payment Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-slate-400" />
                  <span className="text-sm text-slate-600">Total Amount</span>
                </div>
                <span className="font-semibold text-slate-800">₹{bill.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <span className="text-sm text-emerald-700">Paid</span>
                </div>
                <span className="font-semibold text-emerald-700">₹{bill.paidAmount.toLocaleString()}</span>
              </div>
              {bill.balanceAmount > 0 && (
                <div className="flex items-center justify-between p-3 bg-rose-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-500" />
                    <span className="text-sm text-rose-700">Balance</span>
                  </div>
                  <span className="font-semibold text-rose-700">₹{bill.balanceAmount.toLocaleString()}</span>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Payment History</h3>
            {bill.payments.length > 0 ? (
              <div className="space-y-3">
                {bill.payments.map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      {payment.method === 'cash' && <Banknote className="w-5 h-5 text-emerald-500" />}
                      {payment.method === 'card' && <CreditCard className="w-5 h-5 text-blue-500" />}
                      {payment.method === 'upi' && <Smartphone className="w-5 h-5 text-purple-500" />}
                      <div>
                        <p className="text-sm font-medium text-slate-800 capitalize">{payment.method}</p>
                        <p className="text-xs text-slate-500">{new Date(payment.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-emerald-600">₹{payment.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">No payments recorded</p>
            )}
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Record Payment" size="md">
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-500">Total Amount</span>
              <span className="font-medium">₹{bill.totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-500">Already Paid</span>
              <span className="font-medium text-emerald-600">₹{bill.paidAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Balance Due</span>
              <span className="text-rose-600">₹{bill.balanceAmount.toLocaleString()}</span>
            </div>
          </div>

          <Input 
            label="Payment Amount" 
            type="number" 
            value={paymentAmount} 
            onChange={e => setPaymentAmount(e.target.value)} 
            placeholder="Enter amount"
          />

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Payment Method</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`p-3 border rounded-lg flex flex-col items-center gap-2 transition-colors ${paymentMethod === 'cash' ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <Banknote className={`w-6 h-6 ${paymentMethod === 'cash' ? 'text-primary-600' : 'text-slate-400'}`} />
                <span className={`text-sm ${paymentMethod === 'cash' ? 'text-primary-600 font-medium' : 'text-slate-600'}`}>Cash</span>
              </button>
              <button
                onClick={() => setPaymentMethod('card')}
                className={`p-3 border rounded-lg flex flex-col items-center gap-2 transition-colors ${paymentMethod === 'card' ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <CreditCard className={`w-6 h-6 ${paymentMethod === 'card' ? 'text-primary-600' : 'text-slate-400'}`} />
                <span className={`text-sm ${paymentMethod === 'card' ? 'text-primary-600 font-medium' : 'text-slate-600'}`}>Card</span>
              </button>
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`p-3 border rounded-lg flex flex-col items-center gap-2 transition-colors ${paymentMethod === 'upi' ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <Smartphone className={`w-6 h-6 ${paymentMethod === 'upi' ? 'text-primary-600' : 'text-slate-400'}`} />
                <span className={`text-sm ${paymentMethod === 'upi' ? 'text-primary-600 font-medium' : 'text-slate-600'}`}>UPI</span>
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setPaymentAmount(bill.balanceAmount.toString())}>
              Pay Full Balance
            </Button>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>Cancel</Button>
          <Button onClick={handlePayment} disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}>
            Record Payment
          </Button>
        </div>
      </Modal>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { Pill, Search, AlertTriangle, Package, ShoppingCart, Plus, Minus } from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Input, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

export const Pharmacy: React.FC = () => {
  const { medicines, patients, updateMedicine } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('inventory');
  const [search, setSearch] = useState('');
  const [showDispenseModal, setShowDispenseModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [cart, setCart] = useState<{ medicineId: string; name: string; quantity: number; price: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'pharmacy', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'pharmacy', 'update') : false;

  const lowStock = medicines.filter(m => m.status === 'low-stock');
  const expiringSoon = medicines.filter(m => {
    const expiry = new Date(m.expiryDate);
    const today = new Date();
    const diff = (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 90 && diff > 0;
  });

  const filteredMedicines = useMemo(() => {
    return medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.genericName.toLowerCase().includes(search.toLowerCase()));
  }, [medicines, search]);

  const tabs = [
    { id: 'inventory', label: 'Inventory', count: medicines.length },
    { id: 'low-stock', label: 'Low Stock', count: lowStock.length },
    { id: 'expiring', label: 'Expiring Soon', count: expiringSoon.length },
  ];

  const displayMedicines = activeTab === 'inventory' ? filteredMedicines : activeTab === 'low-stock' ? lowStock : expiringSoon;
  
  const totalPages = Math.ceil(displayMedicines.length / itemsPerPage);
  const paginatedMedicines = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return displayMedicines.slice(start, start + itemsPerPage);
  }, [displayMedicines, currentPage, itemsPerPage]);

  const addToCart = (medicine: typeof medicines[0]) => {
    const existing = cart.find(c => c.medicineId === medicine.id);
    if (existing) {
      setCart(cart.map(c => c.medicineId === medicine.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { medicineId: medicine.id, name: medicine.name, quantity: 1, price: medicine.sellingPrice }]);
    }
  };

  const removeFromCart = (medicineId: string) => {
    const existing = cart.find(c => c.medicineId === medicineId);
    if (existing && existing.quantity > 1) {
      setCart(cart.map(c => c.medicineId === medicineId ? { ...c, quantity: c.quantity - 1 } : c));
    } else {
      setCart(cart.filter(c => c.medicineId !== medicineId));
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleDispense = () => {
    cart.forEach(item => {
      const medicine = medicines.find(m => m.id === item.medicineId);
      if (medicine) {
        const newQty = medicine.quantity - item.quantity;
        updateMedicine(medicine.id, { quantity: newQty, status: newQty <= medicine.minQuantity ? 'low-stock' : 'in-stock' });
      }
    });
    setCart([]);
    setSelectedPatient('');
    setShowDispenseModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Pharmacy</h1>
          <p className="text-sm text-slate-500">{medicines.length} medicines in inventory</p>
        </div>
        <div className="flex gap-2">
          {canUpdate && <Button variant="secondary" onClick={() => setShowDispenseModal(true)}><ShoppingCart className="w-4 h-4" />Dispense ({cart.length})</Button>}
          {canCreate && <Button><Plus className="w-4 h-4" />Add Medicine</Button>}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">{medicines.filter(m => m.status === 'in-stock').length}</div><p className="text-xs text-slate-500">In Stock</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-amber-600">{lowStock.length}</div><p className="text-xs text-slate-500">Low Stock</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-rose-600">{medicines.filter(m => m.status === 'out-of-stock').length}</div><p className="text-xs text-slate-500">Out of Stock</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-purple-600">{expiringSoon.length}</div><p className="text-xs text-slate-500">Expiring Soon</p></Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search medicines..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Medicine</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Stock</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Expiry</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedMedicines.map(med => (
                <tr key={med.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">{med.name}</p>
                    <p className="text-xs text-slate-500">{med.genericName}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 capitalize">{med.category}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{med.quantity} / {med.minQuantity}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">₹{med.sellingPrice}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{new Date(med.expiryDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <Badge variant={med.status === 'in-stock' ? 'success' : med.status === 'low-stock' ? 'warning' : 'error'}>{med.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {canUpdate && (
                      <Button size="sm" variant="secondary" onClick={() => addToCart(med)} disabled={med.quantity === 0}>
                        <Plus className="w-3 h-3" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {displayMedicines.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={displayMedicines.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      <Modal isOpen={showDispenseModal} onClose={() => setShowDispenseModal(false)} title="Dispense Medicines" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient</label>
            <select value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              <option value="">Select Patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.uhid})</option>)}
            </select>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Medicine</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">Qty</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">Price</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.map(item => (
                  <tr key={item.medicineId}>
                    <td className="px-4 py-2 text-sm text-slate-700">{item.name}</td>
                    <td className="px-4 py-2">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => removeFromCart(item.medicineId)} className="p-1 hover:bg-slate-100 rounded"><Minus className="w-3 h-3" /></button>
                        <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                        <button onClick={() => addToCart(medicines.find(m => m.id === item.medicineId)!)} className="p-1 hover:bg-slate-100 rounded"><Plus className="w-3 h-3" /></button>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-700 text-right">₹{item.price}</td>
                    <td className="px-4 py-2 text-sm font-medium text-slate-800 text-right">₹{item.price * item.quantity}</td>
                  </tr>
                ))}
                {cart.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">No items in cart</td></tr>}
              </tbody>
              {cart.length > 0 && (
                <tfoot className="bg-slate-50">
                  <tr>
                    <td colSpan={3} className="px-4 py-2 text-sm font-medium text-slate-700 text-right">Total Amount:</td>
                    <td className="px-4 py-2 text-lg font-bold text-primary-600 text-right">₹{totalAmount}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowDispenseModal(false)}>Cancel</Button>
            <Button onClick={handleDispense} disabled={cart.length === 0 || !selectedPatient}>Dispense & Bill</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

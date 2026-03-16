import React, { useState, useMemo } from 'react';
import { Package, Search, Plus, AlertTriangle, Edit, Trash2, FlaskConical, Pill } from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Input, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

export const Inventory: React.FC = () => {
  const { inventory, updateInventory } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'inventory', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'inventory', 'update') : false;

  // Role-based inventory filtering
  const roleBasedInventory = useMemo(() => {
    if (user?.role === 'lab_technician') {
      // Lab technicians only see lab-reagent and consumable items used in lab
      return inventory.filter(i => i.category === 'lab-reagent' || (i.category === 'consumable' && i.name.toLowerCase().includes('tube')));
    }
    if (user?.role === 'pharmacist') {
      // Pharmacists see medicine and related items
      return inventory.filter(i => i.category === 'medicine' || i.category === 'consumable');
    }
    // Admin and others see all
    return inventory;
  }, [inventory, user?.role]);

  const lowStock = roleBasedInventory.filter(i => i.status === 'low-stock');
  const outOfStock = roleBasedInventory.filter(i => i.status === 'out-of-stock');

  const filteredInventory = useMemo(() => {
    let list = roleBasedInventory;
    if (activeTab === 'low-stock') list = lowStock;
    else if (activeTab === 'out-of-stock') list = outOfStock;
    if (categoryFilter !== 'all') list = list.filter(i => i.category === categoryFilter);
    return list.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.sku.toLowerCase().includes(search.toLowerCase()));
  }, [roleBasedInventory, activeTab, search, categoryFilter, lowStock, outOfStock]);

  const totalPages = Math.ceil(filteredInventory.length / itemsPerPage);
  const paginatedInventory = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredInventory.slice(start, start + itemsPerPage);
  }, [filteredInventory, currentPage, itemsPerPage]);

  const tabs = [
    { id: 'all', label: 'All Items', count: roleBasedInventory.length },
    { id: 'low-stock', label: 'Low Stock', count: lowStock.length },
    { id: 'out-of-stock', label: 'Out of Stock', count: outOfStock.length },
  ];

  // Role-based categories
  const getCategories = () => {
    if (user?.role === 'lab_technician') {
      return ['all', 'lab-reagent', 'consumable'];
    }
    if (user?.role === 'pharmacist') {
      return ['all', 'medicine', 'consumable'];
    }
    return ['all', 'medicine', 'consumable', 'equipment', 'surgical', 'lab-reagent', 'office'];
  };
  const categories = getCategories();

  // Role-based page title and icon
  const getPageInfo = () => {
    if (user?.role === 'lab_technician') {
      return { title: 'Lab Inventory', subtitle: 'Lab reagents and supplies', icon: FlaskConical };
    }
    if (user?.role === 'pharmacist') {
      return { title: 'Pharmacy Inventory', subtitle: 'Medicines and supplies', icon: Pill };
    }
    return { title: 'Inventory Management', subtitle: `${roleBasedInventory.length} items in inventory`, icon: Package };
  };
  const pageInfo = getPageInfo();

  const handleRestock = (id: string, quantity: number) => {
    const item = inventory.find(i => i.id === id);
    if (item) {
      const newQty = item.quantity + quantity;
      updateInventory(id, { quantity: newQty, status: newQty > item.minQuantity ? 'in-stock' : 'low-stock', lastRestocked: new Date().toISOString().split('T')[0] });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${user?.role === 'lab_technician' ? 'bg-emerald-100' : user?.role === 'pharmacist' ? 'bg-blue-100' : 'bg-slate-100'}`}>
            <pageInfo.icon className={`w-5 h-5 ${user?.role === 'lab_technician' ? 'text-emerald-600' : user?.role === 'pharmacist' ? 'text-blue-600' : 'text-slate-600'}`} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{pageInfo.title}</h1>
            <p className="text-sm text-slate-500">{pageInfo.subtitle}</p>
          </div>
        </div>
        {canCreate && <Button onClick={() => setShowAddModal(true)}><Plus className="w-4 h-4" />Add Item</Button>}
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">{roleBasedInventory.filter(i => i.status === 'in-stock').length}</div><p className="text-xs text-slate-500">In Stock</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-amber-600">{lowStock.length}</div><p className="text-xs text-slate-500">Low Stock</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-rose-600">{outOfStock.length}</div><p className="text-xs text-slate-500">Out of Stock</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-blue-600">₹{(roleBasedInventory.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0) / 100000).toFixed(1)}L</div><p className="text-xs text-slate-500">Total Value</p></Card>
      </div>

      <Card>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />
          <div className="flex items-center gap-3">
            <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
              {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Item</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">SKU</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Stock</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Unit Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedInventory.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                    {item.manufacturer && <p className="text-xs text-slate-500">{item.manufacturer}</p>}
                  </td>
                  <td className="px-4 py-3 text-sm font-mono text-slate-600">{item.sku}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 capitalize">{item.category}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${item.quantity <= item.minQuantity ? 'text-rose-600' : 'text-slate-700'}`}>{item.quantity}</span>
                      <span className="text-xs text-slate-400">/ {item.minQuantity} min</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">₹{item.unitPrice}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{item.location}</td>
                  <td className="px-4 py-3">
                    <Badge variant={item.status === 'in-stock' ? 'success' : item.status === 'low-stock' ? 'warning' : 'error'}>{item.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {canUpdate && <Button size="sm" variant="secondary" onClick={() => handleRestock(item.id, 50)}>Restock</Button>}
                      {canUpdate && <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500"><Edit className="w-4 h-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredInventory.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredInventory.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Inventory Item" size="lg">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Item Name" placeholder="Enter item name" />
          <Input label="SKU" placeholder="Enter SKU" />
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              {categories.filter(c => c !== 'all').map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
          </div>
          <Input label="Manufacturer" placeholder="Enter manufacturer" />
          <Input label="Quantity" type="number" placeholder="0" />
          <Input label="Min Quantity" type="number" placeholder="0" />
          <Input label="Unit Price" type="number" placeholder="0" />
          <Input label="Location" placeholder="Storage location" />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
          <Button onClick={() => setShowAddModal(false)}>Add Item</Button>
        </div>
      </Modal>
    </div>
  );
};

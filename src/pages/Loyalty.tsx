import React, { useState, useMemo } from 'react';
import {
  Star, Gift, Users, TrendingUp, Search, Award, Crown, Gem,
  ArrowUpRight, ArrowDownRight, Clock, CheckCircle2, Plus
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal } from '../components/ui';
import { LoyaltyProgram, LoyaltyTransaction, LoyaltyReward } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Mock data
const mockMembers: LoyaltyProgram[] = [
  { id: 'l1', patientId: 'p1', patientName: 'Rajesh Kumar', tier: 'gold', totalPoints: 12500, availablePoints: 8500, redeemedPoints: 4000, lifetimeSpend: 125000, enrolledDate: '2023-01-15' },
  { id: 'l2', patientId: 'p2', patientName: 'Priya Sharma', tier: 'platinum', totalPoints: 35000, availablePoints: 28000, redeemedPoints: 7000, lifetimeSpend: 350000, enrolledDate: '2022-06-20' },
  { id: 'l3', patientId: 'p3', patientName: 'Amit Patel', tier: 'silver', totalPoints: 5500, availablePoints: 4200, redeemedPoints: 1300, lifetimeSpend: 55000, enrolledDate: '2023-08-10' },
  { id: 'l4', patientId: 'p4', patientName: 'Sunita Devi', tier: 'bronze', totalPoints: 1500, availablePoints: 1500, redeemedPoints: 0, lifetimeSpend: 15000, enrolledDate: '2024-01-05' },
  { id: 'l5', patientId: 'p5', patientName: 'Vikram Singh', tier: 'gold', totalPoints: 18000, availablePoints: 12000, redeemedPoints: 6000, lifetimeSpend: 180000, enrolledDate: '2022-11-30' },
];

const mockTransactions: LoyaltyTransaction[] = [
  { id: 't1', loyaltyId: 'l1', patientId: 'p1', type: 'earn', points: 550, description: 'OPD Visit - Cardiology', referenceId: 'b1', referenceType: 'bill', createdAt: '2024-01-15T10:30:00' },
  { id: 't2', loyaltyId: 'l2', patientId: 'p2', type: 'redeem', points: 2000, description: 'Redeemed for Lab Test Discount', createdAt: '2024-01-14T14:20:00' },
  { id: 't3', loyaltyId: 'l1', patientId: 'p1', type: 'bonus', points: 500, description: 'Birthday Bonus', createdAt: '2024-01-13T00:00:00' },
  { id: 't4', loyaltyId: 'l3', patientId: 'p3', type: 'earn', points: 1200, description: 'Health Package - Full Body Checkup', referenceId: 'b2', referenceType: 'bill', createdAt: '2024-01-12T11:00:00' },
  { id: 't5', loyaltyId: 'l5', patientId: 'p5', type: 'earn', points: 2500, description: 'IPD Admission', referenceId: 'b3', referenceType: 'bill', createdAt: '2024-01-11T09:30:00' },
];

const mockRewards: LoyaltyReward[] = [
  { id: 'r1', name: '10% Off on Lab Tests', description: 'Get 10% discount on any lab test', pointsRequired: 1000, rewardType: 'discount', discountPercent: 10, discountMaxAmount: 500, isActive: true, validFrom: '2024-01-01', validTo: '2024-12-31', termsConditions: 'Valid on all lab tests. Cannot be combined with other offers.' },
  { id: 'r2', name: 'Free Health Checkup', description: 'Basic health checkup package free', pointsRequired: 5000, rewardType: 'free-service', freeServiceId: 'hp1', isActive: true, validFrom: '2024-01-01', validTo: '2024-12-31', termsConditions: 'Includes 15 basic tests. Appointment required.' },
  { id: 'r3', name: '₹500 Off on Consultation', description: 'Flat ₹500 off on specialist consultation', pointsRequired: 2000, rewardType: 'discount', discountPercent: 100, discountMaxAmount: 500, isActive: true, validFrom: '2024-01-01', validTo: '2024-12-31', termsConditions: 'Valid on specialist consultations only.' },
  { id: 'r4', name: 'Priority Appointment', description: 'Skip the queue with priority booking', pointsRequired: 500, rewardType: 'upgrade', isActive: true, validFrom: '2024-01-01', validTo: '2024-12-31', termsConditions: 'Subject to doctor availability.' },
];

const tierConfig = {
  bronze: { color: 'bg-amber-600', icon: <Award className="w-5 h-5" />, minSpend: 0, pointsMultiplier: 1 },
  silver: { color: 'bg-slate-400', icon: <Award className="w-5 h-5" />, minSpend: 25000, pointsMultiplier: 1.25 },
  gold: { color: 'bg-amber-400', icon: <Crown className="w-5 h-5" />, minSpend: 100000, pointsMultiplier: 1.5 },
  platinum: { color: 'bg-slate-700', icon: <Gem className="w-5 h-5" />, minSpend: 250000, pointsMultiplier: 2 },
};

export const Loyalty: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('members');
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [members] = useState<LoyaltyProgram[]>(mockMembers);
  const [transactions] = useState<LoyaltyTransaction[]>(mockTransactions);
  const [rewards] = useState<LoyaltyReward[]>(mockRewards);
  const [selectedMember, setSelectedMember] = useState<LoyaltyProgram | null>(null);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'loyalty', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'loyalty', 'update') : false;

  const stats = useMemo(() => ({
    totalMembers: members.length,
    totalPoints: members.reduce((sum, m) => sum + m.totalPoints, 0),
    activePoints: members.reduce((sum, m) => sum + m.availablePoints, 0),
    redeemedPoints: members.reduce((sum, m) => sum + m.redeemedPoints, 0),
    platinum: members.filter(m => m.tier === 'platinum').length,
    gold: members.filter(m => m.tier === 'gold').length,
    silver: members.filter(m => m.tier === 'silver').length,
    bronze: members.filter(m => m.tier === 'bronze').length,
  }), [members]);

  const filteredMembers = useMemo(() => {
    let list = members;
    if (tierFilter !== 'all') list = list.filter(m => m.tier === tierFilter);
    if (search) list = list.filter(m => m.patientName.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [members, tierFilter, search]);

  const tabs = [
    { id: 'members', label: 'Members' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'rewards', label: 'Rewards Catalog' },
    { id: 'settings', label: 'Program Settings' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Loyalty Program</h1>
          <p className="text-sm text-slate-500">Manage patient rewards and loyalty tiers</p>
        </div>
        {canCreate && <Button><Plus className="w-4 h-4" />Add Reward</Button>}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center">
          <div className="text-2xl font-bold text-slate-700">{stats.totalMembers}</div>
          <p className="text-xs text-slate-500">Total Members</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-amber-500">{(stats.totalPoints / 1000).toFixed(1)}K</div>
          <p className="text-xs text-slate-500">Total Points Earned</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-emerald-600">{(stats.activePoints / 1000).toFixed(1)}K</div>
          <p className="text-xs text-slate-500">Active Points</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-purple-600">{(stats.redeemedPoints / 1000).toFixed(1)}K</div>
          <p className="text-xs text-slate-500">Redeemed Points</p>
        </Card>
      </div>

      {/* Tier Distribution */}
      <div className="grid grid-cols-4 gap-4">
        {(['platinum', 'gold', 'silver', 'bronze'] as const).map(tier => (
          <Card key={tier} className="flex items-center gap-4">
            <div className={`w-12 h-12 ${tierConfig[tier].color} rounded-xl flex items-center justify-center text-white`}>
              {tierConfig[tier].icon}
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800">{stats[tier]}</p>
              <p className="text-xs text-slate-500 capitalize">{tier} Members</p>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4 gap-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          {activeTab === 'members' && (
            <div className="flex items-center gap-3">
              <select value={tierFilter} onChange={e => setTierFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
                <option value="all">All Tiers</option>
                <option value="platinum">Platinum</option>
                <option value="gold">Gold</option>
                <option value="silver">Silver</option>
                <option value="bronze">Bronze</option>
              </select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
              </div>
            </div>
          )}
        </div>

        {activeTab === 'members' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Member</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tier</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Total Points</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Available</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Redeemed</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Lifetime Spend</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Enrolled</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map(member => (
                  <tr key={member.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-800">{member.patientName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 ${tierConfig[member.tier].color} rounded flex items-center justify-center text-white`}>
                          {React.cloneElement(tierConfig[member.tier].icon as React.ReactElement, { className: 'w-3 h-3' })}
                        </div>
                        <span className="text-sm capitalize text-slate-700">{member.tier}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-800 text-right font-medium">{member.totalPoints.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-emerald-600 text-right">{member.availablePoints.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-purple-600 text-right">{member.redeemedPoints.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-slate-600 text-right">₹{member.lifetimeSpend.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{new Date(member.enrolledDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="secondary" onClick={() => setSelectedMember(member)}>View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="space-y-3">
            {transactions.map(txn => (
              <div key={txn.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${txn.type === 'earn' || txn.type === 'bonus' ? 'bg-emerald-100 text-emerald-600' : txn.type === 'redeem' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'}`}>
                    {txn.type === 'earn' && <ArrowUpRight className="w-5 h-5" />}
                    {txn.type === 'redeem' && <ArrowDownRight className="w-5 h-5" />}
                    {txn.type === 'bonus' && <Gift className="w-5 h-5" />}
                    {txn.type === 'expire' && <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{txn.description}</p>
                    <p className="text-xs text-slate-500">{new Date(txn.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className={`text-lg font-bold ${txn.type === 'earn' || txn.type === 'bonus' ? 'text-emerald-600' : 'text-purple-600'}`}>
                  {txn.type === 'earn' || txn.type === 'bonus' ? '+' : '-'}{txn.points}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'rewards' && (
          <div className="grid grid-cols-2 gap-4">
            {rewards.map(reward => (
              <div key={reward.id} className="p-4 border border-slate-200 rounded-lg hover:border-primary-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                      <Gift className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{reward.name}</p>
                      <p className="text-xs text-slate-500">{reward.description}</p>
                    </div>
                  </div>
                  <Badge variant={reward.isActive ? 'success' : 'default'}>{reward.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="font-bold text-slate-800">{reward.pointsRequired.toLocaleString()}</span>
                    <span className="text-sm text-slate-500">points</span>
                  </div>
                  <Badge variant="info">{reward.rewardType}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-slate-800 mb-4">Tier Configuration</h3>
              <div className="grid grid-cols-4 gap-4">
                {(['bronze', 'silver', 'gold', 'platinum'] as const).map(tier => (
                  <div key={tier} className="p-4 border border-slate-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-8 h-8 ${tierConfig[tier].color} rounded-lg flex items-center justify-center text-white`}>
                        {tierConfig[tier].icon}
                      </div>
                      <span className="font-medium capitalize text-slate-800">{tier}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Min Spend:</span>
                        <span className="text-slate-700">₹{tierConfig[tier].minSpend.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Points Multiplier:</span>
                        <span className="text-slate-700">{tierConfig[tier].pointsMultiplier}x</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 mb-4">Points Earning Rules</h3>
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div><span className="text-slate-500">OPD Visit:</span> <span className="font-medium">1 point per ₹10</span></div>
                  <div><span className="text-slate-500">IPD Admission:</span> <span className="font-medium">1 point per ₹10</span></div>
                  <div><span className="text-slate-500">Lab Tests:</span> <span className="font-medium">1 point per ₹10</span></div>
                  <div><span className="text-slate-500">Pharmacy:</span> <span className="font-medium">1 point per ₹20</span></div>
                  <div><span className="text-slate-500">Referral Bonus:</span> <span className="font-medium">500 points</span></div>
                  <div><span className="text-slate-500">Birthday Bonus:</span> <span className="font-medium">500 points</span></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Member Details Modal */}
      <Modal isOpen={!!selectedMember} onClose={() => setSelectedMember(null)} title="Member Details" size="md">
        {selectedMember && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${tierConfig[selectedMember.tier].color} rounded-xl flex items-center justify-center text-white`}>
                {tierConfig[selectedMember.tier].icon}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">{selectedMember.patientName}</p>
                <p className="text-sm text-slate-500 capitalize">{selectedMember.tier} Member</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-emerald-600">{selectedMember.availablePoints.toLocaleString()}</p>
                <p className="text-xs text-slate-500">Available Points</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg text-center">
                <p className="text-2xl font-bold text-slate-700">₹{selectedMember.lifetimeSpend.toLocaleString()}</p>
                <p className="text-xs text-slate-500">Lifetime Spend</p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedMember(null)}>Close</Button>
              {canUpdate && <Button><Gift className="w-4 h-4" />Award Points</Button>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

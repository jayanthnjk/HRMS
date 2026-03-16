import React, { useState } from 'react';
import { 
  Lock, Shield, Globe, Moon, Sun, Monitor, Palette, 
  Save, Eye, EyeOff, Smartphone, Mail, MessageSquare, AlertTriangle,
  CheckCircle2, Clock
} from 'lucide-react';
import { Card, Button, Input, Tabs } from '../components/ui';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('notifications');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const tabs = [
    { id: 'notifications', label: 'Notifications' },
    { id: 'security', label: 'Security' },
    { id: 'appearance', label: 'Appearance' },
    { id: 'privacy', label: 'Privacy' },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500">Manage your account preferences and settings</p>
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500" /> Email Notifications
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'New appointments', desc: 'Get notified when new appointments are booked', default: true },
                  { label: 'Appointment reminders', desc: 'Receive reminders before scheduled appointments', default: true },
                  { label: 'Emergency alerts', desc: 'Receive alerts for emergency cases', default: true },
                  { label: 'Lab results ready', desc: 'Get notified when lab results are available', default: true },
                  { label: 'System updates', desc: 'Receive updates about system maintenance', default: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={item.default} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-cyan-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-slate-500" /> Push Notifications
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Mobile push notifications', desc: 'Receive push notifications on your mobile device', default: true },
                  { label: 'Desktop notifications', desc: 'Show notifications on your desktop browser', default: true },
                  { label: 'Sound alerts', desc: 'Play sound for important notifications', default: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={item.default} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-cyan-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button><Save className="w-4 h-4" /> Save Preferences</Button>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" /> Change Password
              </h3>
              <div className="max-w-md space-y-4">
                <div className="relative">
                  <Input label="Current Password" type={showCurrentPassword ? 'text' : 'password'} />
                  <button 
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-9 text-slate-400 hover:text-slate-600"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <Input label="New Password" type={showNewPassword ? 'text' : 'password'} />
                  <button 
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-9 text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <Input label="Confirm New Password" type="password" />
                <Button>Update Password</Button>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-500" /> Two-Factor Authentication
              </h3>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-700">Enable 2FA</p>
                  <p className="text-xs text-slate-400">Add an extra layer of security to your account</p>
                </div>
                <Button variant="secondary">Enable</Button>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-slate-500" /> Active Sessions
              </h3>
              <div className="space-y-3">
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-700">Current Session</p>
                      <p className="text-xs text-slate-500">Windows • Chrome • Mumbai, India</p>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Active Now
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-700">Mobile App</p>
                      <p className="text-xs text-slate-500">iOS • MediCare App • Last active 2 hours ago</p>
                    </div>
                    <Button variant="secondary" size="sm">Revoke</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Palette className="w-4 h-4 text-slate-500" /> Theme
              </h3>
              <div className="grid grid-cols-3 gap-4 max-w-md">
                {[
                  { id: 'light', label: 'Light', icon: Sun, active: true },
                  { id: 'dark', label: 'Dark', icon: Moon, active: false },
                  { id: 'system', label: 'System', icon: Monitor, active: false },
                ].map((theme) => (
                  <button
                    key={theme.id}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      theme.active 
                        ? 'border-cyan-500 bg-cyan-50' 
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <theme.icon className={`w-6 h-6 mx-auto mb-2 ${theme.active ? 'text-cyan-600' : 'text-slate-400'}`} />
                    <p className={`text-sm font-medium ${theme.active ? 'text-cyan-700' : 'text-slate-600'}`}>{theme.label}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-500" /> Language & Region
              </h3>
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Language</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500">
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Marathi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Time Zone</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500">
                    <option>IST (UTC+5:30)</option>
                    <option>UTC</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" /> Date & Time Format
              </h3>
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Date Format</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500">
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Time Format</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500">
                    <option>12 Hour</option>
                    <option>24 Hour</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button><Save className="w-4 h-4" /> Save Preferences</Button>
            </div>
          </div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Eye className="w-4 h-4 text-slate-500" /> Profile Visibility
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Show my profile to other staff', desc: 'Allow other hospital staff to view your profile', default: true },
                  { label: 'Show online status', desc: 'Let others see when you are online', default: true },
                  { label: 'Show activity status', desc: 'Display your recent activity to colleagues', default: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={item.default} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-cyan-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-slate-500" /> Communication Preferences
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Allow direct messages', desc: 'Let other staff send you direct messages', default: true },
                  { label: 'Marketing communications', desc: 'Receive promotional emails and updates', default: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={item.default} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:ring-2 peer-focus:ring-cyan-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-4 h-4" /> Danger Zone
              </h3>
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-rose-700">Delete Account</p>
                    <p className="text-xs text-rose-500">Permanently delete your account and all data</p>
                  </div>
                  <Button variant="secondary" className="!text-rose-600 !border-rose-200 hover:!bg-rose-100">Delete Account</Button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button><Save className="w-4 h-4" /> Save Preferences</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

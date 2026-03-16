import React, { useState, useMemo } from 'react';
import {
  MessageSquare, Mail, Phone, Send, Search, CheckCircle2, Clock, XCircle,
  FileText, Users, Bell, Settings, Plus, Eye, RefreshCw
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal } from '../components/ui';
import { useData } from '../context/DataContext';
import { CommunicationLog, CommunicationType, CommunicationTemplate } from '../types';
import { communicationService, defaultTemplates } from '../services/communication';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// WhatsApp icon component
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// Mock communication logs
const mockLogs: CommunicationLog[] = [
  { id: 'c1', type: 'whatsapp', recipientId: 'p1', recipientName: 'Rajesh Kumar', recipientContact: '+919876543210', message: 'Appointment confirmed for tomorrow at 10:00 AM', status: 'delivered', sentAt: '2024-01-15T10:30:00', deliveredAt: '2024-01-15T10:30:05' },
  { id: 'c2', type: 'sms', recipientId: 'p2', recipientName: 'Priya Sharma', recipientContact: '+919876543211', message: 'Your lab report is ready for collection', status: 'delivered', sentAt: '2024-01-15T11:00:00', deliveredAt: '2024-01-15T11:00:02' },
  { id: 'c3', type: 'email', recipientId: 'p3', recipientName: 'Amit Patel', recipientContact: 'amit@email.com', subject: 'Prescription from Dr. Sharma', message: 'Please find attached your prescription', status: 'sent', sentAt: '2024-01-15T14:20:00' },
  { id: 'c4', type: 'whatsapp', recipientId: 'p4', recipientName: 'Sunita Devi', recipientContact: '+919876543212', message: 'Payment of ₹5,500 received. Thank you!', status: 'read', sentAt: '2024-01-15T09:15:00', deliveredAt: '2024-01-15T09:15:03', readAt: '2024-01-15T09:20:00' },
  { id: 'c5', type: 'sms', recipientId: 'p5', recipientName: 'Vikram Singh', recipientContact: '+919876543213', message: 'Reminder: Follow-up appointment tomorrow', status: 'failed', sentAt: '2024-01-14T16:45:00', failureReason: 'Invalid phone number' },
];

const typeIcons: Record<CommunicationType, React.ReactNode> = {
  sms: <Phone className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  whatsapp: <WhatsAppIcon className="w-4 h-4" />,
  push: <Bell className="w-4 h-4" />,
};

const typeColors: Record<CommunicationType, string> = {
  sms: 'bg-blue-500',
  email: 'bg-rose-500',
  whatsapp: 'bg-green-500',
  push: 'bg-purple-500',
};

export const Communications: React.FC = () => {
  const { patients, appointments } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('logs');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<CommunicationType | 'all'>('all');
  const [logs] = useState<CommunicationLog[]>(mockLogs);
  const [templates] = useState<CommunicationTemplate[]>(defaultTemplates);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<CommunicationTemplate | null>(null);
  
  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'communications', 'create') : false;
  
  // Compose form state
  const [composeType, setComposeType] = useState<CommunicationType>('whatsapp');
  const [composeRecipient, setComposeRecipient] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeMessage, setComposeMessage] = useState('');
  const [sending, setSending] = useState(false);

  const stats = useMemo(() => ({
    total: logs.length,
    delivered: logs.filter(l => l.status === 'delivered' || l.status === 'read').length,
    pending: logs.filter(l => l.status === 'pending' || l.status === 'sent').length,
    failed: logs.filter(l => l.status === 'failed').length,
  }), [logs]);

  const filteredLogs = useMemo(() => {
    let list = logs;
    if (typeFilter !== 'all') list = list.filter(l => l.type === typeFilter);
    if (search) list = list.filter(l => l.recipientName.toLowerCase().includes(search.toLowerCase()) || l.message.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [logs, typeFilter, search]);

  const tabs = [
    { id: 'logs', label: 'Message Logs' },
    { id: 'templates', label: 'Templates' },
    { id: 'bulk', label: 'Bulk Send' },
  ];

  const handleSend = async () => {
    setSending(true);
    try {
      await communicationService.send(composeType, 
        { name: composeRecipient, phone: composeRecipient, email: composeRecipient },
        { subject: composeSubject, message: composeMessage }
      );
      setShowComposeModal(false);
      setComposeRecipient('');
      setComposeSubject('');
      setComposeMessage('');
    } catch (error) {
      console.error('Send failed:', error);
    }
    setSending(false);
  };

  const handleUseTemplate = (template: CommunicationTemplate) => {
    setComposeType(template.type);
    setComposeSubject(template.subject || '');
    setComposeMessage(template.content);
    setSelectedTemplate(null);
    setShowTemplateModal(false);
    setShowComposeModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Communications</h1>
          <p className="text-sm text-slate-500">SMS, Email & WhatsApp notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowTemplateModal(true)}>
            <FileText className="w-4 h-4" />Templates
          </Button>
          {canCreate && (
            <Button onClick={() => setShowComposeModal(true)}>
              <Plus className="w-4 h-4" />New Message
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center">
          <div className="text-2xl font-bold text-slate-700">{stats.total}</div>
          <p className="text-xs text-slate-500">Total Sent</p>
        </Card>
        <Card className="text-center">
          <div className="text-2xl font-bold text-emerald-600">{stats.delivered}</div>
          <p className="text-xs text-slate-500">Delivered</p>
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

      {/* Channel Stats */}
      <div className="grid grid-cols-3 gap-4">
        {(['sms', 'email', 'whatsapp'] as CommunicationType[]).map(type => (
          <Card key={type} className="flex items-center gap-4">
            <div className={`w-12 h-12 ${typeColors[type]} rounded-xl flex items-center justify-center text-white`}>
              {typeIcons[type]}
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800">{logs.filter(l => l.type === type).length}</p>
              <p className="text-xs text-slate-500 capitalize">{type} Messages</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-sm text-emerald-600">{logs.filter(l => l.type === type && (l.status === 'delivered' || l.status === 'read')).length} delivered</p>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4 gap-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          {activeTab === 'logs' && (
            <div className="flex items-center gap-3">
              <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as CommunicationType | 'all')}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
                <option value="all">All Channels</option>
                <option value="sms">SMS</option>
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
              </div>
            </div>
          )}
        </div>

        {activeTab === 'logs' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Channel</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Recipient</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Message</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sent At</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 ${typeColors[log.type]} rounded-lg flex items-center justify-center text-white`}>
                          {typeIcons[log.type]}
                        </div>
                        <span className="text-sm capitalize text-slate-700">{log.type}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-slate-800">{log.recipientName}</p>
                      <p className="text-xs text-slate-500">{log.recipientContact}</p>
                    </td>
                    <td className="px-4 py-3">
                      {log.subject && <p className="text-xs font-medium text-slate-700 mb-1">{log.subject}</p>}
                      <p className="text-sm text-slate-600 truncate max-w-xs">{log.message}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={log.status === 'delivered' || log.status === 'read' ? 'success' : log.status === 'failed' ? 'error' : 'warning'}>
                        {log.status === 'delivered' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                        {log.status === 'read' && <Eye className="w-3 h-3 mr-1" />}
                        {log.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {log.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                        {log.status}
                      </Badge>
                      {log.failureReason && <p className="text-xs text-rose-500 mt-1">{log.failureReason}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {log.sentAt ? new Date(log.sentAt).toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {log.status === 'failed' && (
                          <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500" title="Retry">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                        <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500" title="View Details">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="grid grid-cols-2 gap-4">
            {templates.map(template => (
              <div key={template.id} className="p-4 border border-slate-200 rounded-lg hover:border-primary-300 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 ${typeColors[template.type]} rounded-lg flex items-center justify-center text-white`}>
                      {typeIcons[template.type]}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{template.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{template.category}</p>
                    </div>
                  </div>
                  <Badge variant={template.isActive ? 'success' : 'default'}>{template.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <p className="text-sm text-slate-600 mb-3 line-clamp-2">{template.content}</p>
                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {template.variables.slice(0, 3).map(v => (
                      <span key={v} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded">{`{{${v}}}`}</span>
                    ))}
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => handleUseTemplate(template)}>
                    <Send className="w-3 h-3" />Use
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'bulk' && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-700 mb-2">Bulk Messaging</h3>
            <p className="text-sm text-slate-500 mb-4">Send messages to multiple patients at once</p>
            <div className="flex justify-center gap-3">
              <Button variant="secondary">
                <Mail className="w-4 h-4" />Send Bulk Email
              </Button>
              <Button variant="secondary">
                <Phone className="w-4 h-4" />Send Bulk SMS
              </Button>
              <Button>
                <WhatsAppIcon className="w-4 h-4" />Send Bulk WhatsApp
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Compose Modal */}
      <Modal isOpen={showComposeModal} onClose={() => setShowComposeModal(false)} title="Compose Message" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Channel</label>
            <div className="flex gap-2">
              {(['sms', 'email', 'whatsapp'] as CommunicationType[]).map(type => (
                <button key={type} onClick={() => setComposeType(type)}
                  className={`flex-1 p-3 rounded-lg border-2 flex items-center justify-center gap-2 ${composeType === type ? 'border-primary-500 bg-primary-50' : 'border-slate-200'}`}>
                  <div className={`w-6 h-6 ${typeColors[type]} rounded flex items-center justify-center text-white`}>
                    {typeIcons[type]}
                  </div>
                  <span className="text-sm capitalize">{type}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Recipient</label>
            <input type="text" value={composeRecipient} onChange={e => setComposeRecipient(e.target.value)}
              placeholder={composeType === 'email' ? 'email@example.com' : '+91 98765 43210'}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
          </div>
          {composeType === 'email' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
              <input type="text" value={composeSubject} onChange={e => setComposeSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md" />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
            <textarea value={composeMessage} onChange={e => setComposeMessage(e.target.value)} rows={4}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowComposeModal(false)}>Cancel</Button>
            <Button onClick={handleSend} disabled={sending || !composeRecipient || !composeMessage}>
              {sending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {sending ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Templates Modal */}
      <Modal isOpen={showTemplateModal} onClose={() => setShowTemplateModal(false)} title="Message Templates" size="lg">
        <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
          {templates.map(template => (
            <div key={template.id} className="p-4 border border-slate-200 rounded-lg hover:border-primary-300 cursor-pointer"
              onClick={() => handleUseTemplate(template)}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-6 h-6 ${typeColors[template.type]} rounded flex items-center justify-center text-white`}>
                  {typeIcons[template.type]}
                </div>
                <span className="font-medium text-slate-800">{template.name}</span>
              </div>
              <p className="text-sm text-slate-600 line-clamp-2">{template.content}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

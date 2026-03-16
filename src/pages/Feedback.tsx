import React, { useState, useMemo } from 'react';
import {
  Star, MessageSquare, Search, ThumbsUp, ThumbsDown, TrendingUp,
  Filter, Eye, Reply, CheckCircle2, Clock, BarChart3
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal } from '../components/ui';
import { PatientFeedback } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Mock feedback data
const mockFeedback: PatientFeedback[] = [
  { id: 'f1', patientId: 'p1', patientName: 'Rajesh Kumar', visitType: 'opd', doctorId: 'd1', doctorName: 'Dr. Sharma', department: 'Cardiology', overallRating: 5, doctorRating: 5, staffRating: 4, facilityRating: 5, waitTimeRating: 4, comments: 'Excellent care and attention. Dr. Sharma explained everything clearly.', wouldRecommend: true, submittedAt: '2024-01-15T10:30:00', isAnonymous: false },
  { id: 'f2', patientId: 'p2', patientName: 'Priya Sharma', visitType: 'ipd', doctorId: 'd2', doctorName: 'Dr. Patel', department: 'Orthopedics', overallRating: 4, doctorRating: 5, staffRating: 4, facilityRating: 4, waitTimeRating: 3, comments: 'Good treatment but waiting time was a bit long.', suggestions: 'Please improve waiting area seating', wouldRecommend: true, submittedAt: '2024-01-14T14:20:00', isAnonymous: false, response: 'Thank you for your feedback. We are working on improving our waiting areas.', respondedAt: '2024-01-14T16:00:00', respondedBy: 'Admin' },
  { id: 'f3', patientId: 'p3', patientName: 'Anonymous', visitType: 'emergency', department: 'Emergency', overallRating: 5, staffRating: 5, facilityRating: 5, waitTimeRating: 5, comments: 'Quick response in emergency. Staff was very helpful.', wouldRecommend: true, submittedAt: '2024-01-13T22:15:00', isAnonymous: true },
  { id: 'f4', patientId: 'p4', patientName: 'Amit Patel', visitType: 'opd', doctorId: 'd3', doctorName: 'Dr. Singh', department: 'General Medicine', overallRating: 3, doctorRating: 4, staffRating: 3, facilityRating: 3, waitTimeRating: 2, comments: 'Doctor was good but had to wait for 2 hours.', suggestions: 'Better appointment scheduling needed', wouldRecommend: false, submittedAt: '2024-01-12T11:00:00', isAnonymous: false },
  { id: 'f5', patientId: 'p5', patientName: 'Sunita Devi', visitType: 'teleconsultation', doctorId: 'd1', doctorName: 'Dr. Sharma', department: 'Cardiology', overallRating: 4, doctorRating: 5, facilityRating: 4, comments: 'Video consultation was convenient. Good experience.', wouldRecommend: true, submittedAt: '2024-01-11T09:30:00', isAnonymous: false },
];

const StarRating: React.FC<{ rating: number; size?: 'sm' | 'md' }> = ({ rating, size = 'sm' }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map(star => (
      <Star key={star} className={`${size === 'sm' ? 'w-3 h-3' : 'w-5 h-5'} ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
    ))}
  </div>
);

export const Feedback: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [feedback] = useState<PatientFeedback[]>(mockFeedback);
  const [selectedFeedback, setSelectedFeedback] = useState<PatientFeedback | null>(null);
  const [responseText, setResponseText] = useState('');

  // Permission checks - only admin/super_admin can respond to feedback
  const canRespond = user ? hasPermission(user.role, 'feedback', 'update') : false;

  const stats = useMemo(() => {
    const total = feedback.length;
    const avgRating = feedback.reduce((sum, f) => sum + f.overallRating, 0) / total;
    const recommend = feedback.filter(f => f.wouldRecommend).length;
    const pending = feedback.filter(f => !f.response).length;
    return { total, avgRating: avgRating.toFixed(1), recommend, pending, recommendPercent: Math.round((recommend / total) * 100) };
  }, [feedback]);

  const ratingDistribution = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    feedback.forEach(f => dist[f.overallRating - 1]++);
    return dist.reverse();
  }, [feedback]);

  const filteredFeedback = useMemo(() => {
    let list = feedback;
    if (activeTab === 'pending') list = list.filter(f => !f.response);
    if (activeTab === 'responded') list = list.filter(f => f.response);
    if (activeTab === 'positive') list = list.filter(f => f.overallRating >= 4);
    if (activeTab === 'negative') list = list.filter(f => f.overallRating < 4);
    if (search) list = list.filter(f => f.patientName.toLowerCase().includes(search.toLowerCase()) || f.comments?.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [feedback, activeTab, search]);

  const tabs = [
    { id: 'all', label: 'All', count: feedback.length },
    { id: 'pending', label: 'Pending', count: stats.pending },
    { id: 'responded', label: 'Responded', count: feedback.length - stats.pending },
    { id: 'positive', label: 'Positive', count: feedback.filter(f => f.overallRating >= 4).length },
    { id: 'negative', label: 'Negative', count: feedback.filter(f => f.overallRating < 4).length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Patient Feedback</h1>
          <p className="text-sm text-slate-500">Monitor and respond to patient reviews</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="text-center">
          <div className="text-3xl font-bold text-slate-700">{stats.total}</div>
          <p className="text-xs text-slate-500">Total Reviews</p>
        </Card>
        <Card className="text-center">
          <div className="flex items-center justify-center gap-1">
            <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
            <span className="text-3xl font-bold text-slate-700">{stats.avgRating}</span>
          </div>
          <p className="text-xs text-slate-500">Average Rating</p>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-emerald-600">{stats.recommendPercent}%</div>
          <p className="text-xs text-slate-500">Would Recommend</p>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-amber-600">{stats.pending}</div>
          <p className="text-xs text-slate-500">Pending Response</p>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">{feedback.filter(f => f.visitType === 'teleconsultation').length}</div>
          <p className="text-xs text-slate-500">Teleconsult Reviews</p>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Rating Distribution */}
        <Card>
          <h3 className="font-semibold text-slate-800 mb-4">Rating Distribution</h3>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((rating, idx) => (
              <div key={rating} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm text-slate-600">{rating}</span>
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                </div>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${(ratingDistribution[idx] / feedback.length) * 100}%` }} />
                </div>
                <span className="text-sm text-slate-500 w-8">{ratingDistribution[idx]}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Department Ratings */}
        <Card className="col-span-2">
          <h3 className="font-semibold text-slate-800 mb-4">Department Performance</h3>
          <div className="grid grid-cols-3 gap-4">
            {['Cardiology', 'Orthopedics', 'Emergency', 'General Medicine'].map(dept => {
              const deptFeedback = feedback.filter(f => f.department === dept);
              const avgRating = deptFeedback.length > 0 ? deptFeedback.reduce((sum, f) => sum + f.overallRating, 0) / deptFeedback.length : 0;
              return (
                <div key={dept} className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm font-medium text-slate-700">{dept}</p>
                  <div className="flex items-center justify-between mt-2">
                    <StarRating rating={Math.round(avgRating)} />
                    <span className="text-sm text-slate-500">{deptFeedback.length} reviews</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Feedback List */}
      <Card>
        <div className="flex items-center justify-between mb-4 gap-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search feedback..." value={search} onChange={e => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64" />
          </div>
        </div>

        <div className="space-y-4">
          {filteredFeedback.map(fb => (
            <div key={fb.id} className="p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-slate-600">{fb.isAnonymous ? '?' : fb.patientName.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{fb.patientName}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="capitalize">{fb.visitType}</span>
                      {fb.department && <><span>•</span><span>{fb.department}</span></>}
                      {fb.doctorName && <><span>•</span><span>{fb.doctorName}</span></>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StarRating rating={fb.overallRating} size="md" />
                  {fb.wouldRecommend ? (
                    <Badge variant="success"><ThumbsUp className="w-3 h-3 mr-1" />Recommends</Badge>
                  ) : (
                    <Badge variant="error"><ThumbsDown className="w-3 h-3 mr-1" />Not Recommend</Badge>
                  )}
                </div>
              </div>

              {fb.comments && <p className="text-sm text-slate-600 mb-3">{fb.comments}</p>}
              {fb.suggestions && (
                <p className="text-sm text-amber-600 mb-3">
                  <span className="font-medium">Suggestion:</span> {fb.suggestions}
                </p>
              )}

              {/* Rating Breakdown */}
              <div className="flex items-center gap-4 mb-3 text-xs">
                {fb.doctorRating && <span className="text-slate-500">Doctor: <StarRating rating={fb.doctorRating} /></span>}
                {fb.staffRating && <span className="text-slate-500">Staff: <StarRating rating={fb.staffRating} /></span>}
                {fb.facilityRating && <span className="text-slate-500">Facility: <StarRating rating={fb.facilityRating} /></span>}
                {fb.waitTimeRating && <span className="text-slate-500">Wait Time: <StarRating rating={fb.waitTimeRating} /></span>}
              </div>

              {/* Response */}
              {fb.response && (
                <div className="p-3 bg-emerald-50 rounded-lg mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-700">Response from {fb.respondedBy}</span>
                    <span className="text-xs text-slate-500">{new Date(fb.respondedAt || '').toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-600">{fb.response}</p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{new Date(fb.submittedAt).toLocaleString()}</span>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setSelectedFeedback(fb)}>
                    <Eye className="w-3 h-3" />View
                  </Button>
                  {!fb.response && canRespond && (
                    <Button size="sm" onClick={() => { setSelectedFeedback(fb); setResponseText(''); }}>
                      <Reply className="w-3 h-3" />Respond
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Response Modal */}
      <Modal isOpen={!!selectedFeedback} onClose={() => setSelectedFeedback(null)} title="Feedback Details" size="md">
        {selectedFeedback && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-800">{selectedFeedback.patientName}</p>
                <p className="text-sm text-slate-500">{selectedFeedback.department} • {selectedFeedback.visitType}</p>
              </div>
              <StarRating rating={selectedFeedback.overallRating} size="md" />
            </div>

            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">{selectedFeedback.comments}</p>
              {selectedFeedback.suggestions && (
                <p className="text-sm text-amber-600 mt-2">
                  <span className="font-medium">Suggestion:</span> {selectedFeedback.suggestions}
                </p>
              )}
            </div>

            {!selectedFeedback.response && canRespond && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Your Response</label>
                <textarea value={responseText} onChange={e => setResponseText(e.target.value)} rows={4}
                  placeholder="Write your response to this feedback..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md resize-none" />
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedFeedback(null)}>Close</Button>
              {!selectedFeedback.response && canRespond && (
                <Button disabled={!responseText.trim()}>
                  <Reply className="w-4 h-4" />Submit Response
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

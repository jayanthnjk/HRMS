import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldX, ArrowLeft, Home } from 'lucide-react';
import { Button } from '../../components/ui';

export const AccessDenied: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldX className="w-10 h-10 text-rose-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h1>
        <p className="text-slate-600 mb-8">You don't have permission to access this page. Please contact your administrator if you believe this is an error.</p>
        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4" />Go Back</Button>
          <Button onClick={() => navigate('/')}><Home className="w-4 h-4" />Dashboard</Button>
        </div>
      </div>
    </div>
  );
};

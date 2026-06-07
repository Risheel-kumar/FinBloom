
import React, { useState } from 'react';
import Card from '../components/ui/Card';
import { useTheme } from '../contexts/ThemeContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Toast from '../components/ui/Toast';

const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleSave = () => {
    setToast({ message: 'Preferences saved successfully!', type: 'success' });
  };
  
  return (
     <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-slate-dark dark:text-brand-white">Settings</h1>
        
        <Card title="Appearance">
          <div className="flex items-center justify-between">
            <p className="text-slate-dark dark:text-slate-light">Theme</p>
            <div className="flex items-center gap-4">
              <span className="capitalize">{theme} Mode</span>
              <button
                onClick={toggleTheme}
                className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${theme === 'dark' ? 'bg-emerald-green' : 'bg-gray-300'}`}
              >
                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </Card>

        <Card title="Change Password">
            <div className="space-y-4">
                <Input id="current-password" label="Current Password" type="password" />
                <Input id="new-password" label="New Password" type="password" />
                <Input id="confirm-new-password" label="Confirm New Password" type="password" />
            </div>
        </Card>

        <Card title="API Keys">
          <p className="text-sm text-slate-dark dark:text-slate-light mb-4">Manage your API keys for third-party integrations.</p>
          <div className="space-y-4">
            <Input id="gemini-api-key" label="Gemini API Key" type="password" placeholder="••••••••••••••••••••" />
            <Input id="trading-api-key" label="Trading API Key" type="password" placeholder="••••••••••••••••••••" />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Preferences</Button>
        </div>
      </div>
    </>
  );
};

export default Settings;
   
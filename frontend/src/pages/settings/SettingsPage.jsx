import { useState } from 'react';
import Card from '../../components/common/Card';
import Tabs from '../../components/common/Tabs';
import Button from '../../components/common/Button';
import { useToast } from '../../context/ToastContext';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const { addToast } = useToast();

  const handleSave = () => {
    addToast('Settings saved successfully', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your application preferences and integrations.</p>
      </div>

      <Card padding="p-0">
        <Tabs 
          className="px-6"
          activeTab={activeTab} 
          onChange={setActiveTab}
          tabs={[
            { id: 'general', label: 'General' },
            { id: 'api-keys', label: 'API Keys' },
            { id: 'integrations', label: 'Integrations' },
            { id: 'data', label: 'Data Management' }
          ]} 
        />

        <div className="p-6">
          {activeTab === 'general' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="text-sm font-medium text-slate-900 mb-3">Display Preferences</h3>
                <div className="flex items-center justify-between py-3 border-b border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Dark Mode</p>
                    <p className="text-xs text-slate-500">Toggle dark theme across the application (Coming soon)</p>
                  </div>
                  <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                    <input type="checkbox" name="toggle" id="dark-mode" disabled className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-not-allowed opacity-50" />
                    <label htmlFor="dark-mode" className="toggle-label block overflow-hidden h-5 rounded-full bg-slate-300 cursor-not-allowed opacity-50"></label>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-slate-900 mb-3">Notifications</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input id="email-notif" type="checkbox" defaultChecked className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded" />
                    <label htmlFor="email-notif" className="ml-2 block text-sm text-slate-700">Email notifications for completed predictions</label>
                  </div>
                  <div className="flex items-center">
                    <input id="weekly-report" type="checkbox" defaultChecked className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded" />
                    <label htmlFor="weekly-report" className="ml-2 block text-sm text-slate-700">Receive weekly summary reports</label>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button onClick={handleSave}>Save Preferences</Button>
              </div>
            </div>
          )}

          {activeTab === 'api-keys' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">Manage API keys to access RetentionIQ services programmatically.</p>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex justify-between items-center opacity-60">
                <div>
                  <p className="text-sm font-medium text-slate-900">Default Key</p>
                  <p className="text-xs font-mono text-slate-500 mt-1">sk_test_••••••••••••••••••••••••</p>
                </div>
                <Button variant="outline" size="sm" disabled>Reveal</Button>
              </div>
              
              <Button disabled>Generate New Key</Button>
              <p className="text-xs text-slate-500 mt-2">API key management will be available in the next release.</p>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['Salesforce', 'HubSpot', 'Zendesk', 'Slack'].map(app => (
                <div key={app} className="border border-slate-200 rounded-lg p-4 flex items-center justify-between opacity-60">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-100 rounded-md flex items-center justify-center font-bold text-slate-400">
                      {app.charAt(0)}
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-slate-900">{app}</p>
                      <p className="text-xs text-slate-500">Not connected</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" disabled>Connect</Button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="text-sm font-medium text-slate-900 mb-2">Export Data</h3>
                <p className="text-sm text-slate-600 mb-3">Download a copy of all your datasets and prediction results.</p>
                <Button variant="outline">Export All Data (.zip)</Button>
              </div>
              
              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-sm font-medium text-danger-600 mb-2">Danger Zone</h3>
                <p className="text-sm text-slate-600 mb-3">Permanently delete your account and all associated data.</p>
                <Button variant="danger">Delete Account</Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;

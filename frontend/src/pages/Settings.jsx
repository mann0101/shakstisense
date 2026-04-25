import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

const Settings = () => {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState({
    tariff: 0.12,
    alertPhone: '+916355219628',
    mockMode: true,
    twilioSid: '',
    twilioToken: '',
    twilioFrom: '',
  });

  const queryClient = useQueryClient();

  const { data: currentSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      // In real app, fetch from backend
      return {
        tariff: parseFloat(localStorage.getItem('tariff') || '0.12'),
        alertPhone: localStorage.getItem('alertPhone') || '+916355219628',
        mockMode: localStorage.getItem('mockMode') !== 'false',
      };
    },
  });

  useEffect(() => {
    if (currentSettings) {
      setSettings({ ...settings, ...currentSettings });
    }
  }, [currentSettings]);

  const saveMutation = useMutation({
    mutationFn: async (newSettings) => {
      // In real app, save to backend
      localStorage.setItem('tariff', newSettings.tariff.toString());
      localStorage.setItem('alertPhone', newSettings.alertPhone);
      localStorage.setItem('mockMode', newSettings.mockMode.toString());
      return newSettings;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      alert('Settings saved!');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(settings);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Configure application settings</p>
      </div>

      {/* Tariff Settings */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Tariff Configuration</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Default Tariff (₹/kWh)
            </label>
            <input
              type="number"
              step="0.01"
              value={settings.tariff}
              onChange={(e) => setSettings({ ...settings, tariff: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Save Tariff
          </button>
        </form>
      </Card>

      {/* SMS Alert Settings */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">SMS Alert Configuration</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alert Phone Number
            </label>
            <input
              type="tel"
              value={settings.alertPhone}
              onChange={(e) => setSettings({ ...settings, alertPhone: e.target.value })}
              placeholder="+1234567890"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Include country code (e.g., +91 for India)</p>
          </div>
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.mockMode}
                onChange={(e) => setSettings({ ...settings, mockMode: e.target.checked })}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">Mock Mode (log to file instead of sending SMS)</span>
            </label>
          </div>
          {!settings.mockMode && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Twilio Account SID
                </label>
                <input
                  type="text"
                  value={settings.twilioSid}
                  onChange={(e) => setSettings({ ...settings, twilioSid: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Twilio Auth Token
                </label>
                <input
                  type="password"
                  value={settings.twilioToken}
                  onChange={(e) => setSettings({ ...settings, twilioToken: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Twilio From Number
                </label>
                <input
                  type="tel"
                  value={settings.twilioFrom}
                  onChange={(e) => setSettings({ ...settings, twilioFrom: e.target.value })}
                  placeholder="+1234567890"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Save SMS Settings
          </button>
        </form>
      </Card>

      {/* User Profile */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">User Profile</h3>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-gray-600">Email</dt>
            <dd className="font-medium">{user?.email || 'demo@shaktisense.com'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-600">Name</dt>
            <dd className="font-medium">{user?.name || 'Demo User'}</dd>
          </div>
        </dl>
        <button
          onClick={logout}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </Card>
    </div>
  );
};

export default Settings;


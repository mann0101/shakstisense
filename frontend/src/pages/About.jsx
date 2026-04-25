import React from 'react';
import Card from '../components/Card';

const About = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">About ShaktiSense</h1>
        <p className="mt-1 text-sm text-gray-500">Learn more about the platform</p>
      </div>

      <Card>
        <h2 className="text-2xl font-semibold mb-4">What is ShaktiSense?</h2>
        <p className="text-gray-700 mb-4">
          ShaktiSense is a comprehensive IoT-integrated solar microgrid monitoring and analytics platform.
          It provides real-time monitoring, cost analysis, ML-powered forecasting, and intelligent alerting
          for solar energy systems.
        </p>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
        <ul className="space-y-2 text-gray-700">
          <li>• <strong>Real-time Monitoring:</strong> Live sensor data with WebSocket streaming</li>
          <li>• <strong>Cost Analytics:</strong> Detailed cost breakdown and LCOE calculations</li>
          <li>• <strong>ML Forecasting:</strong> 12/24/48/72 hour solar power predictions</li>
          <li>• <strong>Anomaly Detection:</strong> Rule-based + ML-powered detection</li>
          <li>• <strong>SMS Alerts:</strong> Twilio integration for notifications</li>
          <li>• <strong>Device Management:</strong> Manage sensors and devices</li>
          <li>• <strong>Data Export:</strong> CSV/PDF report generation</li>
        </ul>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold mb-4">Technology Stack</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Frontend</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• React 18.2</li>
              <li>• React Router 6</li>
              <li>• Vite 5</li>
              <li>• Tailwind CSS</li>
              <li>• Recharts</li>
              <li>• React Query</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Backend</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• FastAPI</li>
              <li>• SQLAlchemy</li>
              <li>• WebSockets</li>
              <li>• TensorFlow/Keras (LSTM)</li>
              <li>• scikit-learn</li>
              <li>• Twilio</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold mb-4">Use Cases</h2>
        <div className="space-y-3 text-gray-700">
          <div>
            <h3 className="font-semibold">Residential Solar Systems</h3>
            <p className="text-sm">Monitor home solar installations, track savings, and optimize usage.</p>
          </div>
          <div>
            <h3 className="font-semibold">Commercial Microgrids</h3>
            <p className="text-sm">Manage larger installations with multiple devices and sensors.</p>
          </div>
          <div>
            <h3 className="font-semibold">Research & Development</h3>
            <p className="text-sm">Test algorithms, validate models, and analyze performance.</p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold mb-4">Version</h2>
        <p className="text-gray-700">
          <strong>ShaktiSense v2.0.0</strong> - Multi-Page Professional Webapp
        </p>
        <p className="text-sm text-gray-500 mt-2">
          See <a href="/CHANGELOG.md" className="text-blue-600 hover:underline">CHANGELOG.md</a> for version history.
        </p>
      </Card>
    </div>
  );
};

export default About;


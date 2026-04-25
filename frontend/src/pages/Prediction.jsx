/**
 * PREDICTION MODULE - ML-Powered Solar Forecast
 * 
 * This page displays ML-powered solar energy predictions using LSTM Neural Network.
 * Shows 24-hour forecast with confidence intervals, model metrics, and detailed table.
 */

import React, { useState } from 'react';
import Card from '../components/Card';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSolarPrediction, retrainPredictionModel } from '../api';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const Prediction = () => {
  const [forecastPeriod, setForecastPeriod] = useState(24);
  const queryClient = useQueryClient();

  const { data: prediction, isLoading } = useQuery({
    queryKey: ['mlPrediction', forecastPeriod],
    queryFn: () => getSolarPrediction(forecastPeriod),
    refetchInterval: 300000, // Refetch every 5 minutes
  });

  const retrainMutation = useMutation({
    mutationFn: retrainPredictionModel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mlPrediction'] });
      alert('Model retrained successfully!');
    },
    onError: (error) => {
      alert(`Retraining failed: ${error.message}`);
    },
  });

  // Prepare data for area chart with confidence bands
  const chartData = prediction?.forecast?.map(item => ({
    time: item.time,
    hour: item.hour,
    forecast: item.forecast_kw,
    confidenceLower: item.confidence_lower,
    confidenceUpper: item.confidence_upper,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Solar Forecast</h1>
          <p className="mt-1 text-sm text-slate-300">ML-powered solar generation predictions</p>
        </div>
        <div className="flex items-center space-x-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Forecast Period</label>
            <select
              value={forecastPeriod}
              onChange={(e) => setForecastPeriod(parseInt(e.target.value))}
              className="px-3 py-2 border border-white/15 rounded-lg bg-slate-900/40 text-white focus:ring-2 focus:ring-sky-500"
            >
              <option value={12}>12 Hours</option>
              <option value={24}>24 Hours</option>
              <option value={48}>48 Hours</option>
            </select>
          </div>
          <button
            onClick={() => retrainMutation.mutate()}
            disabled={retrainMutation.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
          >
            {retrainMutation.isPending ? 'Training...' : 'Retrain Model'}
          </button>
        </div>
      </div>

      {/* Forecast Chart with Confidence Bands */}
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-white">Solar Power Forecast</h3>
        {isLoading ? (
          <div className="h-96 flex items-center justify-center text-slate-400">Loading forecast...</div>
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="time" 
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }}
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
                formatter={(value, name) => {
                  if (name === 'forecast') return [`${value} kW`, 'Forecast'];
                  if (name === 'confidenceUpper') return [`${value} kW`, 'Confidence Upper'];
                  if (name === 'confidenceLower') return [`${value} kW`, 'Confidence Lower'];
                  return value;
                }}
              />
              <Legend />
              {/* Confidence band (upper) */}
              <Area
                type="monotone"
                dataKey="confidenceUpper"
                stroke="#60a5fa"
                fill="url(#colorConfidence)"
                name="Confidence Upper"
                strokeWidth={1}
              />
              {/* Forecast line */}
              <Area
                type="monotone"
                dataKey="forecast"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#colorForecast)"
                name="Forecast (kW)"
              />
              {/* Confidence band (lower) */}
              <Area
                type="monotone"
                dataKey="confidenceLower"
                stroke="#60a5fa"
                fill="url(#colorConfidence)"
                name="Confidence Lower"
                strokeWidth={1}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-96 flex items-center justify-center text-slate-400">No forecast data available</div>
        )}
      </Card>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Forecast Metrics */}
        <Card>
          <h4 className="text-sm font-semibold text-slate-300 mb-3">Forecast Metrics</h4>
          <div className="space-y-2">
            <div>
              <div className="text-xs text-slate-400">Average Forecast</div>
              <div className="text-xl font-bold text-white">
                {prediction?.metrics?.average_forecast_kw?.toFixed(2) || '0.00'} <span className="text-sm font-normal text-slate-400">kW</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Peak Forecast</div>
              <div className="text-xl font-bold text-white">
                {prediction?.metrics?.peak_forecast_kw?.toFixed(2) || '0.00'} <span className="text-sm font-normal text-slate-400">kW</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Model Confidence</div>
              <div className="text-xl font-bold text-blue-400">
                {prediction?.metrics?.model_confidence?.toFixed(1) || '0.0'}%
              </div>
            </div>
          </div>
        </Card>

        {/* Model Information */}
        <Card>
          <h4 className="text-sm font-semibold text-slate-300 mb-3">Model Information</h4>
          <div className="space-y-2">
            <div>
              <div className="text-xs text-slate-400">Model Type</div>
              <div className="text-sm font-semibold text-white">
                {prediction?.model_info?.model_type || 'Not Available'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Training Data</div>
              <div className="text-sm font-semibold text-white">
                {prediction?.model_info?.training_data_days || 0} days historical
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Features</div>
              <div className="text-sm font-semibold text-white">
                {prediction?.model_info?.features || 'Time-based + Historical'}
              </div>
            </div>
          </div>
        </Card>

        {/* Expected Performance */}
        <Card>
          <h4 className="text-sm font-semibold text-slate-300 mb-3">Expected Performance</h4>
          <div className="space-y-2">
            <div>
              <div className="text-xs text-slate-400">Typical MAE</div>
              <div className="text-sm font-semibold text-white">
                {prediction?.expected_performance?.typical_mae || '0.3-0.5 kW'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Typical RMSE</div>
              <div className="text-sm font-semibold text-white">
                {prediction?.expected_performance?.typical_rmse || '0.4-0.7 kW'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">R² Score</div>
              <div className="text-sm font-semibold text-white">
                {prediction?.expected_performance?.r2_score || '0.85-0.90'}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Detailed Forecast Table */}
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-white">Detailed Forecast</h3>
        {isLoading ? (
          <div className="text-center py-8 text-slate-400">Loading...</div>
        ) : prediction?.forecast?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-slate-100">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    TIME
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    FORECAST (kW)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    CONFIDENCE
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    RANGE
                  </th>
                </tr>
              </thead>
              <tbody className="bg-transparent divide-y divide-white/10">
                {prediction.forecast.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/5">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                      {item.time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {item.forecast_kw.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-400/20 text-blue-100 border border-blue-400/40">
                        {item.confidence}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-400">
                      {item.confidence_lower.toFixed(2)} - {item.confidence_upper.toFixed(2)} kW
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">No forecast data available</div>
        )}
      </Card>

      {/* ML Model Explanation */}
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-white">How ML Prediction Works</h3>
        <div className="bg-slate-950/40 border border-white/10 p-6 rounded-xl space-y-3">
          <div className="text-slate-200">
            <strong className="text-white">Machine Learning Approach:</strong>
          </div>
          <div className="text-sm text-slate-300 space-y-2 pl-4 border-l-2 border-blue-500/50">
            <div>
              <strong className="text-white">1. Model Type:</strong> LSTM Neural Network
              <ul className="list-disc list-inside ml-4 mt-1 text-slate-400">
                <li>Recurrent neural network specialized for time series forecasting</li>
                <li>Learns temporal patterns from sequential solar generation data</li>
              </ul>
            </div>
            <div>
              <strong className="text-white">2. Features Used:</strong>
              <ul className="list-disc list-inside ml-4 mt-1 text-slate-400">
                <li>Time-based: Hour of day, day of week, day of year (with cyclic encoding)</li>
                <li>Historical: Recent average power, previous reading</li>
              </ul>
            </div>
            <div>
              <strong className="text-white">3. Training:</strong> Model learns from {prediction?.model_info?.training_data_days || 30} days of historical data
            </div>
            <div>
              <strong className="text-white">4. Prediction:</strong> Model predicts solar power for each hour based on time patterns
            </div>
            <div>
              <strong className="text-white">5. Confidence Intervals:</strong> Calculated based on time of day (higher confidence during stable periods)
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-950/30 rounded-lg border border-blue-500/30">
            <div className="text-xs text-blue-200">
              <strong>Note:</strong> This is a supervised learning model. It requires training data to make accurate predictions. 
              Click "Retrain Model" to update the model with latest data.
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Prediction;

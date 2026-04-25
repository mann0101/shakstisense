import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AlertsList from '../components/AlertsList';

// Mock the API
vi.mock('../api', () => ({
  resolveAlert: vi.fn(),
}));

describe('AlertsList', () => {
  const mockAlerts = [
    {
      id: 1,
      timestamp: '2025-01-15T12:00:00Z',
      alert_type: 'anomaly',
      message: 'Test alert',
      resolved: false,
    },
  ];

  it('should render alerts list', () => {
    render(<AlertsList alerts={mockAlerts} />);
    expect(screen.getByText('Test alert')).toBeInTheDocument();
  });

  it('should show resolved status', () => {
    const resolvedAlerts = [{ ...mockAlerts[0], resolved: true }];
    render(<AlertsList alerts={resolvedAlerts} />);
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });

  it('should show empty state when no alerts', () => {
    render(<AlertsList alerts={[]} />);
    expect(screen.getByText(/No active alerts/i)).toBeInTheDocument();
  });
});


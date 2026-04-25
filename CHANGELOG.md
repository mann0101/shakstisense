# Changelog

## [2.0.0] - Multi-Page Professional Webapp

### Major Changes

#### Frontend
- **Multi-page routing**: Added React Router with 10 distinct pages
  - `/dashboard` - Overview with metric cards and sparklines
  - `/live` - Real-time monitoring with WebSocket support
  - `/analytics` - Historical analytics with date range filters
  - `/costs` - Detailed cost analysis and LCOE calculator
  - `/forecast` - ML-powered 12/24/48/72 hour forecasts
  - `/alerts` - Alert management with filters and actions
  - `/devices` - Device and sensor management
  - `/reports` - CSV/PDF export functionality
  - `/settings` - Application configuration
  - `/auth` - Authentication page (mock JWT)

- **Layout & Navigation**:
  - Global layout with top navbar and collapsible sidebar
  - Breadcrumb navigation on all pages
  - Responsive design for mobile/tablet/desktop
  - Consistent Tailwind CSS styling

- **Components**:
  - `Layout` - Main app layout with sidebar
  - `Card` - Reusable card component
  - `MetricCard` - Metric display with sparklines
  - `DataTable` - Sortable, paginated data table
  - `TimeRangePicker` - Date range selector
  - `ForecastStrip` - Mini forecast chart
  - `CostBreakdown` - Cost formula breakdown
  - `ExportButton` - CSV/PDF export button

- **Hooks**:
  - `useLiveReadings()` - Polling-based live data
  - `useWebSocket()` - WebSocket streaming
  - `useHistory()` - Historical data with React Query
  - `useForecast()` - Forecast data caching
  - `useAlerts()` - Alert management
  - `useCostAnalytics()` - Cost calculations

- **State Management**:
  - React Query for server state caching
  - React Context for authentication
  - Optimistic UI updates for alerts

- **Testing**:
  - Vitest setup for frontend tests
  - Unit tests for hooks (`useCostAnalytics`)
  - Component tests (`AlertsList`)

#### Backend
- **New Endpoints**:
  - `GET /api/analytics/production` - Production analytics with aggregation
  - `GET /api/analytics/consumption` - Consumption analytics
  - `GET /api/devices` - List devices
  - `POST /api/devices` - Create device
  - `PUT /api/devices/:id` - Update device
  - `POST /api/devices/:id/simulate` - Simulate device reading
  - `GET /api/sim/params` - Get simulator parameters
  - `POST /api/sim/control` - Control simulator
  - `GET /api/sim/history` - Enhanced with aggregation support
  - `POST /api/alerts/:id/ack` - Acknowledge alert
  - `POST /api/forecast/retrain` - Retrain forecast model
  - `GET /ws/live` - WebSocket endpoint for live streaming

- **Enhanced Endpoints**:
  - `GET /api/alerts` - Added pagination and filtering
  - `GET /api/sim/history` - Added date range and aggregation

- **Authentication**:
  - Mock JWT authentication middleware
  - Token-based auth for protected endpoints (demo mode)

- **WebSocket Support**:
  - Real-time data streaming via WebSocket
  - Connection management
  - Automatic reconnection logic

- **Testing**:
  - Pytest tests for endpoints
  - Test client setup
  - Integration tests

### Improvements
- Better code organization with modular components
- Improved error handling
- Accessibility improvements (ARIA labels, keyboard navigation)
- Performance optimizations with React Query caching
- Responsive design for all screen sizes

### Breaking Changes
- Frontend now requires React Router
- API responses for alerts now include pagination metadata
- Some endpoint paths have changed (see API docs)

### Migration Guide
1. Install new dependencies: `npm install` in frontend
2. Update API calls if using alerts endpoint (now returns `{alerts: [], total: N}`)
3. Use new routing structure for navigation

---

## [1.0.0] - Initial Release

- Single-page dashboard
- Basic simulator
- Cost calculations
- ML forecasting
- Anomaly detection
- SMS alerts (mock/Twilio)


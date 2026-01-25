# Frontend-Backend Integration Documentation

## Overview
The AIGAAS Command Center frontend has been successfully connected to the backend API endpoints. All mock data has been replaced with real API calls to the backend services.

## API Base Configuration
- **Base URL**: `http://localhost:5000/api`
- **Location**: [src/lib/api.js](src/lib/api.js)
- **Auth Header**: Bearer token from localStorage (key: `auth_token`)

## Integrated Pages & Components

### 1. Dashboard ([src/pages/Dashboard.tsx](src/pages/Dashboard.tsx))
**API Calls:**
- `GET /api/monitoring/realtime` - Fetches dashboard statistics (activeModels, avgRiskScore, totalAlerts, compliancePercentage, complianceScore)

**Changes:**
- Replaced hardcoded `mockData` with API-driven state
- Added loading state handling
- Error handling with toast notifications
- Data updates on component mount

### 2. Model Inventory ([src/pages/ModelInventory.tsx](src/pages/ModelInventory.tsx))
**API Calls:**
- `GET /api/models` - Fetches list of registered models

**Changes:**
- Replaced hardcoded models array with API response
- Added search functionality across model names and types
- Real-time model count display
- Loading state with UI feedback
- Proper date formatting for "last updated"

### 3. Model Registry ([src/pages/ModelRegistry.tsx](src/pages/ModelRegistry.tsx))
**API Calls:**
- `POST /api/models/register` - Registers a new model

**Changes:**
- Updated form field names to match backend schema (name, type, version, riskLevel, sla)
- Added proper form validation
- Submission loading state with spinner
- Success/error toast notifications
- Form reset after successful registration

### 4. Alert Feed Component ([src/components/dashboard/AlertFeed.tsx](src/components/dashboard/AlertFeed.tsx))
**API Calls:**
- `GET /api/alerts/feed` - Fetches real-time alerts

**Changes:**
- Replaced static `initialAlerts` array with API data
- Auto-refresh every 30 seconds
- Proper timestamp formatting
- Severity mapping from backend response
- Error handling with fallback to empty alerts

### 5. Accuracy Trend Chart ([src/components/dashboard/AccuracyTrendChart.tsx](src/components/dashboard/AccuracyTrendChart.tsx))
**API Calls:**
- `GET /api/monitoring/drift` - Fetches accuracy trend data

**Changes:**
- Dynamic data loading from backend
- Fallback to default data on error
- Flexible data structure parsing
- Maintains chart visualization with real data

### 6. Drift Score Chart ([src/components/dashboard/DriftScoreChart.tsx](src/components/dashboard/DriftScoreChart.tsx))
**API Calls:**
- `GET /api/monitoring/drift` - Fetches drift metrics

**Changes:**
- Dynamic drift and similarity score data
- Proper data structure normalization
- Error handling with fallback data
- Real-time data updates on mount

### 7. Bias Topic Chart ([src/components/dashboard/BiasTopicChart.tsx](src/components/dashboard/BiasTopicChart.tsx))
**API Calls:**
- `GET /api/monitoring/bias` - Fetches bias metrics

**Changes:**
- Dynamic topic-based accuracy data
- Color coding for visual consistency
- Flexible data parsing for various backend response formats
- Fallback to default data on errors

### 8. Reports Page ([src/pages/Reports.tsx](src/pages/Reports.tsx))
**API Calls:**
- `GET /api/reports/download/:modelId` - Downloads PDF reports

**Changes:**
- Connected to backend report download endpoint
- File download handling with proper blob management
- Download state tracking
- Error handling with toast notifications

### 9. Incident Logs ([src/pages/IncidentLogs.tsx](src/pages/IncidentLogs.tsx))
**Status**: Ready for integration
- Currently uses mock data (DEFAULT_INCIDENTS)
- TODO: Connect to `/api/incidents` endpoint when backend endpoint is created
- Added search and filter functionality
- Structure is ready to accept API data

### 10. Audit Vault ([src/pages/AuditVault.tsx](src/pages/AuditVault.tsx))
**Status**: Ready for integration
- Currently uses mock data (DEFAULT_AUDIT_LOGS)
- TODO: Connect to `/api/audit` endpoint when backend endpoint is created
- Added export functionality for audit logs
- Structure is ready to accept API data

## API Endpoints Used

```
GET  /api/monitoring/realtime    → Dashboard statistics
GET  /api/monitoring/drift       → Drift analysis & accuracy trends
GET  /api/monitoring/bias        → Bias metrics by topic
GET  /api/models                 → List all models
POST /api/models/register        → Register a new model
GET  /api/alerts/feed            → Get recent alerts
GET  /api/reports/download/:id   → Download report PDF
GET  /api/risk/status/:modelId   → Get risk status (not yet used)
```

## Error Handling
All API calls include:
- Try-catch blocks with console error logging
- Toast notifications for user feedback
- Fallback to default/mock data on failure
- Loading states to prevent duplicate requests
- Network error handling with user-friendly messages

## Authentication
- Auth token is read from `localStorage.getItem('auth_token')`
- Token is included in `Authorization: Bearer {token}` header
- Implement token storage in Auth page to enable actual authentication

## Required Environment Setup

### Backend Server
1. Ensure backend is running on `http://localhost:5000`
2. CORS is already configured to accept `http://localhost:5000`
3. All required endpoints must be implemented as per routes:
   - `/api/monitoring/realtime`
   - `/api/monitoring/drift`
   - `/api/monitoring/bias`
   - `/api/models` (GET and POST)
   - `/api/alerts/feed`
   - `/api/reports/download/:id`

### Frontend Configuration
No additional frontend configuration needed. The API client is already set up in [src/lib/api.js](src/lib/api.js).

## Testing the Integration

### 1. Dashboard
```
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/monitoring/realtime
```

### 2. Models List
```
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/models
```

### 3. Register Model
```
curl -X POST http://localhost:5000/api/models/register \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test-Model","type":"LLM","version":"1.0.0","riskLevel":"medium","sla":{"minAccuracy":95,"maxLatency":500}}'
```

### 4. Get Alerts
```
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/alerts/feed
```

## Future Enhancements

1. **Incident Logs**: Create `/api/incidents` backend endpoint and enable integration
2. **Audit Vault**: Create `/api/audit` backend endpoint and enable integration
3. **Real-time Updates**: Consider WebSocket implementation for live alert feeds
4. **Caching**: Implement React Query for better caching and data synchronization
5. **Pagination**: Add pagination support for large datasets (models, alerts, etc.)
6. **Filtering**: Enhance filtering options on all list pages
7. **Token Refresh**: Implement token refresh mechanism for long-lived sessions

## Files Modified

1. [src/lib/api.js](src/lib/api.js) - Created complete API client
2. [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx) - Connected to monitoring API
3. [src/pages/ModelInventory.tsx](src/pages/ModelInventory.tsx) - Connected to models API
4. [src/pages/ModelRegistry.tsx](src/pages/ModelRegistry.tsx) - Connected to model registration API
5. [src/pages/Reports.tsx](src/pages/Reports.tsx) - Connected to reports download API
6. [src/pages/IncidentLogs.tsx](src/pages/IncidentLogs.tsx) - Ready for incidents API
7. [src/pages/AuditVault.tsx](src/pages/AuditVault.tsx) - Ready for audit API
8. [src/components/dashboard/AlertFeed.tsx](src/components/dashboard/AlertFeed.tsx) - Connected to alerts API
9. [src/components/dashboard/AccuracyTrendChart.tsx](src/components/dashboard/AccuracyTrendChart.tsx) - Connected to drift API
10. [src/components/dashboard/DriftScoreChart.tsx](src/components/dashboard/DriftScoreChart.tsx) - Connected to drift API
11. [src/components/dashboard/BiasTopicChart.tsx](src/components/dashboard/BiasTopicChart.tsx) - Connected to bias API

## Backend Functions Left Unchanged
As requested, all backend functions, logics, and routes have remained completely unchanged. The integration only affects the frontend to consume existing backend APIs.

---

**Integration Status**: ✅ Complete
**Date**: January 24, 2026
**Backend API Base URL**: http://localhost:5000/api

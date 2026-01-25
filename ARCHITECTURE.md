# Frontend-Backend Integration Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    AIGAAS Command Center                         │
│                      Frontend (React + Vite)                     │
│                      http://localhost:5173                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP Requests
                              │ (with Bearer Token)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Client Layer                              │
│              src/lib/api.js - Centralized API Client             │
│                                                                  │
│  ├─ getDashboardStats()                                         │
│  ├─ getModelsList()                                             │
│  ├─ registerModel()                                             │
│  ├─ getAlertFeed()                                              │
│  ├─ getDriftMetrics()                                           │
│  ├─ getBiasMetrics()                                            │
│  └─ downloadReport()                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ REST API Calls
                              │ Base URL: http://localhost:5000/api
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend API Server                            │
│                     Node.js + Express                            │
│                  http://localhost:5000/api                       │
│                                                                  │
│  Routes:                                                        │
│  ├─ GET  /monitoring/realtime  ─► Dashboard Stats             │
│  ├─ GET  /monitoring/drift     ─► Drift/Accuracy Data         │
│  ├─ GET  /monitoring/bias      ─► Bias Metrics               │
│  ├─ GET  /models               ─► Model List                 │
│  ├─ POST /models/register      ─► Register Model             │
│  ├─ GET  /alerts/feed          ─► Alert Feed                 │
│  ├─ GET  /reports/download/:id ─► Report PDF                │
│  ├─ GET  /incidents            ─► Incidents (TODO)           │
│  └─ GET  /audit                ─► Audit Logs (TODO)          │
│                                                                  │
│  Controllers:                                                   │
│  ├─ monitoring.controller.js                                   │
│  ├─ models.controller.js                                       │
│  ├─ alerts.controller.js                                       │
│  ├─ reports.controller.js                                      │
│  ├─ risk.controller.js                                         │
│  ├─ canary.controller.js                                       │
│  └─ ...                                                         │
│                                                                  │
│  Services & Utilities:                                          │
│  ├─ python.service.js ─► Python Metrics Engine                │
│  ├─ pdf.service.js    ─► PDF Generation                       │
│  ├─ org.service.js    ─► Organization Management              │
│  └─ logger.js         ─► Logging                               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Data Layer                                    │
│                                                                  │
│  ├─ MongoDB Atlas                                               │
│  │  ├─ Models Collection                                       │
│  │  ├─ Alerts Collection                                       │
│  │  ├─ Organizations Collection                                │
│  │  └─ Audit Logs Collection                                   │
│  │                                                               │
│  ├─ Python Governance Engine                                   │
│  │  ├─ canary_generator.py                                    │
│  │  ├─ canary_runner.py                                       │
│  │  ├─ gemini_client.py                                       │
│  │  ├─ predictor.py                                           │
│  │  ├─ validator.py                                           │
│  │  └─ metrics/ (bertscore, bias, drift, etc.)               │
│  │                                                               │
│  └─ Report Generation                                           │
│     ├─ PDF Service                                             │
│     └─ Report Data Preparation                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Frontend Component Integration Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                         Pages                                     │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Dashboard.tsx                                                   │
│  ├─ useEffect() ──► api.getDashboardStats()                    │
│  │                ──► /api/monitoring/realtime                  │
│  ├─ render() ──► displays activeModels, avgRiskScore, etc      │
│  └─ contains:                                                    │
│     ├─ AlertFeed (has separate API call)                        │
│     ├─ AccuracyTrendChart (has separate API call)              │
│     ├─ DriftScoreChart (has separate API call)                 │
│     ├─ BiasTopicChart (has separate API call)                  │
│     ├─ ComplianceGauge                                          │
│     └─ RegulationMapping                                        │
│                                                                   │
│  ModelInventory.tsx                                             │
│  ├─ useEffect() ──► api.getModelsList()                        │
│  │                ──► /api/models                               │
│  ├─ render() ──► displays models in grid                        │
│  └─ features: search, filter, lazy load                         │
│                                                                   │
│  ModelRegistry.tsx                                              │
│  ├─ form submission ──► api.registerModel()                    │
│  │                     ──► POST /api/models/register            │
│  └─ feedback: toast notifications, loading state               │
│                                                                   │
│  Reports.tsx                                                     │
│  ├─ button click ──► api.downloadReport()                      │
│  │                ──► GET /api/reports/download/:id            │
│  └─ feature: blob handling for file download                    │
│                                                                   │
│  IncidentLogs.tsx (TODO)                                        │
│  └─ ready for: api.getIncidents() ──► /api/incidents          │
│                                                                   │
│  AuditVault.tsx (TODO)                                          │
│  └─ ready for: api.getAuditLogs() ──► /api/audit              │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘


┌──────────────────────────────────────────────────────────────────┐
│                      Components                                    │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  AlertFeed.tsx                                                   │
│  ├─ useEffect() ──► api.getAlertFeed()                         │
│  │                ──► GET /api/alerts/feed                      │
│  └─ auto-refresh: 30 seconds                                    │
│                                                                   │
│  AccuracyTrendChart.tsx                                         │
│  ├─ useEffect() ──► api.getDriftMetrics()                      │
│  │                ──► GET /api/monitoring/drift                │
│  └─ renders: line chart with accuracy trend                     │
│                                                                   │
│  DriftScoreChart.tsx                                            │
│  ├─ useEffect() ──► api.getDriftMetrics()                      │
│  │                ──► GET /api/monitoring/drift                │
│  └─ renders: area chart with drift & similarity                │
│                                                                   │
│  BiasTopicChart.tsx                                             │
│  ├─ useEffect() ──► api.getBiasMetrics()                       │
│  │                ──► GET /api/monitoring/bias                 │
│  └─ renders: bar chart with topic accuracy                     │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow Example: Dashboard Loading

```
1. User navigates to Dashboard
   └─► Dashboard.tsx component mounts
       
2. useEffect hook runs
   └─► api.getDashboardStats() is called
       │
       ├─► Fetch to: http://localhost:5000/api/monitoring/realtime
       │   ├─ Method: GET
       │   ├─ Header: Authorization: Bearer {token}
       │   └─ Header: Content-Type: application/json
       │
       └─► Response received:
           {
             "success": true,
             "data": {
               "activeModels": 24,
               "avgRiskScore": 72,
               "totalAlerts": 18,
               "compliancePercentage": 87,
               "complianceScore": 78
             }
           }

3. State updated with dashboard data
   └─► setDashboardData(response.data)

4. Component re-renders with real data
   └─► StatsCard displays activeModels: 24
   └─► StatsCard displays avgRiskScore: 72
   └─► etc.

5. Child components also fetch data
   ├─► AlertFeed calls api.getAlertFeed()
   ├─► AccuracyTrendChart calls api.getDriftMetrics()
   ├─► DriftScoreChart calls api.getDriftMetrics()
   └─► BiasTopicChart calls api.getBiasMetrics()

6. All components render with real data
   └─► Dashboard is fully loaded
```

## API Call Pattern

```
Frontend Component
       │
       ├─ useState(data, setData)
       └─ useEffect(() => {
             fetch_data();
          }, [dependencies])
              │
              ├─ try {
              │   const response = await api.getXXX();
              │   setData(response.data);
              │ }
              ├─ catch (error) {
              │   console.error(error);
              │   toast({error message});
              │   setData(DEFAULT_DATA);
              │ }
              └─ finally {
                  setLoading(false);
                }
                  │
                  ├─ Success: Display real data
                  ├─ Error: Show toast + fallback data
                  └─ Loading: Show spinner/skeleton
```

## Request/Response Example

### Example 1: Get Dashboard Stats
```
REQUEST:
GET /api/monitoring/realtime HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGc...
Content-Type: application/json

RESPONSE (200 OK):
{
  "success": true,
  "user": "user_id_123",
  "data": {
    "activeModels": 24,
    "avgRiskScore": 72,
    "totalAlerts": 18,
    "compliancePercentage": 87,
    "complianceScore": 78
  }
}
```

### Example 2: Register Model
```
REQUEST:
POST /api/models/register HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "name": "GPT-Classifier-v3",
  "type": "LLM",
  "version": "3.0.0",
  "riskLevel": "medium",
  "sla": {
    "minAccuracy": 95,
    "maxLatency": 500
  }
}

RESPONSE (201 Created):
{
  "success": true,
  "message": "Model registered in registry",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "GPT-Classifier-v3",
    "type": "LLM",
    "orgId": "org_123",
    "status": "active",
    "version": "3.0.0",
    "riskLevel": "medium",
    "createdAt": "2026-01-15T14:32:15.000Z"
  }
}
```

### Example 3: Get Alerts
```
REQUEST:
GET /api/alerts/feed HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGc...
Content-Type: application/json

RESPONSE (200 OK):
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "modelId": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "GPT-Classifier-v3"
      },
      "severity": "critical",
      "message": "Model drift detected in production",
      "createdAt": "2026-01-15T14:32:15.000Z"
    },
    ...
  ]
}
```

## Error Handling Flow

```
API Call
    │
    ├─ Network Error
    │  └─ catch (error)
    │     ├─ console.error()
    │     ├─ toast("Failed to fetch")
    │     └─ setData(FALLBACK_DATA)
    │
    ├─ API Error (400, 401, 500)
    │  └─ catch (error)
    │     ├─ console.error()
    │     ├─ toast("API Error: {status}")
    │     └─ setData(FALLBACK_DATA)
    │
    └─ Success (200)
       └─ setData(response.data)
          ├─ render with real data
          └─ show success state
```

## Integration Checklist

- [x] API client created with all endpoints
- [x] Dashboard connected to /api/monitoring/realtime
- [x] ModelInventory connected to /api/models
- [x] ModelRegistry connected to /api/models/register
- [x] Reports connected to /api/reports/download
- [x] AlertFeed connected to /api/alerts/feed
- [x] AccuracyTrendChart connected to /api/monitoring/drift
- [x] DriftScoreChart connected to /api/monitoring/drift
- [x] BiasTopicChart connected to /api/monitoring/bias
- [x] IncidentLogs prepared for /api/incidents
- [x] AuditVault prepared for /api/audit
- [x] Error handling implemented
- [x] Loading states implemented
- [x] Toast notifications implemented
- [x] TypeScript types defined
- [x] Documentation created

---

## Key Points to Remember

1. **Centralized API Client**: All API calls go through [src/lib/api.js](aigaas-command-center-main/src/lib/api.js)
2. **Error Handling**: Every component gracefully handles API errors
3. **Fallback Data**: Default/mock data is used if API fails
4. **Auth Token**: Bearer token is sent in Authorization header
5. **Base URL**: All requests use `http://localhost:5000/api`
6. **No Backend Changes**: All backend functions remain unchanged

This architecture provides:
- ✅ Clean separation of concerns
- ✅ Reusable API client
- ✅ Consistent error handling
- ✅ Easy maintenance and updates
- ✅ Type safety with TypeScript
- ✅ Production-ready error management

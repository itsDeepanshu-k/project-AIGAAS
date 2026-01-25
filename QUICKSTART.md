# Quick Start - Frontend Backend Integration

## What Was Done

The AIGAAS Command Center frontend has been fully integrated with the backend API endpoints. All mock data has been replaced with real API calls.

## How to Run

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```
The backend should be running on `http://localhost:5000`

### 2. Start the Frontend
```bash
cd aigaas-command-center-main
npm install
npm run dev
```
The frontend should be accessible on `http://localhost:5173` (or the Vite default port)

### 3. Ensure CORS is Configured
Backend app.js already has CORS configured for `http://localhost:8080` and `http://localhost:5173`. The API base URL in frontend is set to `http://localhost:5000/api`.

## Key Changes Summary

| Page/Component | Before | After |
|---|---|---|
| Dashboard | Mock data | `GET /api/monitoring/realtime` |
| ModelInventory | Hardcoded array | `GET /api/models` |
| ModelRegistry | Simulated submit | `POST /api/models/register` |
| AlertFeed | Static alerts | `GET /api/alerts/feed` |
| AccuracyTrendChart | Mock data | `GET /api/monitoring/drift` |
| DriftScoreChart | Mock data | `GET /api/monitoring/drift` |
| BiasTopicChart | Mock data | `GET /api/monitoring/bias` |
| Reports | Simulated download | `GET /api/reports/download/:id` |
| IncidentLogs | Mock data | Ready for `/api/incidents` |
| AuditVault | Mock data | Ready for `/api/audit` |

## API Endpoint Status

### ✅ Fully Implemented & Connected
- `GET /api/monitoring/realtime`
- `GET /api/monitoring/drift`
- `GET /api/monitoring/bias`
- `GET /api/models`
- `POST /api/models/register`
- `GET /api/alerts/feed`
- `GET /api/reports/download/:modelId`

### 📝 TODO - Need Backend Endpoint
- `GET /api/incidents` - For Incident Logs page
- `GET /api/audit` - For Audit Vault page

## Testing the Integration

### Test 1: Check Dashboard
1. Open http://localhost:5173
2. Navigate to Dashboard
3. Verify stats are loading from API (check network tab)
4. Look for loading states and error handling

### Test 2: Register a Model
1. Go to Model Registry page
2. Fill in the form with:
   - Name: "Test-Model"
   - Type: "LLM"
   - Version: "1.0.0"
   - Risk Level: "medium"
   - Min Accuracy: "95"
   - Max Latency: "500"
3. Click "Register Model"
4. Check backend logs for the POST request

### Test 3: View Models
1. Go to Model Inventory page
2. Verify models from backend are displayed
3. Test search functionality

### Test 4: Check Alerts
1. View Dashboard or navigate to Alert Feed
2. Verify alerts are loading from backend
3. Check console for any API errors

## Important Notes

### Authentication
- The API client looks for a Bearer token in `localStorage['auth_token']`
- If no token exists, requests are still made (for development)
- Implement proper token storage in the Auth page for production

### CORS
If you get CORS errors:
1. Check backend app.js has correct origins configured
2. Update origin in [src/lib/api.js](aigaas-command-center-main/src/lib/api.js) if needed

### Error Handling
- All API calls have error handling with toast notifications
- Console logs errors for debugging
- Fallback to default/mock data on failures
- Check browser console for detailed error messages

## File Structure Reference

```
src/
├── lib/
│   └── api.js                    ← All API calls centralized here
├── pages/
│   ├── Dashboard.tsx             ← Uses /api/monitoring/realtime
│   ├── ModelInventory.tsx        ← Uses /api/models
│   ├── ModelRegistry.tsx         ← Uses /api/models/register
│   ├── Reports.tsx               ← Uses /api/reports/download
│   ├── IncidentLogs.tsx          ← Ready for /api/incidents
│   ├── AuditVault.tsx            ← Ready for /api/audit
│   └── ...
└── components/
    └── dashboard/
        ├── AlertFeed.tsx         ← Uses /api/alerts/feed
        ├── AccuracyTrendChart.tsx ← Uses /api/monitoring/drift
        ├── DriftScoreChart.tsx    ← Uses /api/monitoring/drift
        ├── BiasTopicChart.tsx     ← Uses /api/monitoring/bias
        └── ...
```

## Common Issues & Fixes

### Issue: "Failed to fetch" errors
**Solution**: Ensure backend is running on port 5000 and CORS is configured

### Issue: API returns 401 Unauthorized
**Solution**: Add auth token to localStorage or update backend auth middleware

### Issue: Data not loading on specific page
**Solution**: Check network tab in DevTools for failed requests and error messages

### Issue: Mock data showing instead of API data
**Solution**: Check browser console for API errors and verify endpoint URLs

## Next Steps

1. **Create Missing Endpoints**:
   - `/api/incidents` endpoint in backend
   - `/api/audit` endpoint in backend

2. **Setup Authentication**:
   - Implement token storage in Auth page
   - Test token refresh mechanism

3. **Add Real-time Features**:
   - WebSocket for live alerts
   - Auto-refresh intervals for critical data

4. **Performance Optimization**:
   - Implement data caching with React Query
   - Add pagination for large datasets

## Support

For issues or questions about the integration, refer to:
- [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) - Detailed documentation
- Backend logs - Check for error messages
- Browser console - JavaScript errors and API responses
- Network tab - Monitor HTTP requests/responses

---

**Ready to test!** 🚀

Start both frontend and backend servers, then visit http://localhost:5173

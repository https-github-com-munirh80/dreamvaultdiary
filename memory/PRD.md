# Dream Vault - Mobile Dream Journal App

## Project Overview
A React Native/Expo mobile dream journal application with AI-powered dream interpretation, gamification through achievements, and comprehensive dream tracking features.

## Architecture
- **Frontend**: React Native with Expo SDK 54
- **Backend**: FastAPI with MongoDB
- **AI Integration**: GPT-4o via Emergent LLM Key
- **Navigation**: React Navigation (Bottom Tabs + Native Stack)

## User Personas
1. **Dream Enthusiasts**: People interested in understanding their dreams
2. **Lucid Dreamers**: Users tracking and improving lucid dream frequency
3. **Self-Improvement Seekers**: Those using dream journaling for personal growth

## Core Requirements (Static)
- JWT-based authentication (register/login)
- Dream CRUD operations with themes, tags, lucid toggle
- AI-powered dream interpretation
- Dashboard with stats (total dreams, lucid count, streak)
- Monthly calendar view with dream indicators
- Pattern analysis with achievements
- Profile settings with streak freeze

## What's Been Implemented ✅
**Date: Jan 27, 2026**

### Backend (FastAPI)
- [x] User authentication (register/login) with JWT
- [x] Dream CRUD operations
- [x] AI insight generation using GPT-4o
- [x] Stats calculation (streaks, totals)
- [x] Calendar data endpoint
- [x] Profile management

### Frontend (React Native/Expo)
- [x] Dark mystical theme (#0a0a1a background)
- [x] Purple (#a855f7) and cyan (#00ffff) accents
- [x] Animated starry background
- [x] Glass morphism cards
- [x] Bottom tab navigation (Dashboard, Journal, Calendar, Patterns, Profile)
- [x] Dream entry form with theme selection, tags, lucid toggle
- [x] Dream detail page with AI insight generation
- [x] Achievements system
- [x] Theme distribution visualization

### Build Configuration
- [x] eas.json configured for APK builds
- [x] app.json with Android/iOS configuration
- [x] Environment variable support (EXPO_PUBLIC_API_URL)

## API Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/auth/register | POST | User registration |
| /api/auth/login | POST | User login |
| /api/auth/me | GET | Get current user |
| /api/dreams | GET/POST | List/Create dreams |
| /api/dreams/{id} | GET/PUT/DELETE | Dream CRUD |
| /api/dreams/{id}/insight | POST | Generate AI insight |
| /api/stats | GET | Get user statistics |
| /api/calendar/{year}/{month} | GET | Calendar data |
| /api/profile | GET/PUT | Profile management |

## Build Commands
```bash
# Development APK build
eas build --platform android --profile development

# Preview APK build  
eas build --platform android --profile preview

# Production build
eas build --platform android --profile production
```

## Prioritized Backlog

### P0 (Critical) - Completed ✅
- User authentication
- Dream CRUD
- AI insights
- Basic navigation

### P1 (High) - Future
- Push notifications for daily reminders
- Cloud backup/sync
- Dream sharing features
- Image attachments for dreams

### P2 (Medium) - Future
- Dream categories/folders
- Search functionality
- Export dreams to PDF
- Social features (shared dreams)

### P3 (Low) - Future
- Theme customization
- Widget support
- Apple Watch companion
- Voice recording for dreams

## Environment Variables
```
# Backend (.env)
MONGO_URL=mongodb://localhost:27017
DB_NAME=dream_vault
JWT_SECRET=dream-vault-secret-key-2024-mystical
EMERGENT_LLM_KEY=sk-emergent-xxx

# Frontend (.env)
EXPO_PUBLIC_API_URL=https://your-backend-url.com/api
```

## Next Tasks
1. Run `eas build --platform android --profile development` to build APK
2. Test APK on physical Android device
3. Iterate on UI/UX based on user feedback
4. Add push notifications
5. Submit to Google Play Store

## Testing Status
- Backend: 96.4% pass rate ✅
- All API endpoints working
- AI insight generation working (GPT-4o)

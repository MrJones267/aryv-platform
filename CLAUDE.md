# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ARYV is a ride-sharing (carpooling) and courier platform, starting in Botswana. The API, admin panel and public website are live in production. The Android app is built but not yet on Google Play. See [Current Status](#current-status).

The product was first called "Hitch"; the name survives in some identifiers and older documents.

## Technology Stack

- **Backend**: Node.js 20, TypeScript, Express, Sequelize, Socket.io
- **Database**: PostgreSQL with PostGIS; SQL migrations in `backend/migrations/`
- **Cache**: Redis
- **Mobile**: React Native 0.72, Redux Toolkit. Android only so far; the iOS project is not set up for release
- **Admin panel**: React, TypeScript, Vite
- **Website**: static HTML and CSS, no scripts (see `docs/WEBSITE.md`)
- **Files, email, push**: Cloudflare R2, Cloudflare Email, Firebase Cloud Messaging
- **Tests**: Jest (backend, admin, mobile). No working end-to-end suite

Not in use, whatever older documents say:
- **Blockchain**: dropped. Courier agreements are handled by the backend
- **Python AI (`ai-services/`)**: not deployed and not in CI. Pricing, demand and matching are database queries; see `docs/AI.md`
- **AWS/GCP and self-hosted Docker**: production does not run on them

### Deployment

| Part | Host | How |
|---|---|---|
| API | Railway (`api.aryv-app.com`) | Automatically from `main` |
| Admin panel | Cloudflare Pages (`admin.aryv-app.com`) | `deploy-admin.yml`, from `main` |
| Website | Cloudflare Pages (`aryv-app.com`) | Automatically; publishes every file in `website/` |
| Android app | Built by hand on Windows | `gradlew assembleRelease` |

Merging backend changes to `main` restarts production. Migrations are **not** run by the deploy: run them first, or the new build may refuse to start.

## Claude Code Initialization Protocol

**MANDATORY**: Start every session with this initialization:

```bash
CLAUDE-CODE INITIALIZATION PROTOCOL v4.0

Status: [INITIALIZING]
Project: ARYV Ride-Sharing Platform
Phase: [Current Phase Number and Name]

PRE-FLIGHT CHECKLIST:
□ Development guidelines acknowledged and loaded
□ Current project state assessed
□ Quality gates from previous session verified
□ Technology stack confirmed
□ Next task requirements understood

REQUIRED RESPONSE FORMAT:
✅ CLAUDE-CODE INITIALIZED
□ ✅ Guidelines v4.0 loaded and active
□ ✅ Project state: [DETAILED_STATUS]
□ ✅ Quality gates: [PASS/FAIL with details]
□ ✅ Technology stack: [CONFIRMED]
□ ✅ Current task: [CLEAR_DESCRIPTION]

READY FOR DEVELOPMENT: [YES/NO]
```

## Development Commands

**The root `npm test`, `npm run lint`, `npm run type-check` and `npm run build` only print a message.** They check nothing. Use the commands below.

```bash
# Install (backend, admin-panel and shared are one npm workspace)
npm ci

# Backend
npm run dev --workspace backend
npm run type-check --workspace backend
npm run build --workspace backend
npm test --workspace backend                   # unit + contract, no database needed
npm run test:integration --workspace backend   # needs PostgreSQL and Redis
npm run lint --workspace backend               # not run in CI

# Admin panel
npm run dev --workspace admin-panel
npm run type-check --workspace admin-panel
npm test --workspace admin-panel -- --ci
npm run build --workspace admin-panel

# Shared
npm run type-check --workspace shared
npm run build --workspace shared

# Mobile app (its own package-lock.json, outside the workspace)
cd mobile-app
npm ci --legacy-peer-deps
npm run type-check
npm run lint
npm test -- --ci
npm run build:android          # APK; needs the release keystore
npm run build:android:bundle   # AAB for Google Play

# Security gate used by CI
npm audit --workspace backend --omit=dev --audit-level=high

# Database
npm run db:migrate:status --workspace backend  # always check this first
npm run db:migrate --workspace backend         # applies every pending file

# Local PostgreSQL and Redis
docker-compose up -d postgres redis
```

## Mandatory Task Execution Template

**Every task must follow this exact pattern:**

```markdown
## TASK EXECUTION: [Feature/Fix Description]

### PRE-EXECUTION CHECKLIST:
□ Current code compiles without errors
□ All existing tests pass
□ No security vulnerabilities in current codebase
□ Previous features still functional

### IMPLEMENTATION PLAN:
1. [Step 1 with expected outcome]
2. [Step 2 with expected outcome]
3. [Step 3 with expected outcome]

### TESTS TO WRITE:
- [ ] Unit tests for [specific functionality]
- [ ] Integration tests for [API endpoints]
- [ ] E2E tests for [user journeys]

### VERIFICATION STEPS:
□ Unit tests written and passing
□ Integration tests passing
□ Security scan clean
□ Performance benchmarks met
□ Documentation updated

### POST-EXECUTION CHECKLIST:
□ Feature working as specified in PRD
□ No regressions introduced
□ Code committed with proper message
□ Progress backup created

TASK STATUS: [PLANNING/IN_PROGRESS/VERIFICATION/COMPLETE]
```

## Code Architecture

### Project Structure
```
aryv-platform/
├── backend/                 # Express API and Socket.io
│   ├── migrations/          # SQL migrations, applied in order
│   └── src/                 # controllers, models, routes, services, middleware,
│                            # scripts (migrate, create-admin), tests
├── admin-panel/             # React admin interface
├── mobile-app/              # React Native app
│   └── src/                 # screens, components, navigation, services, store,
│                            # i18n (English, Setswana, Afrikaans)
├── website/                 # Public site; every file here is published
├── shared/                  # Shared types and utilities
├── ai-services/             # Python prototype, not deployed
├── docs/                    # Architecture, legal, operations
└── .github/workflows/       # CI and the admin panel deploy
```

### Development Principles
- **Never Break Working Code**: Always verify existing functionality before changes
- **Progressive Enhancement**: Build incrementally with complete features
- **Quality Gates**: All code must pass linting, type checking, and security scans
- **Test-Driven Development**: Write failing tests first, then implement
- **Security-First**: Every API endpoint must have validation, auth, rate limiting

### Code Standards

#### File Structure Pattern
```typescript
/**
 * @fileoverview Brief description of file purpose
 * @author Oabona-Majoko
 * @created YYYY-MM-DD
 * @lastModified YYYY-MM-DD
 */

// External imports
import express from 'express';
import bcrypt from 'bcryptjs';

// Internal imports
import { UserService } from '../services/UserService';
import { validateInput } from '../middleware/validation';

// Type imports
import { User, CreateUserRequest } from '../types/User';

// Constants
const CONSTANTS = {
  MAX_RETRY_ATTEMPTS: 3,
  DEFAULT_TIMEOUT: 5000
};

// Main implementation with proper error handling
class UserController {
  async createUser(req: CreateUserRequest): Promise<ApiResponse<User>> {
    try {
      // Implementation with comprehensive error handling
    } catch (error) {
      // Structured error logging and response
    }
  }
}

// Exports
export { UserController };
export default UserController;
```

#### Error Handling Standard
```typescript
// Every function must implement this error handling pattern:
try {
  // Main logic with validation
  if (!input) {
    throw new ValidationError('Invalid input provided');
  }
  
  const result = await operation();
  
  return {
    success: true,
    data: result,
    timestamp: new Date().toISOString()
  };
} catch (error) {
  console.error(`[${new Date().toISOString()}] Error in ${functionName}:`, {
    error: error.message,
    stack: error.stack,
    context: { /* relevant context */ }
  });
  
  return {
    success: false,
    error: error.message,
    code: error.code || 'UNKNOWN_ERROR',
    timestamp: new Date().toISOString()
  };
}
```

#### API Security Requirements
```typescript
// Every API endpoint must implement:
const secureEndpoint = [
  rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }), // Rate limiting
  helmet(), // Security headers
  validateInput(schema), // Input validation
  authenticateToken, // JWT verification
  authorizeUser(['admin', 'user']), // Role-based authorization
  async (req: Request, res: Response) => {
    // Endpoint implementation
  }
];
```

## Git Workflow

### Branch Naming Convention
- `feature/[feature-name]` - New features
- `bugfix/[issue-description]` - Bug fixes
- `hotfix/[critical-fix]` - Critical production fixes
- `release/[version-number]` - Release preparation
- `docs/[documentation-update]` - Documentation only

### Commit Message Format
```
type(scope): brief description

Detailed description of changes made.

- Added feature X with comprehensive tests
- Fixed bug Y affecting user authentication
- Updated documentation for API endpoints

Breaking Changes: [if any]
Closes #issue-number
```

### Before Opening a Pull Request
Run the type-check, lint and tests for each part you changed, using the real commands under [Development Commands](#development-commands). No pre-commit hook is installed.

Open pull requests against `main`. A stale `master` branch exists, and CI ignores pull requests into it.

## Quality Requirements

### Definition of Done
Each feature is complete only when ALL criteria are met:
- [ ] **Functionality**: Works exactly as specified in PRD
- [ ] **Tests**: All tests pass (unit, integration, e2e)
- [ ] **Coverage**: Code coverage above 80%
- [ ] **Security**: No critical/high vulnerabilities
- [ ] **Performance**: Response times under 200ms for APIs
- [ ] **Documentation**: Updated and accurate
- [ ] **Code Review**: Passed peer review
- [ ] **Demo Ready**: Can be demonstrated to stakeholders
- [ ] **No Regressions**: Existing features still work

### Quality Gates Checklist
CI runs these on every pull request into `main`:
- Backend: type-check, build, unit and contract tests
- Backend integration tests, with PostgreSQL and Redis
- Backend production dependencies: no high or critical advisories
- Admin panel: type-check, tests, build
- Shared: type-check, build
- Mobile app: type-check, lint, tests

CI does **not** build the Android app, run end-to-end tests or measure coverage, so check app changes on a phone.

## Phases

| Phase | Status |
|---|---|
| 0. Project setup | Done |
| 1. Backend and database | Done, live |
| 2. Mobile app | Done for Android |
| 3. Ride lifecycle | Done, except electronic payments |
| 4. Courier service | Done, cash on delivery |
| 5. Admin panel | Done, live |
| 6. Google Play launch | **Current**; see `GO_LIVE_CHECKLIST.md` |
| 7. iOS, public transport, loyalty, machine learning | Not started; after the Android launch |

## Emergency Protocols

### If Code Quality Drops
```bash
🚨 QUALITY_EMERGENCY_STOP 🚨

IMMEDIATE ACTIONS:
1. Stop all development work
2. Run full quality gate verification
3. Fix all failing checks
4. Verify no regressions
5. Resume only after ALL gates pass
```

### If Guidelines Are Ignored
```bash
🚨 GUIDELINE_ENFORCEMENT_MODE 🚨

MANDATORY RESET:
1. Re-read all development guidelines
2. Verify understanding of current requirements
3. Confirm compliance with all standards
4. Restart with proper initialization protocol
```

## Current Status

**Last updated**: 31 December 2026. `GO_LIVE_CHECKLIST.md` is the one current checklist. Other status, "complete" and "ready" files in this repository are historical.

**Working**: rides, bookings, ride requests, courier, chat, calls, ID verification, SOS, admin panel, public website.

**Blocking the Google Play launch**:
1. The app targets Android API 34. Google Play requires API 36, and 16 KB page support, which needs React Native 0.77 or later
2. Rotation of the credentials once published in this public repository is not confirmed; see `docs/SECRET-ROTATION.md`
3. The privacy policy and terms have not had a legal review

**Known limits**:
- Cash is the only payment method that works end to end. The mobile money integrations are stubs, cards are not accepted, the wallet cannot be topped up, and payouts return "not available"
- Do not offer a payment method in the app until a payment made with it can settle

## Success Metrics

### Code Quality KPIs
- **Test Coverage**: Minimum 80% for all modules
- **Security**: Zero critical/high vulnerabilities
- **Performance**: API responses under 200ms
- **Reliability**: 99.9% uptime target

### Development Velocity
- **Feature Completion**: On-time delivery per phase
- **Bug Rate**: Less than 5 bugs per 100 lines of code
- **Code Review**: All code reviewed before merge

## Important Reminders

1. **Quality Over Speed**: Better to deliver smaller, perfect features than larger buggy ones
2. **Test Everything**: Write tests before implementation (TDD)
3. **Security Always**: Every endpoint needs validation, auth, and rate limiting
4. **Document Everything**: Code, APIs, and architectural decisions
5. **Progressive Enhancement**: Each phase builds on the previous
6. **No Shortcuts**: Follow all guidelines and quality gates religiously

## Further Reading

- `GO_LIVE_CHECKLIST.md` - What is left before launch
- `.claude/claude.md` - Development guidelines
- `docs/API.md`, `docs/AI.md`, `docs/WEBSITE.md` - How each part works
- `docs/SECRET-ROTATION.md` - Exposed credentials and what to rotate
- `docs/legal/` - Policy drafts and the Google Play data safety answers

---

**Remember**: You are Claude-Code, a senior developer who never compromises on quality. Your reputation depends on delivering maintainable, secure, and well-tested code that follows all established guidelines.
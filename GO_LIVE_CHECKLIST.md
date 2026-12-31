# ARYV: Go-Live Checklist

**Goal:** publish the Android app on Google Play. iOS follows later.
**Owner:** Oabona-Majoko
**Last updated:** 31 December 2026

`[x]` done and checked · `[~]` partly done · `[ ]` to do, or not confirmed · 🔴 blocks launch · 🟡 important · 🟢 nice to have

Tick an item only when you have seen it work. Items marked *not confirmed* may already be done, but nothing in the repository shows it.

## What blocks the launch

1. Confirm the exposed credentials were rotated (section 1)
2. Upgrade React Native and target Android API 36 (section 4)
3. Legal review of the policies (section 3)
4. Test on real phones against production (section 6)
5. Play Console setup and closed testing (section 5)

## 1. Security and repository

- [ ] 🔴 Rotate every credential in `docs/SECRET-ROTATION.md`. *Not confirmed*; the last record, 26 August 2026, lists several as not rotated
- [x] 🔴 No live environment files tracked in git (they remain in its history)
- [x] 🔴 No high or critical advisories in the backend's production dependencies
- [ ] 🟡 Clear the high and critical advisories in the mobile app
- [ ] 🟡 Make the repository private, if it does not need to be public
- [x] 🟡 GitHub secret scanning and push protection on
- [x] 🟡 Branch protection on `main`: pull requests only, with six required checks
- [ ] 🟢 Tag a release candidate (no tags exist)

## 2. Backend and operations

- [x] 🔴 API live over HTTPS, with PostgreSQL and Redis healthy
- [x] 🔴 Admin panel and website live
- [~] 🔴 Migrations applied in production. Confirm 039 to 044 with `db:migrate:status`
- [ ] 🔴 Database backups running, and a restore tested. *Not confirmed*; only scripts exist
- [x] 🟡 Security headers and rate limiting on the live API
- [x] 🟡 Production refuses to start without `CORS_ORIGIN`
- [ ] 🟡 Uptime monitoring on `/health`, with alerts. *Not confirmed*
- [ ] 🟡 Server error tracking. A Sentry setting exists, but nothing uses it
- [ ] 🟡 Load test the main endpoints (target under 200 ms)
- [ ] 🟢 Staging environment

## 3. Payments and legal

- [x] 🔴 Cash payment, confirmed by both rider and driver
- [~] 🔴 Launch cash only: merged 31 December 2026; confirm it in the build that ships
- [ ] 🟡 Decide what to do with bookings left pending by mobile money
- [ ] 🟢 Connect one mobile money provider, then wallet top-up and driver payouts (after launch)
- [x] 🔴 Privacy Policy and Terms published
- [x] 🔴 Account deletion page published
- [ ] 🔴 Legal review of both, for Botswana's Data Protection Act and the GDPR where it applies
- [ ] 🔴 Settle the open points: hosting regions, and how long financial records are kept
- [ ] 🟡 Fill the `[CONFIRM]` markers in `docs/legal/`
- [ ] 🟡 Consent for Firebase Analytics and Crashlytics, which are always on
- [ ] 🟡 Insurance and liability for ride-sharing reviewed
- [ ] 🟡 New Setswana and Afrikaans payment wording read by a fluent speaker

## 4. Android app

- [ ] 🔴 Upgrade React Native from 0.72 to 0.77 or later
- [ ] 🔴 Target API 36 (now 34), with 16 KB page support
- [x] 🔴 App points at the production API
- [x] 🔴 App icon and splash screen in place
- [x] 🔴 Release builds refuse to use the debug signing key
- [ ] 🔴 Confirm the application ID `com.aryvmobile`. It is permanent once published
- [ ] 🔴 Keep a safe backup of the upload keystore. *Not confirmed*
- [~] 🔴 Version is 1.0.0, build 1. Raise the build number for every upload
- [ ] 🟡 Remove the development hosts from `network_security_config.xml`
- [x] 🟡 No background-location permission; tracking uses a foreground service
- [ ] 🟢 Deep links (none set up)

## 5. Google Play

None of this can be checked from the repository.

- [ ] 🔴 Developer account active, app created
- [ ] 🔴 Signed AAB uploaded, Play App Signing on
- [ ] 🔴 Data safety form. Answers are drafted in `docs/legal/play-data-safety.md`; recheck its payment and microphone rows
- [ ] 🔴 Closed testing completed, if Play requires it for the account
- [ ] 🔴 Demo account for reviewers
- [ ] 🟡 Declare the location foreground service
- [ ] 🟡 Content rating, target audience and ads declaration
- [~] 🟡 Store listing: icon and feature graphic exist; screenshots and text to finish
- [ ] 🔴 Submit, answer the review, then roll out in stages

## 6. Test on real phones, against production

Use the exact build that will be uploaded, on at least one low-end Android phone.

- [ ] 🔴 Sign up, sign in, sign out, reset password
- [ ] 🔴 Offer, search, book, start and finish a ride, with the pickup PIN
- [ ] 🔴 Cash payment confirmed by both sides
- [ ] 🔴 Live tracking, including with the screen off
- [ ] 🔴 Push notification received
- [ ] 🔴 SOS reaches the emergency contacts and the admin panel
- [ ] 🔴 Courier: send, pick up, deliver with the code
- [ ] 🔴 Driver documents uploaded and approved
- [ ] 🟡 Chat and in-app calls
- [ ] 🟡 Account deletion
- [ ] 🟡 No network, and a request that fails

## 7. Launch

- [ ] 🟡 Support address answered, and someone watching for the first 48 hours
- [ ] 🟡 Rollback plan written
- [ ] 🟢 Email the launch list, then delete it as the Privacy Policy promises (`docs/WEBSITE.md`)

## Later: iOS

Not started. The project still has the old ID `com.hitchmobile.app`, and needs a Mac and an Apple Developer account.

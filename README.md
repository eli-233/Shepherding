# Shepherding
Care for His people.

A church follow-up app that helps leaders know who was present,
who was absent, and who needs to be followed up, with care.

## Features
- [x] Church setup: mother church, branches, branch nickname (optional), branch location (optional)
- [x] Church logo and background image upload
- [x] Leader login with title, fingerprint, and face recognition
- [x] Register member: known name (optional), first, last, other names
- [x] Multiple phone numbers, main number for SMS alerts
- [x] Invited by, department, Member / Student / Visitor status
- [x] Standard departments for all churches, plus add your own department
- [x] Assigned shepherd for every member
- [x] Service days: select days, rename services, number of services per day
- [x] Mark attendance by service, face recognition check-in
- [x] Search by known name, first name, or last name, suggestions from first letter
- [x] Absent alerts after missed services, with department and shepherd
- [x] Share follow-up to shepherd via WhatsApp, SMS, Instagram, Snapchat, Email
- [x] Mark as followed up with report, reminders until attended to
- [x] Access levels: full, department only, assigned only
- [x] Add leader, remove leader / shepherd who leaves the branch
- [x] Customise: light/dark mode, button and background colours, royal blue theme
- [x] Loading animation: three sheep and a shepherd, fading in and out
- [ ] Mobile app
- [ ] Laptop / web app (main view)

## Files
- `settings.json` - church, branches, departments, theme
- `register_member.py` - register a member
- `mark_attendance.py` - mark who is present
- `check_absent.py` - absent alerts and follow-up
- `leaders.py` - leaders, access levels, remove shepherd

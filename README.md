# Shepherding

**Open-source church attendance that helps leaders notice who's missing.**

Shepherding is a Python-based attendance and member care system for small to mid-size churches (50 members upward).

Most churches still use manual registers. They are slow, inaccurate, and leaders only realise a member has stopped coming weeks later. Shepherding fixes that.

## How it works

1. **Register once** - A member is registered with their name and a photo, with their consent.
2. **Walk in** - A camera at the main entrance of the auditorium recognises members as they arrive.
3. **Auto attendance** - Attendance is automatically saved to a database with date and time.
4. **Care alerts** - If a member is absent for 2-3 consecutive services, Shepherding alerts church leaders to follow up and check on them.

It's not just about counting people. It's about shepherding people.

## Who it's for

- Churches with 50+ members
- Churches that cannot afford commercial church management software
- Leaders who want accurate attendance and early follow-up

Built first in Accra, Ghana. Made open source for any church, anywhere.

## Tech Stack

- Python
- OpenCV / face recognition
- SQLite (V1), PostgreSQL planned
- WhatsApp / SMS alerts planned

## Roadmap

- [x] Project design
- [x] Member registration (name + photo)
- [ ] Face recognition at entrance
- [x] Automatic attendance logging
- [x] Absent member detection (2+ services)
- [ ] Leader dashboard
- [ ] WhatsApp / SMS absence alerts

## Privacy

Facial recognition is only used with member consent. Member photos and attendance data belong to the church and are stored in their own database. Shepherding does not sell or share member data.

## Status

In active development. Contributions, ideas, and feedback from churches and developers are welcome.

## License

MIT License - free for any church to use and modify.

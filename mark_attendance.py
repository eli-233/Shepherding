import csv
import os
from datetime import datetime

MEMBERS_FILE = "members.csv"
ATTENDANCE_FILE = "attendance.csv"
FIELDS = ["date", "service_name", "display_name", "first_name", "last_name", "department", "status"]

def get_members():
    if not os.path.exists(MEMBERS_FILE):
        print("No members registered yet.")
        return []
    with open(MEMBERS_FILE) as f:
        return list(csv.DictReader(f))

def display_name(member):
    return member["known_name"] if member["known_name"] else member["first_name"]

def search_members(members, text):
    text = text.lower()
    results = []
    for m in members:
        for field in ["known_name", "first_name", "last_name", "other_names"]:
            if m[field] and m[field].lower().startswith(text):
                results.append((m, field))
                break
    return results

def mark_attendance():
    members = get_members()
    if not members:
        return

    print("=== Mark Attendance ===")
    service_name = input("Service name (e.g. Sunday 1st Service): ").strip()
    today = str(datetime.now().date())
    present = []

    while True:
        text = input("\nType first letters of name (or 'done'): ").strip()
        if text.lower() == "done":
            break
        matches = search_members(members, text)
        if not matches:
            print("No suggestion found.")
            continue
        for i, (m, field) in enumerate(matches, 1):
            print(f"{i}. {display_name(m)} {m['last_name']} ({m['department']}) - matched by {field}")
        choice = input("Choose number: ").strip()
        if choice.isdigit() and 1 <= int(choice) <= len(matches):
            member = matches[int(choice) - 1][0]
            present.append(member)
            print(f"{display_name(member)} marked present.")

    file_exists = os.path.exists(ATTENDANCE_FILE)
    with open(ATTENDANCE_FILE, "a", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        if not file_exists:
            writer.writeheader()
        for m in present:
            writer.writerow({
                "date": today,
                "service_name": service_name,
                "display_name": display_name(m),
                "first_name": m["first_name"],
                "last_name": m["last_name"],
                "department": m["department"],
                "status": m["status"],
            })

    print(f"\nTotal present for {service_name}: {len(present)}")

if __name__ == "__main__":
    mark_attendance()

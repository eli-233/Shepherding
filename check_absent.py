import csv
import os
from datetime import datetime

MEMBERS_FILE = "members.csv"
ATTENDANCE_FILE = "attendance.csv"
FOLLOWUP_FILE = "followups.csv"

def get_members():
    if not os.path.exists(MEMBERS_FILE):
        return []
    with open(MEMBERS_FILE) as f:
        return list(csv.DictReader(f))

def get_present_keys():
    if not os.path.exists(ATTENDANCE_FILE):
        return set()
    today = str(datetime.now().date())
    present = set()
    with open(ATTENDANCE_FILE) as f:
        for row in csv.DictReader(f):
            if row["date"] == today:
                present.add((row["first_name"], row["last_name"]))
    return present

def display_name(m):
    return m["known_name"] if m["known_name"] else m["first_name"]

def check_absent():
    members = get_members()
    present = get_present_keys()
    absent = [m for m in members if (m["first_name"], m["last_name"]) not in present]

    print(f"=== Absent Alerts ({datetime.now().date()}) ===")
    if not absent:
        print("Everyone is present. No follow-up needed.")
        return

    for m in absent:
        name = display_name(m)
        note = ""
        if m["status"] == "Student":
            note = " (Student, may be in school)"
        elif m["status"] == "Visitor":
            note = " (Visitor)"
        print(f"\n- {name} {m['last_name']}{note}")
        print(f"  Department: {m['department']}")
        print(f"  Assigned Shepherd: {m['assigned_shepherd'] or 'Not assigned'}")
        print(f"  Phone: {m['phones']}")
        print(f"  Share text: Please follow up on {name} {m['last_name']} from {m['department']}. They were absent from service today.")
        print("  Status: Not Yet Followed Up")

    print(f"\nTotal absent: {len(absent)}")

    if input("\nMark someone as followed up? (y/n): ").strip().lower() == "y":
        name = input("Known/First name of person followed up: ").strip()
        reason = input("Report / reason they missed service: ").strip()
        file_exists = os.path.exists(FOLLOWUP_FILE)
        with open(FOLLOWUP_FILE, "a", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=["date", "name", "reason", "followed_up"])
            if not file_exists:
                writer.writeheader()
            writer.writerow({
                "date": str(datetime.now().date()),
                "name": name,
                "reason": reason,
                "followed_up": "yes",
            })
        print(f"{name} marked as Followed Up.")

if __name__ == "__main__":
    check_absent()

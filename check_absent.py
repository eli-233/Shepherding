import csv
import os
from datetime import datetime

MEMBERS_FILE = "members.csv"
ATTENDANCE_FILE = "attendance.csv"

def get_members():
    if not os.path.exists(MEMBERS_FILE):
        print("No members registered yet.")
        return []
    with open(MEMBERS_FILE) as f:
        reader = csv.DictReader(f)
        return [row["name"] for row in reader]

def get_present_today():
    if not os.path.exists(ATTENDANCE_FILE):
        return set()
    today = str(datetime.now().date())
    present = set()
    with open(ATTENDANCE_FILE) as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row["date"] == today:
                present.add(row["name"])
    return present

if __name__ == "__main__":
    members = get_members()
    present = get_present_today()
    absent = [name for name in members if name not in present]

    print(f"=== Absent Today ({datetime.now().date()}) ===")
    if not absent:
        print("Everyone is present. No follow-up needed.")
    else:
        for name in absent:
            print(f"- {name}  -> follow up")
        print(f"\nTotal absent: {len(absent)}")

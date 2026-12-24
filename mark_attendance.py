import csv
import os
from datetime import datetime

FILE = "attendance.csv"

def mark_attendance():
    print("=== Shepherding: Mark Attendance ===")
    name = input("Member name: ").strip()
    
    if not name:
        print("Name is required.")
        return

    today = datetime.now().date()
    file_exists = os.path.exists(FILE)

    with open(FILE, "a", newline="") as f:
        writer = csv.writer(f)
        if not file_exists:
            writer.writerow(["name", "date"])
        writer.writerow([name, today])

    print(f"Marked {name} present for {today}.")

def view_today():
    if not os.path.exists(FILE):
        print("No attendance recorded yet.")
        return

    today = str(datetime.now().date())
    print(f"\n=== Present Today ({today}) ===")
    
    with open(FILE) as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row["date"] == today:
                print(f"- {row['name']}")

if __name__ == "__main__":
    print("1. Mark attendance")
    print("2. View today's attendance")
    choice = input("Choose 1 or 2: ")

    if choice == "1":
        mark_attendance()
    elif choice == "2":
        view_today()
    else:
        print("Invalid choice.")

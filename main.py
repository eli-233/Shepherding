import csv
import os
from mark_attendance import mark_attendance, view_today
from check_absent import get_members, get_present_today
from church_setup import run_setup_if_needed
from datetime import datetime

def register_member():
    print("\n=== Register Member ===")
    name = input("Member name: ").strip()
    if not name:
        print("Name is required.")
        return
    file_exists = os.path.exists("members.csv")
    with open("members.csv", "a", newline="") as f:
        writer = csv.writer(f)
        if not file_exists:
            writer.writerow(["name"])
        writer.writerow([name])
    print(f"Registered {name}.")

def check_absent():
    members = get_members()
    present = get_present_today()
    absent = [n for n in members if n not in present]
    print(f"\n=== Absent Today ({datetime.now().date()}) ===")
    if not absent:
        print("Everyone is present.")
    else:
        for name in absent:
            print(f"- {name} -> follow up")

config = run_setup_if_needed()
while True:
    print("\n=== Shepherding ===")
    print("1. Register member")
    print("2. Mark attendance")
    print("3. View today's attendance")
    print("4. Check absent members")
    print("5. Exit")
    choice = input("Choose: ")

    if choice == "1":
        register_member()
    elif choice == "2":
        mark_attendance()
    elif choice == "3":
        view_today()
    elif choice == "4":
        check_absent()
    elif choice == "5":
        print("Goodbye.")
        break
    else:
        print("Invalid choice.")

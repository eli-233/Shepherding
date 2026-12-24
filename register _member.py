import csv
import os
from datetime import datetime

FILE = "members.csv"

def register_member():
    print("=== Shepherding: Register Member ===")
    name = input("Full name: ").strip()
    phone = input("Phone number: ").strip()
    photo = input("Photo filename (e.g. ama.jpg): ").strip()

    if not name:
        print("Name is required.")
        return

    file_exists = os.path.exists(FILE)

    with open(FILE, "a", newline="") as f:
        writer = csv.writer(f)
        if not file_exists:
            writer.writerow(["name", "phone", "photo", "registered_on"])
        writer.writerow([name, phone, photo, datetime.now().date()])

    print(f"Registered {name} successfully.")

def list_members():
    if not os.path.exists(FILE):
        print("No members registered yet.")
        return

    with open(FILE) as f:
        reader = csv.DictReader(f)
        print("\n=== Members ===")
        for row in reader:
            print(f"- {row['name']} | {row['phone']} | {row['photo']}")

if __name__ == "__main__":
    print("1. Register member")
    print("2. List members")
    choice = input("Choose 1 or 2: ")

    if choice == "1":
        register_member()
    elif choice == "2":
        list_members()
    else:
        print("Invalid choice.")

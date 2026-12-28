import csv
import os
import json

MEMBERS_FILE = "members.csv"
SETTINGS_FILE = "settings.json"

FIELDS = [
    "known_name", "first_name", "last_name", "other_names",
    "phones", "invited_by", "department", "status",
    "assigned_shepherd", "branch_name"
]

def load_departments():
    if os.path.exists(SETTINGS_FILE):
        with open(SETTINGS_FILE) as f:
            return json.load(f).get("departments", [])
    return ["Not Yet in a Department"]

def register_member():
    print("=== Register Member ===")
    known_name = input("Known Name / Nickname (optional): ").strip()
    first_name = input("First Name: ").strip()
    last_name = input("Last Name: ").strip()
    other_names = input("Other Names (optional): ").strip()

    phones = []
    phone = input("Mobile Number for SMS alerts: ").strip()
    if phone:
        phones.append(phone)
    while input("Add another number? (y/n): ").strip().lower() == "y":
        extra = input("Extra number: ").strip()
        if extra:
            phones.append(extra)

    invited_by = input("Invited By (optional): ").strip()

    departments = load_departments()
    print("\nDepartments:")
    for i, dept in enumerate(departments, 1):
        print(f"{i}. {dept}")
    choice = input("Choose department number: ").strip()
    department = departments[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(departments) else "Not Yet in a Department"

    print("\nStatus: 1. Member  2. Student  3. Visitor")
    status_choice = input("Choose status number: ").strip()
    status = {"1": "Member", "2": "Student", "3": "Visitor"}.get(status_choice, "Member")

    assigned_shepherd = input("Assigned Shepherd (optional): ").strip()
    branch_name = input("Branch Name (optional): ").strip()

    display_name = known_name if known_name else first_name
    row = {
        "known_name": known_name,
        "first_name": first_name,
        "last_name": last_name,
        "other_names": other_names,
        "phones": ";".join(phones),
        "invited_by": invited_by,
        "department": department,
        "status": status,
        "assigned_shepherd": assigned_shepherd,
        "branch_name": branch_name,
    }

    file_exists = os.path.exists(MEMBERS_FILE)
    with open(MEMBERS_FILE, "a", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        if not file_exists:
            writer.writeheader()
        writer.writerow(row)

    print(f"\n{display_name} registered successfully as {status} in {department}.")

if __name__ == "__main__":
    register_member()

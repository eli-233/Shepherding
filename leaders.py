import csv
import os

LEADERS_FILE = "leaders.csv"
FIELDS = ["title", "name", "role", "department", "branch_name", "access_level"]

# role -> access_level
ROLES = {
    "Senior Pastor": "full",
    "Associate Pastor": "full",
    "Follow-Up Head": "full",
    "Follow-Up Assistant": "full",
    "Follow-Up Secretary": "full",
    "Department Head": "department_only",
    "Shepherd": "assigned_only",
}

def add_leader():
    print("=== Add Leader ===")
    title = input("Title (Pastor/Brother/Sister/Elder/Deacon/Bishop): ").strip()
    name = input("Name: ").strip()
    print("\nRoles:")
    roles = list(ROLES.keys())
    for i, role in enumerate(roles, 1):
        print(f"{i}. {role}")
    choice = input("Choose role number: ").strip()
    role = roles[int(choice) - 1] if choice.isdigit() and 1 <= int(choice) <= len(roles) else "Shepherd"
    department = ""
    if role == "Department Head":
        department = input("Department they can see only: ").strip()
    branch_name = input("Branch Name (optional): ").strip()

    row = {
        "title": title,
        "name": name,
        "role": role,
        "department": department,
        "branch_name": branch_name,
        "access_level": ROLES[role],
    }
    file_exists = os.path.exists(LEADERS_FILE)
    with open(LEADERS_FILE, "a", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        if not file_exists:
            writer.writeheader()
        writer.writerow(row)
    print(f"\n{title} {name} added as {role} ({ROLES[role]} access).")

def remove_leader():
    if not os.path.exists(LEADERS_FILE):
        print("No leaders yet.")
        return
    with open(LEADERS_FILE) as f:
        leaders = list(csv.DictReader(f))
    for i, leader in enumerate(leaders, 1):
        print(f"{i}. {leader['title']} {leader['name']} - {leader['role']}")
    choice = input("Number to remove (e.g. shepherd left the branch): ").strip()
    if choice.isdigit() and 1 <= int(choice) <= len(leaders):
        removed = leaders.pop(int(choice) - 1)
        with open(LEADERS_FILE, "w", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=FIELDS)
            writer.writeheader()
            writer.writerows(leaders)
        print(f"{removed['title']} {removed['name']} removed. Reassign their members to another shepherd.")

if __name__ == "__main__":
    print("1. Add Leader\n2. Remove Leader / Shepherd")
    action = input("Choose: ").strip()
    if action == "1":
        add_leader()
    elif action == "2":
        remove_leader()

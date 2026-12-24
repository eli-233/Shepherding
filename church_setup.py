import json
import math
import os

SETTINGS_FILE = "settings.json"

RANGES = [
    "1 - 150",
    "151 - 500",
    "501 - 1,000",
    "1,001 - 1,500",
    "1,501 - 5,000",
    "5,001 - 10,000",
    "10,001 - 20,000",
    "More than 20,000",
]

def run_setup_if_needed():
    if os.path.exists(SETTINGS_FILE):
        with open(SETTINGS_FILE) as f:
            return json.load(f)
    print("\n=== First-time Church Setup ===")
    print("How many members does your church have?")
    for i, label in enumerate(RANGES, start=1):
        print(f"{i}. {label}")
    choice = int(input("Choose a range: "))
    total = int(input("Enter your total number of members: "))
    print("\nHow many members should one shepherd handle?")
    print("We suggest 10. Smaller means closer care, e.g. 5.")
    per_shepherd = int(input("Enter number: "))
    needed = math.ceil(total / per_shepherd)
    print(f"\nAt {per_shepherd} members per shepherd, you need {needed} shepherds for {total} members.")
    shepherds = int(input("How many shepherds do you actually have? "))
    actual = math.ceil(total / shepherds)
    while actual > per_shepherd:
        print(f"\nWarning: With {shepherds} shepherds, each will handle {actual} members, more than your target of {per_shepherd}.")
        print("Add more shepherds, or increase your target.")
        shepherds = int(input("How many shepherds do you actually have? "))
        actual = math.ceil(total / shepherds)
    config = {
        "range": RANGES[choice - 1],
        "total_members": total,
        "per_shepherd": per_shepherd,
        "shepherds": shepherds
    }
    with open(SETTINGS_FILE, "w") as f:
        json.dump(config, f, indent=2)
    print("\nSetup saved. Your church is ready.")
    return config

if __name__ == "__main__":
    run_setup_if_needed()
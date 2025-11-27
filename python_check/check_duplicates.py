from collections import Counter

# Read and split comma-separated codes from file
with open("text/codes.txt", "r") as file:
    content = file.read()
    codes = [code.strip() for code in content.split(",") if code.strip()]  # remove spaces and skip blanks

# Count occurrences
code_counts = Counter(codes)

# Find duplicates
duplicates = [code for code, count in code_counts.items() if count > 1]

# Output result
if duplicates:
    print("Duplicate codes found:")
    for code in duplicates:
        print(f"- {code} (count: {code_counts[code]})")
else:
    print("No duplicate codes found. ✅ All codes are unique.")
    print("Total unique codes:", len(code_counts))


# terminal put "python3 python_check/check_duplicates.py" to run the script
# Ensure you have a file named "codes.txt" with comma-separated codes in the same directory
# Example content of codes.txt:
# A123, B456, C789, A123, D012, B456
# This will output the duplicate codes and their counts, or confirm that all codes are unique.
# Note: This script assumes that the file "codes.txt" exists in the same directory as the script.
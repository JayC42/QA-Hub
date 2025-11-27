# Change this to your file name
filename = "text/codes.txt"

# Read the file content
with open(filename, "r", encoding="utf-8") as file:
    text = file.read()

# Count words (split by whitespace)
words = text.split()
word_count = len(words)

# Count letters only (alphabetic characters)
letters_only = [char for char in text if char.isalpha()]
letter_count = len(letters_only)

# Count all characters including spaces, punctuation, etc.
total_characters = len(text)

# Output results
print(f"Total words: {word_count}")
print(f"Total letters (A-Z, a-z): {letter_count}")
print(f"Total characters (letters + spaces + symbols): {total_characters}")

# terminal put "python3 python_check/text_count.py" to run the script
# Ensure you have a file named "my_text.txt" with your text content in the same directory
# Example content of my_text.txt:

"""Number guessing game.

Guess a randomly chosen number between 1 and 100.
"""

from __future__ import annotations

import random


def play() -> bool:
    """Run one round. Returns False if input ends early."""
    secret = random.randint(1, 100)
    attempts = 0

    print("I'm thinking of a number between 1 and 100.")
    print("Can you guess it?\n")

    while True:
        try:
            raw = input("Your guess: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nGame interrupted.")
            return False

        try:
            guess = int(raw)
        except ValueError:
            print("Please enter a whole number.")
            continue

        if guess < 1 or guess > 100:
            print("Stay between 1 and 100.")
            continue

        attempts += 1

        if guess < secret:
            print("Too low!")
        elif guess > secret:
            print("Too high!")
        else:
            noun = "attempt" if attempts == 1 else "attempts"
            print(f"Correct! You got it in {attempts} {noun}.")
            return True


def main() -> None:
    if not play():
        return

    while True:
        try:
            again = input("\nPlay again? (y/n): ").strip().lower()
        except (EOFError, KeyboardInterrupt):
            print("\nThanks for playing!")
            return

        if again in {"y", "yes"}:
            print()
            if not play():
                return
        elif again in {"n", "no"}:
            print("Thanks for playing!")
            return
        else:
            print("Please answer y or n.")


if __name__ == "__main__":
    main()

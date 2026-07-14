#!/usr/bin/env python3
"""A simple number guessing game."""

import random

QUIT_COMMANDS = {"q", "quit", "exit"}


def play():
    secret = random.randint(1, 100)
    attempts = 0

    print("Welcome to the Guessing Game!")
    print("I'm thinking of a number between 1 and 100.")
    print("Type q, quit, or exit to leave the game.\n")

    while True:
        try:
            raw = input("Enter your guess: ").strip().lower()
        except EOFError:
            print("\nGoodbye!")
            return False

        if raw in QUIT_COMMANDS:
            print("Exiting the game. Goodbye!")
            return False

        try:
            guess = int(raw)
        except ValueError:
            print("Please enter a valid whole number (or q to quit).")
            continue

        attempts += 1

        if guess < secret:
            print("Too low! Try again.")
        elif guess > secret:
            print("Too high! Try again.")
        else:
            print(f"\nCorrect! You guessed it in {attempts} attempt(s).")
            return True


def main():
    while True:
        if not play():
            break
        try:
            again = input("\nPlay again? (y/n): ").strip().lower()
        except EOFError:
            print("\nThanks for playing!")
            break
        if again in QUIT_COMMANDS or again not in ("y", "yes"):
            print("Thanks for playing!")
            break
        print()


if __name__ == "__main__":
    main()

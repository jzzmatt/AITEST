#!/usr/bin/env python3
"""A simple number guessing game."""

import random


def play():
    secret = random.randint(1, 100)
    attempts = 0

    print("Welcome to the Guessing Game!")
    print("I'm thinking of a number between 1 and 100.")
    print("Can you guess it?\n")

    while True:
        try:
            guess = int(input("Enter your guess: "))
        except ValueError:
            print("Please enter a valid whole number.")
            continue
        except EOFError:
            print("\nGoodbye!")
            return False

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
        if again not in ("y", "yes"):
            print("Thanks for playing!")
            break
        print()


if __name__ == "__main__":
    main()

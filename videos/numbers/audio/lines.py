W = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
THINGS = ["elephant", "puppies", "frogs", "fish", "butterflies", "bees", "ladybugs", "chicks", "balloons", "stars"]
S = [("hi", .5, [("hi", "Hi! I'm Pip!", .3), ("learn", "Let's learn to count!", .35), ("how", "Point to each one, and say the number.", .6)])]
for n, thing in enumerate(THINGS, 1):
    ask = "How many elephants?" if n == 1 else f"How many {thing}?"
    S.append((f"n{n}", .5, [(f"q{n}", ask, .4)] + [(f"c{n}_{i}", W[i - 1].capitalize() + ("!" if i == n else ","), .3 if i == n else .13) for i in range(1, n + 1)]
              + [(f"a{n}", f"{W[n - 1].capitalize()} {thing}!", .75)]))
S.append(("go", .5, [("down", "Now, let's count down!", .35)] + [(f"d{i}", W[i - 1].capitalize() + ("!" if i == 1 else ","), .3 if i == 1 else .13) for i in range(10, 0, -1)] + [("blast", "Blast off!", 1.9)]))
S.append(("end", .5, [("yay", "Hooray! You can count to ten!", .5), ("bye", "Bye bye!", 1.7)]))

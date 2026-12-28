def three(id, word, a, b, c):
    return (id, .55, [(id + "0", word, .75), (id + "1", a, .55), (id + "2", b, .55), (id + "3", c, 1.15)])
S = [
 ("hello2", .5, [("hi", "Hi! I'm Pip!", .4), ("no", "Oh no! Where did all the colors go?", .5), ("paint", "Come on! Let's paint them back!", .8)]),
 three("red", "Red!", "The apple is red.", "The strawberry is red.", "And the fire truck is red!"),
 three("orange", "Orange!", "The carrot is orange.", "The pumpkin is orange.", "And an orange is orange, too!"),
 three("yellow", "Yellow!", "The sun is yellow.", "The banana is yellow.", "And the little duck is yellow!"),
 three("green", "Green!", "The leaf is green.", "The broccoli is green.", "And the frog is green!"),
 three("blue", "Blue!", "The sky is blue.", "The ocean is blue.", "And look! I am blue, too!"),
 three("purple", "Purple!", "The grapes are purple.", "The eggplant is purple.", "And this butterfly is purple!"),
 ("quiz", .5, [("turn", "Now it's your turn!", .4),
   ("q1", "What color is the banana?", 1.9), ("a1", "Yellow!", .75),
   ("q2", "What color is the apple?", 1.9), ("a2", "Red!", .75),
   ("q3", "What color is the frog?", 1.9), ("a3", "Green! Great job!", .8)]),
 ("rainbow", .6, [("r0", "Red,", .12), ("r1", "orange,", .12), ("r2", "yellow,", .12), ("r3", "green,", .12), ("r4", "blue,", .12), ("r5", "and purple!", .4),
   ("bow", "Together, they make a rainbow!", .8), ("bye", "Bye bye!", 1.7)]),
]

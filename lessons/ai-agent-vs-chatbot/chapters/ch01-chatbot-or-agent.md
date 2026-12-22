---
title: "What Is an AI Agent? The Loop That Makes It More Than a Chatbot"
short_title: "Chatbot or agent?"
description: "What is an AI agent? A chatbot tells you how to book the table. An agent books it. See the loop inside every AI agent, step through it, and build one you can run in the page."
promise:
  - "You'll be able to say exactly what separates an agent from a chatbot, in one sentence."
  - "You'll watch an agent think, act and look, one step at a time."
  - "You'll finish a working agent loop in Python, and see it change its plan on its own."
  - "You'll know the three things that make an agent safe to trust."
---

# What Is an AI Agent? The Loop That Makes It More Than a Chatbot

:::{epigraph}
Feedback is the control of a system by reinserting into the system the results of its performance.
-- Norbert Wiener, *The Human Use of Human Beings*, 1950
:::

Ask a chatbot to book dinner and you get a helpful paragraph: check your calendar, call the restaurant, confirm the time. Ask an agent and you get a reservation.

That's the whole difference, and it's a bigger deal than it sounds. A chatbot talks. An agent does things, looks at what happened, and keeps going until the job is done.

In this lesson you'll see exactly where that difference lives. It isn't a smarter model. It's a small loop around the model, and by the end you'll have written one.

:::{figure} ../images/ag-twoways.png
:label: fig-ag-twoways
:kind: diagram
:alt: Two columns. On the left, a chatbot gets the goal "Book dinner for two this Friday" and writes a paragraph of advice. On the right, an agent gets the same goal, uses a calendar tool, then a booking tool, and ends with a confirmed table.
:see: Both columns start with the same errand, in blue. The purple boxes are the model deciding something. Orange is a tool being used, and green is what the tool gave back. Read each column from top to bottom.
:so: The chatbot's model runs once and hands you words. The agent's model runs again and again, and each time it sees what its last action did. That loop is what turns advice into a finished job.
:width: 100%

One errand, two very different endings.
:::

## Give it hands: tools

An agent needs two ingredients. The first is **tools**: things it's allowed to do. Read a calendar, search the web, send an email, book a table. An AI with no tools is a genius locked in a room with no door. It can only talk to you through the keyhole.

In a program, a tool is just a function. It takes an input and gives back a result. Here are two pretend ones, kept in a dictionary so they can be looked up by name. Press **Run**.

```{code-block} python
:class: run
:caption: Two tools: each one is a function with a name
tools = {
    "check_calendar": lambda day: f"{day} 7pm is free",
    "book_table": lambda when: f"Booked a table for 2, {when}",
}

print(list(tools))
print(tools["check_calendar"]("Friday"))
print(tools["book_table"]("Friday 7pm"))
```

```text
['check_calendar', 'book_table']
Friday 7pm is free
Booked a table for 2, Friday 7pm
```

Look at the last two lines. `tools["check_calendar"]("Friday")` means: find the tool called check_calendar, and run it on "Friday". A real agent does exactly this. The model picks a name and an input, and the program runs the tool with that name.

These tools are pretend, so the lesson runs anywhere. A real check_calendar would read your actual calendar. The shape is the same.

## The loop: think, act, look, repeat

The second ingredient is **a loop**. Think about what to do next. Do it. Look at what happened. Repeat until the job is done. Every agent, however fancy, runs on a loop you could draw on a napkin.

:::{figure} ../images/ag-loop.png
:label: fig-ag-loop
:kind: animation
:alt: An agent with the goal "Book dinner for two this weekend". A ring of three steps, think, act and look, lights up one at a time. A list of notes grows as tools answer: Friday is busy, Saturday is free, a table is booked.
:see: The blue box is the goal. The ring shows where the agent is in its loop: think in purple, act in orange, look in green. On the right are its notes, everything its tools have told it so far. The newest note is ringed in orange.
:do: Press **Next step** to move one step at a time, or **Play it all** to watch the whole job. Use **Back** to look at a step again.
:so: The look step is where the agent learns something. It tries Saturday only because its notes say Friday is busy. Take the notes away and it would check Friday forever.
:width: 100%

Friday is busy, so it tries Saturday. Nobody told it to.
:::

Here is that loop as a short program. One thing is pretend: `pretend_model` makes the choices with a few `if` lines. **In a real agent, that function is a call to an AI model**, like the ones behind ChatGPT or Claude. Everything else stays as it is. Press **Run**.

```{code-block} python
:class: run
:caption: Think, act, look, repeat
# The tools: things the agent is allowed to do. Each takes one input and gives back a result.
tools = {
    "check_calendar": lambda day: f"{day} 7pm is free",
    "book_table": lambda when: f"Booked a table for 2, {when}",
}

def pretend_model(goal, notes):
    # A real model makes this choice. Here it's written out, so you can see the loop.
    if not notes:
        return ("check_calendar", "Friday")
    if len(notes) == 1:
        return ("book_table", "Friday 7pm")
    return ("done", f"All set: {notes[-1]}")

goal = "Book dinner for two this Friday"
notes = []                                        # everything it has seen so far
for turn in range(1, 6):                          # never more than 5 turns
    action, detail = pretend_model(goal, notes)   # think
    if action == "done":
        print(detail)
        break
    result = tools[action](detail)                # act
    print(f"Turn {turn}: {action}({detail!r}) -> {result}")
    notes.append(result)                          # look, then go round again
```

```text
Turn 1: check_calendar('Friday') -> Friday 7pm is free
Turn 2: book_table('Friday 7pm') -> Booked a table for 2, Friday 7pm
All set: Booked a table for 2, Friday 7pm
```

Read the output from the top. It checked the calendar, used what it learned to book the table, then decided it was done. A chatbot stops after the first step and tells you to do the rest.

Now look at the loop. Three lines do all the work, and they're labeled: **think** asks the model what to do next, **act** runs the tool it picked, **look** saves the result in `notes`. The next time round, the model reads those notes. That's Wiener's feedback, from the top of this lesson: the results go back in.

There's one more thing in there: `range(1, 6)`. The loop gets five turns at most. If the model never says "done", the program still stops. Keep that in mind. It's the first of the brakes.

::::{exercise} Your turn: finish the loop
This agent has the act and look lines missing, so it never does anything and never learns anything. Press **Run** first: it checks Friday six times, then gives up. Fix the two lines marked in the comments. This time Friday is full, so a working agent has to notice that and book Saturday. Press **Check my code** to test it on a world it hasn't seen.

```{code-block} python
:class: run
:name: ag-finish-loop
def pretend_model(goal, notes):
    # A real model makes this choice. This one reads the last note, the way a model would.
    if not notes:
        return ("check_calendar", "Friday")
    last = notes[-1]
    if last.endswith("is full"):
        return ("check_calendar", "Saturday")
    if last.endswith("is free"):
        return ("book_table", last.replace(" is free", ""))
    return ("done", f"All set: {last}")

def run_agent(goal, tools):
    notes = []                                         # everything it has seen so far
    steps = []                                         # the tools it used, in order
    for turn in range(6):                              # never more than 6 turns
        action, detail = pretend_model(goal, notes)    # think
        if action == "done":
            return detail, steps
        steps.append(action)
        result = "?"                                   # act: change this line so the tool runs
        # look: add one line here, so the result goes into notes
    return "Gave up after 6 turns", steps

calendar = {"Friday": "Friday 7pm is full", "Saturday": "Saturday 7pm is free"}
tools = {
    "check_calendar": lambda day: calendar[day],
    "book_table": lambda when: f"Booked a table for 2, {when}",
}
answer, steps = run_agent("Book dinner for two this weekend", tools)
print(steps)
print(answer)
```

:::{dropdown} Stuck? A hint
The act line runs the tool the model picked: `result = tools[action](detail)`. The look line saves what came back, so the model can read it next turn: `notes.append(result)`. Put it at the same indent as the act line.
:::
::::

## Make it your own

Your loop is short, and it already handles worlds you didn't plan for. Now play with the world itself. Below is the same agent, with one extra tool it can use: send_message. You decide which evenings are free, which tools it has, and whether it must ask you first.

:::{figure} ../images/ag-build.png
:label: fig-ag-build
:kind: interactive
:alt: Controls for which evenings are free, which tools the agent has, whether it should also tell Sam, and whether it must ask first. Below, every turn of the agent's loop with its thought, its action and its result, and how it ended.
:see: The buttons at the top are the world. Green evenings are free, and orange tools are ones it may use. Below is what the agent did, one turn per box: what it thought, the tool it used, and what came back. The last box says how it ended.
:do: Make Friday and Saturday busy and Sunday free. Give it **send_message** and press **Also tell Sam the time**. Then turn on **Ask me before it books or sends** and answer its questions. Last, take away **check_calendar** and see what's left.
:so: You never told it which evening to book or when to text Sam. It worked that out from what its tools said. Take away its tools and it turns back into a chatbot, writing you instructions.
:width: 100%

The same loop, in a world you design.
:::

The moment you made Sunday the only free evening and asked it to tell Sam, you gave it an errand nobody had written out. It checked three evenings, booked the one that worked and sent the message. That's what people mean when they say an agent "works things out". The loop keeps putting real results in front of the model, and the model keeps choosing the next step.

## Why agents go wrong

The loop is the easy part. The hard parts are everything around it.

:::{figure} ../images/ag-around.png
:label: fig-ag-around
:kind: diagram
:alt: The think, act, look loop in the middle. Around it, three cards. What it may do without asking. What it reads before acting. How it knows it's finished. Each card says what goes wrong without it.
:see: The loop sits at the top. Each card below is one thing you have to decide when you build an agent, with what goes wrong if you skip it, in grey.
:so: An agent is only as trustworthy as these three decisions. The model inside can be brilliant and the agent can still book the wrong night, make up an answer, or never stop.
:width: 100%

Brakes, something to read, and a finish line.
:::

You've already met all three. The **Ask me** button was the brakes. The notes were what it reads: an agent with nothing real to read fills the gaps by making things up. And `range(1, 6)` was a finish line it can't ignore. When you build an agent of your own, these are the three questions to answer first.

## From here to a real agent

To turn this into a real agent, you change surprisingly little:

- **A real model instead of pretend_model.** The program sends the model the goal, the notes and a short description of each tool. The model answers with the name of a tool and its input, or says it's done.
- **Real tools.** check_calendar reads your actual calendar. book_table calls the restaurant's booking system.
- **Real brakes.** Anything that spends money, sends a message or deletes something waits for a person to say yes.

And what stays exactly the same:

- The loop: think, act, look, repeat.
- The notes, which are how it learns what happened.
- A limit on turns, so it always stops.

Once you've written the loop, the agents in the news stop being magic. Each is this loop, with a real model in the middle, more tools, and careful brakes.

## Check yourself

Five questions. They're graded as soon as you press the button, with a reason under each answer.

::::{quiz}
:id: learn-ai-agent-vs-chatbot
:title: Chatbot or agent, free lesson
1. What separates an agent from a chatbot?
- [ ] An agent uses a much bigger model
- [x] An agent can use tools, and runs in a loop that feeds each result back to the model
- [ ] An agent has been trained on more of the internet
- [ ] An agent answers faster
> The model can be exactly the same. The difference is the tools and the loop around it.
2. In the loop, what happens in the look step?
- [ ] The model reads your mind to guess what you want
- [ ] The tool runs for a second time, to be sure
- [x] The tool's result is saved in the notes, so the model reads it next turn
- [ ] The program prints the answer and stops
> Look is the feedback. Without it, every turn looks like the first one.
3. In the animation, why did the agent check Saturday?
- [ ] Saturday was written into its instructions
- [x] Its notes said Friday was busy, so it chose the next evening
- [ ] It always checks every evening of the week
- [ ] It picked an evening at random
> Nobody told it to try Saturday. It read the result of its last action and changed its plan.
4. You take away every tool. What does the agent do?
- [ ] It books the table anyway
- [ ] It crashes
- [x] It writes you instructions, the way a chatbot does
- [ ] It waits until you give the tools back
> With no way to act, all that's left is talking. A model with no tools is a chatbot.
5. Which of these is a brake?
- [ ] A bigger model
- [ ] A longer list of tools
- [x] Asking a person before it spends money or sends a message
- [ ] Removing the limit on turns
> Brakes are what it may not do alone. The turn limit is one too, which is why removing it is the wrong answer.
::::

## What you now know

- A chatbot runs its model once and gives you words. An agent runs its model in a loop and gets the job done.
- An agent needs two things: tools, which are functions it's allowed to run, and a loop: think, act, look, repeat.
- The look step is feedback. Saving each result where the model can read it is what lets an agent change its plan.
- In a real agent, the only pretend part of this lesson, pretend_model, becomes a call to an AI model.
- Trust comes from three things around the loop: brakes, something real to read, and a finish line.

In the masterclass, you build this loop with a real model and no framework in the way, give it real tools, a memory and a plan, plug it into apps you already use, and add the brakes that let you hand it a chore you hate and walk away.

---
title: "You Built the App. Nobody Came. Check This First."
short_title: "Vibe-coded app, no traffic"
description: "Your vibe-coded app works and nobody visits. Find out which gate is shut, get your first Lighthouse score, and hand your AI the fixes that matter most."
promise:
  - "You'll know the four places an app loses people, and which one to check first."
  - "You'll work out how many visitors you need for the number of members you want."
  - "You'll read a Lighthouse report, and know which fix to make first."
  - "You'll have a message to paste into Claude that makes the fixes with you."
---

# You Built the App. Nobody Came. Check This First.

:::{epigraph}
There is only one valid definition of business purpose: to create a customer.
-- Peter F. Drucker, *The Practice of Management*, 1954
:::

You described an app to an AI, and it built it. It's live. It works. You sent the link to a few friends, and they said it was great. Then nothing.

It's tempting to add another feature. Wait. First find out whether people can get to the app you already have, and what happens when they do. That takes free tools and about 20 minutes.

## Four gates

Every person who ends up using your app went through four gates, in this order.

:::{figure} ../images/nt-gates.png
:label: fig-nt-gates
:kind: diagram
:alt: Four boxes in a row joined by arrows. Found, opened, understood and joined. Each says what the visitor needs and what you see when that gate is shut.
:see: Read the boxes in order. Each one is something that has to go right for a stranger. The red line says what you'd notice if that gate were shut.
:so: "Nobody came" can mean four different problems. Adding a feature doesn't open any of these gates.
:width: 100%

Work from left to right. A shut gate hides everything after it.
:::

This lesson works on the second gate, and makes a start on the first and third, because you can test them today without a single visitor. If you've had no visits at all, start with the free check at [drlee.ai/tools/app-check](/tools/app-check). It shows you what a crawler sees when it opens your app.

## Why the gates come before the crowd

Say 1,000 people open your link. Some leave straight away. Some of the ones who stay sign up. Two shares decide how it turns out, and you multiply by each of them.

:::{algebra}
:caption: Visitors, times the share who stay, times the share of those who join, gives new members.
[in 1,000|visitors] × [w 0.40|stay] × [w 0.05|join] = [out 20|new members]
:::

:::{figure} ../images/nt-leaks.png
:label: fig-nt-leaks
:kind: interactive
:alt: Three sliders for visitors, the share who stay and the share who join. Below, the multiplication in colored boxes and three bars that shrink from everyone who opened the link to those who joined.
:see: The colored boxes are the same sum as above. The bars show the same people at each step: blue for everyone who opened the link, purple for those who stayed, green for those who joined.
:do: Move the second slider, **how many stay**, from 40 to 80. Then put it back and double the visitors instead.
:so: Keeping twice as many people on the page gives you the same result as finding twice as many visitors. One is a fix you make once. The other you have to keep paying for, in time or money.
:width: 100%

The starting numbers are made up. Later, a free tool like Google Analytics gives you your own.
:::

The same sum in Python. Press **Run**.

```{code-block} python
:class: run
:caption: The same 1,000 visitors, before and after a fix
visitors = 1000
join = 0.05                      # 5 in every 100 who stay

for stay in (0.20, 0.40, 0.80):  # the share who don't leave straight away
    members = visitors * stay * join
    print(f"{stay:.0%} stay: {members:.0f} new members")
```

```text
20% stay: 10 new members
40% stay: 20 new members
80% stay: 40 new members
```

The visitors never changed. Only what happened when they arrived.

::::{exercise} Your turn: how many visitors do you need?
Now go backward. You want a number of members. How many visitors does that take? Fix the line marked **change this line**, then press **Check my code**.

```{code-block} python
:class: run
:name: nt-visitors
def visitors_needed(customers, stay, join):
    return customers * stay * join      # change this line

print(visitors_needed(20, 0.40, 0.05))    # should be about 1000
print(visitors_needed(100, 0.80, 0.05))   # should be about 2500
```

:::{dropdown} Stuck? A hint
Going forward, you multiply visitors by `stay` and then by `join`. To undo that, divide by both. Put brackets around `stay * join` so Python works that part out first.
:::
::::

## Get your first score

[Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) is a free, open-source tool from Google that opens a page, tests it and gives it scores out of 100. From 90 up is good, 50 to 89 needs work, and below 50 is poor.

To have something to look at, we made a small app called **SplitIt**. You type the bill, say how many people there are, and it tells you what each one owes. We built it with mistakes that are easy to make, then ran Lighthouse on it. This is what came back.

:::{figure} ../images/nt-report.png
:label: fig-nt-report
:kind: diagram
:alt: Four score dials for SplitIt. Performance 70, Accessibility 63, Best Practices 100 and SEO 73. A table below says what each score checks and what was wrong.
:see: Each ring is one score. The more of the ring is filled, the higher the score. Orange means it needs work and green means good. The table says what each score checks and what Lighthouse found.
:so: The scores say where to look. The list under each score in the report says what to fix, and that list is the useful part.
:width: 100%

Real results: the middle of three Lighthouse 13.9.1 runs, using its phone settings, on our own test computer. The photo in the app is computer-made.
:::

Now yours:

1. Go to [pagespeed.web.dev](https://pagespeed.web.dev/). It's Google's page for running Lighthouse, with nothing to install.
2. Paste your app's public address and press **Analyze**.
3. Stay on the **Mobile** results, and write down the four scores and today's date. That's your "before".

If your app needs a sign-in, test its public home page. That's the page strangers see. And run it more than once: the scores move a little each time, because the internet does.

## Fix the biggest thing first

You don't need to fix everything. Watch what happened to SplitIt when we made five fixes, one at a time, and ran Lighthouse again after each.

:::{figure} ../images/nt-fixes.png
:label: fig-nt-fixes
:kind: animation
:alt: The same four score dials. Each step names one fix and shows the scores after it, with the changed scores outlined. By the last step all four are 100.
:see: The rings are the same four scores. The heading names the fix just made. Any score that changed is outlined in orange and tells you what it was before. The purple line is how long the biggest thing on the page took to show up.
:do: Press **Next step** to make one fix at a time, or **Play it all**.
:so: The first fix, one photo, moved Performance by 24 points. The next two together moved it by 6. Fix the biggest thing first, then test again.
:width: 100%

Real results for each version, each one the middle of three runs. Your app's list will be different.
:::

Why did one photo matter so much? Because the performance score is an average where some parts count more than others. Lighthouse times five things, turns each into a score, and gives each one [a weight](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring).

```{code-block} python
:class: run
:caption: SplitIt's performance score, before and after fixing the photo
# Lighthouse's five timings and how much each one counts (they add up to 1)
weights = {"first thing shows": 0.10, "page fills in": 0.10, "biggest thing shows": 0.25,
           "page is stuck": 0.30, "page jumps around": 0.25}

# The scores Lighthouse gave SplitIt for each timing, from 0 to 1
before = {"first thing shows": 0.78, "page fills in": 0.99, "biggest thing shows": 0.00,
          "page is stuck": 0.98, "page jumps around": 0.93}
after = dict(before)
after["biggest thing shows"] = 0.93       # the photo is small now

for name, scores in (("before", before), ("after", after)):
    total = sum(weights[k] * scores[k] for k in weights)
    print(f"{name:6} {total * 100:.0f}")
```

```text
before 70
after  94
```

Look at **biggest thing shows**. It counts for a quarter of the score, and SplitIt got zero for it. The names above are plain words for five standard ones you'll see in your report: First Contentful Paint, Speed Index, Largest Contentful Paint, Total Blocking Time and Cumulative Layout Shift.

## Hand the fixes to your AI

You vibe coded the app, so vibe code the fixes. In your Lighthouse report, copy the items it lists as problems. Then paste this into Claude Code, Lovable, Replit or whatever built your app, with your list at the end:

```text
Here are the problems Lighthouse found on the home page of my app.

Fix them one at a time, starting with the one that helps visitors most.
Before each fix, tell me in one plain sentence what is wrong and what you'll change.
Don't change how the app works. Don't remove anything without asking me.
Don't hide a problem just to raise the score.
After each fix, tell me how to check it myself.

The problems:
(paste your list here)
```

Then publish, run the test again, and write the new scores next to the old ones.

## What a good score won't do

A score of 100 doesn't bring anybody. It means that when somebody does come, your app isn't what turns them away. Being found, being understood and being chosen are the work that comes next. You now have a page that's ready for it.

## Check yourself

Five questions. They're graded as soon as you press the button, with a reason under each answer.

::::{quiz}
:id: learn-vibe-coded-app-no-traffic
:title: Vibe-coded app, no traffic, free lesson
1. Your app gets plenty of visits and almost nobody signs up. Which gate do you look at first?
- [ ] Found
- [x] Understood and joined, because people are already arriving
- [ ] None of them. You need more visitors
- [ ] The app needs more features
> People are getting there, so the link is being found. More visitors would meet the same shut gate.
2. 2,000 people open your link. Half stay, and 4 in 100 of those join. How many join?
- [ ] 80
- [x] 40
- [ ] 1,000
- [ ] 4
> 2,000 × 0.50 is 1,000 who stay. 1,000 × 0.04 is 40.
3. Why did fixing one photo raise SplitIt's Performance from 70 to 94?
- [ ] Lighthouse gives bonus points for small photos
- [ ] The photo was the only problem
- [x] The biggest thing on the page counts for a quarter of the score, and the photo had left it at zero
- [ ] The app loaded from a faster computer
> The photo was the biggest thing on the page. Largest Contentful Paint is 25% of the score, and it went from 0 to 0.93.
4. You run the test twice and get 81, then 84. What happened?
- [ ] The tool is broken
- [ ] Your app fixed itself
- [x] Scores move a little from run to run, so test more than once before you decide
- [ ] The second score is always the right one
> Conditions change from one run to the next. Look for changes bigger than the usual wobble.
5. Your app scores 100 in all four. What do you know?
- [ ] It will be first on Google
- [ ] Visitors are on their way
- [ ] Everyone who comes will sign up
- [x] It isn't slow or hard to read, and it still needs people to find it
> Lighthouse checks the page, not whether anybody is looking for it. That part is traffic, and it comes next.
::::

## What you now know

- **"Nobody came" is four different problems:** found, opened, understood, joined. Check them in order.
- **Members = visitors × the share who stay × the share who join.** Doubling who stays is as good as doubling who comes.
- **Lighthouse gives four free scores,** and a list of what to fix.
- **Fix the biggest thing first,** then test again. On SplitIt, one photo was worth 24 points.
- **A good score gets the page ready.** It doesn't bring the people.

Bringing the people is what the masterclass is about. AI agents do the setup, you learn to read the numbers, and you work on your own app the whole way: search and AI answers, tracking, the funnel, and then paid visitors, once the page is ready for them.

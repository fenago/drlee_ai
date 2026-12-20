// Everything the site records about a visit, in plain words. Names follow Google's own where Google has one,
// so its built-in reports pick them up. They're sent from public/track.js and lib/track.ts.
export const eventGroups: { name: string; events: [string, string, string][] }[] = [
  {
    name: "Buying",
    events: [
      ["view_item", "Opened a masterclass page", "Interest in one masterclass."],
      ["select_item", "Clicked on a masterclass", "Which ones catch their eye."],
      ["coupon_link", "Came in with a coupon link", "Your coupon got used as a link."],
      ["begin_checkout", "Started checkout", "Clicked Join and reached the payment page."],
      ["checkout_left", "Left checkout", "Got to the payment page and came back without paying."],
      ["checkout_failed", "Checkout didn't open", "Should stay at zero. If not, something is broken."],
      ["purchase", "Bought", "A finished sale, including free ones."],
      ["ask_bundle", "Asked about a bundle or a team", "Opened an email to you about it."],
    ],
  },
  {
    name: "Becoming a lead",
    events: [
      ["generate_lead", "Joined the newsletter", "From any sign-up form."],
      ["sign_up", "Made an account", "First time signing in."],
      ["login", "Signed in", "Came back to their account."],
      ["join_waitlist", "Asked to be told when one opens", "For masterclasses marked Soon."],
      ["chat_open", "Opened live chat", "Clicked the chat bubble."],
      ["chat_start", "Sent a chat message", "A conversation started."],
      ["email_click", "Clicked an email link", "Wanted to write to you."],
      ["leaving_note_shown", "Saw the newsletter card while leaving", "How often the card shows up."],
      ["leaving_note_closed", "Closed that card", "Compare this with how many joined."],
    ],
  },
  {
    name: "Exploring",
    events: [
      ["page_view", "Opened a page", "Every page, every time."],
      ["session_start", "Started a visit", "One person can visit many times."],
      ["first_visit", "Came for the first time", "Brand new people."],
      ["search", "Searched the catalog", "What they looked for is in Google Analytics and PostHog."],
      ["filter_catalog", "Used a catalog filter", "Like Open now or No coding."],
      ["idea_asked", "Typed in an idea", "Used the box on the front page."],
      ["idea_example", "Clicked an example idea", "On the front page."],
      ["open_module", "Opened a module", "Reading the outline closely."],
      ["demo_step", "Played with a demo", "The Module 1, Halfway, Capstone buttons."],
      ["open_sample_lab", "Opened a free sample lab", "Trying before buying."],
      ["scroll", "Read to the bottom of a page", "Got at least 90% of the way down."],
      ["click", "Left for another site", "Clicked a link that goes somewhere else."],
      ["user_engagement", "Stayed and looked around", "Google's own measure of attention."],
    ],
  },
  {
    name: "Reading the free chapter",
    events: [
      ["chapter_progress", "Reached a quarter, half, three quarters or the end", "How far readers get."],
      ["video_start", "Started the film", ""],
      ["video_complete", "Finished the film", ""],
      ["copy_code", "Copied code", "They're trying it themselves."],
      ["open_colab", "Opened the notebook in Colab", "They're running it."],
      ["zoom_picture", "Enlarged a picture", ""],
    ],
  },
  {
    name: "Trouble",
    events: [
      ["page_not_found", "Hit a missing page", "A broken link somewhere."],
      ["site_error", "Something broke on the page", "Worth asking Claude to look into."],
      ["theme_change", "Switched between light and dark", "Not trouble, just good to know."],
    ],
  },
];
export const keyEvents = ["purchase", "begin_checkout", "generate_lead", "sign_up", "join_waitlist"];

// Free lessons. Each one is a masterclass's first module, written out so anyone can read it.
// To add one: add an entry here. Its page appears at /learn/<slug> and in the sitemap.

export type Block =
  | { p: string }
  | { h: string }
  | { code: string; lang?: string; caption?: string }
  | { list: string[] };

export interface Lesson {
  slug: string;
  /** The masterclass this lesson comes from. */
  course: string;
  title: string;
  /** What people type into a search box. */
  searchTitle: string;
  description: string;
  minutes: number;
  /** Built with the masterclass chapter builder: visuals, Python that runs in the page, a quiz.
   *  Its page is public/learn-pages/<slug>.html, and the body below is not shown. */
  interactive?: boolean;
  body: Block[];
}

export const lessons: Lesson[] = [
  {
    slug: "build-an-llm-from-scratch",
    course: "large-language-models",
    interactive: true,
    title: "How ChatGPT works: build a word guesser and train it on your own words",
    searchTitle: "How to build an LLM from scratch: the first step",
    description: "Every chatbot plays one game: guess the next word. Build the simplest version that works, train it on your own words, and see where ChatGPT comes from.",
    minutes: 20,
    body: [
      { p: "ChatGPT does one thing. It guesses the next word. Then it guesses the one after that, and the one after that, until it decides to stop. Everything you've felt from it, the jokes, the code, the patient explanations, comes out of that one game played extremely well." },
      { p: "That sounds too simple to be true, so let's prove it the only way that sticks: by building the dumbest possible word guesser and watching it talk." },
      { h: "The dumbest guesser that works" },
      { p: "Here's the idea. Read some text. For every word, write down every word that ever came right after it. To make a sentence, pick a starting word, then keep picking one of the words that has followed it before." },
      { code: "import random\nfrom collections import defaultdict\n\nwords = open(\"my_writing.txt\").read().lower().split()\n\n# For every word, remember every word that ever came right after it.\nnext_words = defaultdict(list)\nfor a, b in zip(words, words[1:]):\n    next_words[a].append(b)\n\n# Start somewhere, then keep guessing the next word.\nword = random.choice(words)\nsentence = [word]\nfor _ in range(15):\n    options = next_words.get(word)\n    if not options:\n        break\n    word = random.choice(options)\n    sentence.append(word)\n\nprint(\" \".join(sentence))", lang: "python", caption: "Save some of your own writing as my_writing.txt in the same folder, then run it." },
      { p: "Run it a few times. You'll get sentences that are almost right and completely wrong at the same time. Every pair of words makes sense. The sentence as a whole makes none. That's the first weird, funny sentence you ever made a machine say, and it's the ancestor of every chatbot you've used." },
      { h: "Why it falls apart" },
      { p: "Our guesser only looks one word back. When it sees \"the\", it has no idea whether the sentence is about a cat, a contract or a cake. It forgot everything before that word." },
      { p: "That's the whole story of language models since: finding better ways to look further back. Count pairs of words, then triples. Then swap counting for a neural network that learns which words matter. Then add attention, the trick that lets a model look back over thousands of words at once and decide which ones to pay attention to right now. That's the \"T\" in GPT: transformer." },
      { h: "What stays the same" },
      { list: [
        "It still guesses one word (more exactly, one token, a word or piece of a word) at a time.",
        "It still learns only from the text it was shown. Different text, different voice.",
        "It still picks with a little randomness, which is why the same question gets different answers.",
      ] },
      { p: "Once you've built the small one, the big one stops being magic. It becomes a list of upgrades you understand, each one fixing a weakness you've already watched happen." },
      { h: "Where this goes next" },
      { p: "In the masterclass you keep going from this file: tokenizers, embeddings, attention, then training your own small GPT until it holds a conversation. You build every piece, and you finish with a working chat you made from an empty file." },
    ],
  },
  {
    slug: "what-is-graphrag",
    course: "graphrag",
    title: "Why plain search misses the answer, and what GraphRAG does about it",
    searchTitle: "What is GraphRAG? A plain-English example",
    description: "Search finds pages with the right words and still misses answers that sit between documents. See GraphRAG's idea in a 30-line example you can run.",
    minutes: 6,
    body: [
      { p: "Your organization already knows the answer to most of its hardest questions. The trouble is that the answer is split across several documents, written by people who never met." },
      { p: "Ask a normal search box, or a normal chatbot hooked up to your files, and it does its best. It finds pages with the right words and hands them over. That works for \"what's our refund policy?\" It fails for \"why does this machine break every August?\"" },
      { h: "Watch plain search fail" },
      { p: "Here are three short documents. Together they explain the August breakdowns. None of them says the word \"August\"." },
      { code: "docs = {\n    \"service log\": \"Machine 4 is serviced every July by the July crew.\",\n    \"crew notes\": \"The July crew installs filter F-220 on every visit.\",\n    \"maker notice\": \"Filter F-220 was recalled in 2021. It clogs in summer heat.\",\n}\n\n# Plain search: which pages mention the word in the question?\nprint([name for name, text in docs.items() if \"august\" in text.lower()])  # []\n\n# A graph: the same facts as things and the links between them.\nlinks = [\n    (\"Machine 4\", \"serviced in\", \"July\"),\n    (\"Machine 4\", \"serviced by\", \"July crew\"),\n    (\"July crew\", \"installs\", \"F-220\"),\n    (\"F-220\", \"recalled for\", \"clogging in summer heat\"),\n]\n\ndef follow(start, steps=3):\n    path, here = [], start\n    for _ in range(steps):\n        hop = next((l for l in links if l[0] == here and l[2] != \"July\"), None)\n        if not hop:\n            break\n        path.append(hop)\n        here = hop[2]\n    return path\n\nfor a, rel, b in follow(\"Machine 4\"):\n    print(f\"{a} --{rel}--> {b}\")", lang: "python", caption: "Plain search finds nothing. Following the links finds the answer in three steps." },
      { p: "Search came back empty because the answer isn't on any page. It's in the connections: the machine is serviced in July, by a crew that installs a particular filter, and that filter was recalled for clogging in the heat. Three documents, one answer." },
      { h: "What GraphRAG adds" },
      { p: "RAG means retrieval-augmented generation: look things up first, then have the model answer using what it found. GraphRAG changes the looking-up part. Before anyone asks anything, it reads your documents and pulls out the things in them (machines, people, parts, dates) and how they're connected. That map is a knowledge graph." },
      { p: "When a question comes in, it can walk that map several steps deep instead of only matching words. And because every link came from a document, it can show you exactly where each step of the answer came from." },
      { h: "When you need it, and when you don't" },
      { list: [
        "You need it when answers depend on connections: investigations, contracts that reference each other, research, medical histories, company knowledge spread over years.",
        "You don't need it when one page usually holds the whole answer. Good plain search is cheaper, so start there and measure it first.",
      ] },
      { h: "Where this goes next" },
      { p: "In the masterclass you build it on a pile of documents you care about: scoring plain search first, then extracting the graph, then asking questions several steps deep and checking every answer against its sources." },
    ],
  },
  {
    slug: "ai-agent-vs-chatbot",
    course: "agentic-systems",
    title: "Chatbot or agent? The loop that makes the difference",
    searchTitle: "AI agent vs chatbot: what's the difference?",
    description: "A chatbot tells you how to book the table. An agent books it. See the four-step loop inside every AI agent, in a short program you can run.",
    minutes: 6,
    body: [
      { p: "Ask a chatbot to book dinner and you get a helpful paragraph: check your calendar, call the restaurant, confirm the time. Ask an agent and you get a reservation." },
      { p: "That's the whole difference, and it's a bigger deal than it sounds. A chatbot talks. An agent does things in the world, checks what happened and keeps going until the job is done." },
      { h: "Two ingredients" },
      { list: [
        "Tools: things it's allowed to do, like read a calendar, search the web, send an email or book a table. An AI with no tools is a genius locked in a room with no door.",
        "A loop: think about what to do next, do it, look at what happened, repeat. That's it. Every agent on earth, however fancy, runs on a loop you could draw on a napkin.",
      ] },
      { h: "The loop, in a program you can run" },
      { p: "Here a pretend model makes the choices so the program runs anywhere, with no account or key. In a real agent, those choices come from an AI model, and that's the only part that changes." },
      { code: "# The whole idea of an agent, with a pretend model so it runs anywhere.\ntools = {\n    \"check_calendar\": lambda day: \"Friday 7pm is free\",\n    \"book_table\": lambda when: f\"Booked a table for 2, {when}\",\n}\n\ndef pretend_model(goal, notes):\n    # A real model decides this. Here the choices are written out so you can see the loop.\n    if not notes:\n        return (\"check_calendar\", \"Friday\")\n    if len(notes) == 1:\n        return (\"book_table\", \"Friday 7pm\")\n    return (\"done\", f\"All set: {notes[-1]}\")\n\ngoal = \"Book dinner for two this Friday\"\nnotes = []\nwhile True:\n    action, detail = pretend_model(goal, notes)   # think\n    if action == \"done\":\n        print(detail)\n        break\n    result = tools[action](detail)                 # act\n    print(f\"{action}({detail!r}) -> {result}\")\n    notes.append(result)                           # look, then repeat", lang: "python", caption: "Think, act, look, repeat. Swap pretend_model for a real model and this is an agent." },
      { p: "Read the output and you can see the agent's work: it checked the calendar, used what it learned to book the table, then decided it was done. A chatbot stops after the first step and tells you to do the rest." },
      { h: "Why agents go wrong" },
      { p: "The loop is easy. The hard parts are everything around it: what it's allowed to do without asking, what it should read before acting (an agent with nothing to read makes things up), and how it knows when it's actually finished. That's where trust comes from." },
      { h: "Where this goes next" },
      { p: "In the masterclass you build this loop with a real model, give it real tools, turn it loose on your own files, and add the limits that let you hand it a chore and walk away." },
    ],
  },
  {
    slug: "should-you-fine-tune",
    course: "the-art-of-adaptation",
    title: "Should you fine-tune a model? Five questions before you rent a GPU",
    searchTitle: "Should I fine-tune an LLM? A five-question test",
    description: "Many people training models needed a better prompt, not a better model. Answer five questions to find out whether fine-tuning is worth your weekend.",
    minutes: 5,
    body: [
      { p: "Fine-tuning means taking a model that already knows a lot and training it a little more on your own examples, so it does one job your way. Done right, a small tuned model can beat a giant generic one at that job, for a fraction of the cost." },
      { p: "Done for the wrong reason, it's a weekend and a GPU bill spent fixing a problem a better sentence would have fixed. So before you start, answer these five questions honestly." },
      { h: "1. Have you really tried the prompt?" },
      { p: "Give the model clear instructions and three or four examples of exactly what you want, right in the prompt. If that gets you there, stop. You're done, and it cost nothing." },
      { h: "2. Is it missing knowledge, or missing a habit?" },
      { p: "If the model doesn't know your prices, policies or products, fine-tuning is the wrong tool. Facts change, and you'd have to retrain every time. Look things up at question time instead (that's what RAG is for). Fine-tuning is for habits: a tone, a format, a way of sorting, a judgment call made the same way every time." },
      { h: "3. Do you have good examples?" },
      { p: "You need real examples of the input and the answer you wanted, written or approved by someone who knows the job. You may need fewer than you think, but they have to be right, because the model will copy your mistakes faithfully." },
      { h: "4. Can you tell if it worked?" },
      { p: "Set aside a handful of examples the model never trains on, and decide now how you'll score them. Without that, you'll judge by feel, and feel is easily fooled by one good answer." },
      { h: "5. Does it need to be small, fast, cheap or private?" },
      { p: "This is where fine-tuning shines. A small open model, tuned on your job, can run on your own hardware, answer quickly and keep your data in-house. If none of that matters, a big model with a good prompt may be all you need." },
      { h: "Your answer" },
      { list: [
        "Mostly no to question 1 (you haven't tried) or \"knowledge\" on question 2: don't fine-tune yet.",
        "Yes to 3 and 4, and \"habit\" on 2: you're a good candidate.",
        "Yes to 5 as well: it's probably worth the weekend.",
      ] },
      { h: "Where this goes next" },
      { p: "In the masterclass you take a general model and, in one weekend on a rented GPU, turn it into an expert at your task, then prove it with a blind test against the model you started with." },
    ],
  },
  {
    slug: "run-an-llm-locally",
    course: "private-ai-lab",
    title: "Run a private ChatGPT on your own computer",
    searchTitle: "How to run an LLM locally, privately and free",
    description: "A whole AI model can live on your computer: no account, no monthly bill, nothing uploaded. Why you'd want one and how to have your first private conversation.",
    minutes: 5,
    body: [
      { p: "Think about what you typed into a free chatbot last week. A tax question with real numbers? A note about a health worry? Part of a work contract? Every time, you handed it to somebody else's computer." },
      { p: "It doesn't have to work that way. Open AI models, ones whose makers publish them for anyone to download, can run entirely on your own machine. Nothing leaves it. There's no account and no bill." },
      { h: "First, make your list" },
      { p: "Before installing anything, write down the things you'd never paste into a public chatbot: family finances, medical notes, client files, your journal. That list is the reason to build this, and it's what you'll point your private AI at." },
      { h: "Your first private conversation" },
      { list: [
        "Install a free local model runner. Ollama (ollama.com) and LM Studio (lmstudio.ai) are two popular ones, for Mac, Windows and Linux.",
        "Pick a small model from its library. Small ones download in minutes and run on an ordinary laptop. Bigger ones are smarter but need more memory.",
        "Turn off your Wi-Fi if you want proof, and start chatting. It still answers.",
      ] },
      { code: "ollama run gemma3", lang: "bash", caption: "With Ollama, one command downloads a small open model and starts a chat. Any model from its library works the same way." },
      { h: "What to expect" },
      { p: "A small model on a laptop won't match the biggest models in the cloud. It will be good at a lot of everyday work: summarizing, drafting, explaining, and answering questions about files you give it. And it's yours: your machine, your files, your rules." },
      { h: "Where this goes next" },
      { p: "In the masterclass you go from that first chat to a real private lab: picking the right model for your machine, letting it read your own folders, and setting it up for your household or office. No coding required." },
    ],
  },
];

export const getLesson = (slug: string) => lessons.find((l) => l.slug === slug);
export const lessonFor = (course: string) => lessons.find((l) => l.course === course);

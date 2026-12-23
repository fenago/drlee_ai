import Image from "next/image";
import Link from "next/link";
import { checkerLink } from "@/lib/courselabs";
import EmailSignup from "@/components/site/EmailSignup";
import PrivacyChoices from "@/components/site/PrivacyChoices";
import config from "@/config";

const groups: [string, [string, string][]][] = [
  ["Masterclasses", [["All masterclasses", "/catalog"], ["The Making of a Mind", "/courses/the-making-of-a-mind"], ["AI in your pocket", "/catalog#pocket"], ["No coding needed", "/catalog#leaders"], ["Bundles", "/catalog#bundles"]]],
<<<<<<< Updated upstream
  ["Good to know", [["How it works", "/#how"], ["Prices", "/#prices"], ["Payment plans", "/financing"], ["Ways to learn", "/modalities"], ["Free lessons", "/learn"], ["Hands-on labs (CourseLabs)", "/labs"], ["Will a model fit my computer?", "/tools/ollama-models"], ["What ate my Claude Code limit?", checkerLink("footer")], ["Become a partner", "/partners"], ["About Dr. Lee", "/#about"]]],
=======
  ["Good to know", [["How it works", "/#how"], ["Prices", "/#prices"], ["Payment plans", "/financing"], ["Ways to learn", "/modalities"], ["Free lessons", "/learn"], ["Hands-on labs (CourseLabs)", "/labs"], ["Can Google see my app?", "/tools/app-check"], ["Will a model fit my computer?", "/tools/ollama-models"], ["Become a partner", "/partners"], ["About Dr. Lee", "/#about"]]],
>>>>>>> Stashed changes
  ["Help", [["Support", "/support"], ["Email us", `mailto:${config.resend.supportEmail}`], ["Get the app", "/app"], ["Delete account", "/delete-account"]]],
  ["Legal", [["Terms and refunds", "/tos"], ["Privacy", "/privacy-policy"]]],
];

export default function Footer() {
  return (
    <footer className="on-dark bg-coal text-white">
      <section aria-labelledby="newsletter" className="bg-plum">
        <div className="wrap grid items-center gap-x-16 gap-y-8 py-16 lg:grid-cols-2">
          <div>
            <h2 id="newsletter" className="display text-4xl md:text-5xl">
              Get the next chapter free.
            </h2>
            <p className="mt-4 max-w-[46ch] text-lg text-white/80">My newsletter has free chapters, new masterclasses and what I&apos;m building right now. I only write when it&apos;s worth opening, and you can leave any time.</p>
          </div>
          <EmailSignup spot="band" />
        </div>
      </section>
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[4fr_8fr]">
        <div>
          <Image src="/DrLeeAI_Logo.png" alt={config.appName} width={180} height={60} className="h-14 w-auto [filter:invert(1)_brightness(2)]" />
          <p className="mt-5 max-w-[30ch] text-lg text-white/75">Everyone else uses AI. You&apos;ll build it.</p>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {groups.map(([t, links]) => (
            <div key={t}>
              <p className="font-bold">{t}</p>
              <ul className="mt-3">
                {links.map(([l, h]) => (
                  <li key={l}>
                    <Link href={h} className="block py-1.5 text-white/75 hover:text-aqua">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/15 py-6 text-sm text-white/65">
        <p>© {new Date().getFullYear()} Learning Science Inc. DrLee.ai is operated by Learning Science Inc.</p>
        <PrivacyChoices />
      </div>
    </footer>
  );
}

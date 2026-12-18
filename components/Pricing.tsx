import Link from "next/link";
import Formats from "@/components/site/Formats";
import Heading from "@/components/site/Heading";

const Pricing = () => (
  <section id="pricing" className="scroll-mt-20 bg-white py-24 dark:bg-slate-950 md:py-32">
    <div className="mx-auto max-w-7xl px-6 lg:px-8">
      <Heading pill="Investment in Your Future" title="Three Ways to" accent="Take Any Class">
        Same chapters, same finished project. Pick how much company you want while you build it.
      </Heading>
      <Formats />
      <p className="mt-12 text-center text-slate-600 dark:text-white/65">
        Want a bootcamp, or a class for your whole team?{" "}
        <a className="font-medium text-blue-600 hover:underline dark:text-blue-400" href="mailto:support@drlee.ai?subject=Bootcamp%20or%20team%20class">
          Email us
        </a>
        . See also{" "}
        <Link className="font-medium text-blue-600 hover:underline dark:text-blue-400" href="/financing">
          payment plans
        </Link>
        .
      </p>
    </div>
  </section>
);

export default Pricing;

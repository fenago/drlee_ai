import Formats from "@/components/site/Formats";

const Pricing = () => (
  <section className="scroll-mt-20 bg-page py-20 md:py-28" id="pricing">
    <div className="wrap">
      <h2 className="h-lg text-hi">Three ways to take any class</h2>
      <p className="mt-4 max-w-[58ch] text-lg text-mid">Same chapters, same finished project. Pick how much company you want while you build it.</p>
      <div className="mt-12">
        <Formats />
      </div>
      <p className="mt-10 text-mid">
        Want a bootcamp, or a class for your whole team?{" "}
        <a className="text-act underline underline-offset-4" href="mailto:support@drlee.ai?subject=Bootcamp%20or%20team%20class">
          Email us
        </a>{" "}
        and we&apos;ll plan it with you. See also{" "}
        <a className="text-act underline underline-offset-4" href="/financing">
          payment plans
        </a>
        .
      </p>
    </div>
  </section>
);

export default Pricing;

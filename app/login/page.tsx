import { Metadata } from "next";
import HeaderNew from "@/components/landing/HeaderNew";
import Footer from "@/components/Footer";
import SignIn from "@/components/site/SignIn";

export const metadata: Metadata = { title: "Sign in | DrLee.ai", description: "Sign in or create your DrLee.ai account.", robots: { index: false, follow: true } };

export default function Login() {
  return (
    <>
      <HeaderNew />
      <main className="bg-paper text-ink">
        <section className="wrap min-h-[75vh] pb-24 pt-[130px] md:pt-[160px]">
          <SignIn />
        </section>
      </main>
      <Footer />
    </>
  );
}

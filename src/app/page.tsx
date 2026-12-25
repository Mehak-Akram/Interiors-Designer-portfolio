import Header from "@/components/layout/Header";
import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import About from "@/components/sections/About";
import Portfolio from "@/components/sections/Portfolio";
import ProjectDetails from "@/components/sections/ProjectDetails";
import Process from "@/components/sections/Process";
import Pricing from "@/components/sections/Pricing";
import Principles from "@/components/sections/Principles";
import Testimonials from "@/components/sections/Testimonials";
import FAQ from "@/components/sections/FAQ";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      {/* Back-to-top anchor. It must live at the document top, not on the
          sticky <header>: a sticky element's "#top" resolves to where it is
          currently pinned, so the logo link would not move the page. */}
      <span
        id="top"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 block h-px w-px"
      />
      <Header />
      <main>
        <Hero />
        <Stats />
        <About />
        <Portfolio />
        <ProjectDetails />
        <Process />
        <Pricing />
        <Principles />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

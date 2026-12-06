import Header from "./Header";
import Hero from "./Hero";
import Work from "./Work";
import HowIWork from "./HowIWork";
import Journey from "./Journey";
import { Beyond, Contact } from "./Closing";
import Flight from "./Flight";
import CaseDialog from "./CaseDialog";

export default function Site() {
  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-navy focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to the work
      </a>
      <Header />
      <main>
        <Hero />
        <Work />
        <HowIWork />
        <Journey />
        <Beyond />
        <Contact />
      </main>
      <Flight />
      <CaseDialog />
    </>
  );
}

import "./invitation.css";
import Palace from "./Palace";
import Baraat from "./Baraat";
import ScratchDate from "./ScratchDate";
import Venue from "./Venue";
import Timeline from "./Timeline";
import Countdown from "./Countdown";
import Footer from "./Footer";

export default function Invitation() {
  return (
    <main className="invite">
      <Palace />

      <ScratchDate />

      <Baraat />

      <Countdown />

      <Venue />

      <Timeline />

      <Footer />
    </main>
  );
}

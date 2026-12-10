import Gates from "./Gates";
import Invitation from "./invitation/page";

// viewport-fit=cover lets the button sit above the phone's home-indicator
// area via env(safe-area-inset-bottom). Set here so only this page gets it.
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#a3653a" };

// The invitation is already rendered behind the temple doors; the camera
// travels down the corridor and it comes forward through the far arch.
export default function Home() {
  return (
    <Gates>
      <Invitation />
    </Gates>
  );
}

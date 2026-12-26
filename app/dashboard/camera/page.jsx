import { getPrefs } from "../../lib/prefs.jsx";
import CameraView from "../../ui/dashboard/camera/cameraView.jsx";

export const metadata = { title: "Live camera" };

export default function CameraPage() {
  const lang = getPrefs().lang;
  return <CameraView lang={lang} />;
}

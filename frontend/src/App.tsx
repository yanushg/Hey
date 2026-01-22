import { Route, Routes, Navigate } from "react-router-dom";
import Shell from "./components/Shell";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Preferences from "./pages/Preferences";
import Venue from "./pages/Venue";
import PeopleHere from "./pages/PeopleHere";
import MatchExplain from "./pages/MatchExplain";

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/preferences" element={<Preferences />} />
        <Route path="/venue" element={<Venue />} />
        <Route path="/venue/:venueId/people" element={<PeopleHere />} />
        <Route path="/match/:userId" element={<MatchExplain />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}

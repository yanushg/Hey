import { Route, Routes, Navigate } from "react-router-dom";
import Shell from "./components/Shell";
import RequireAuth from "./components/RequireAuth";

import Login from "./pages/Login";
import Landing from "./pages/Landing";
import Preferences from "./pages/Preferences";
import Venue from "./pages/Venue";
import PeopleHere from "./pages/PeopleHere";
import MatchExplain from "./pages/MatchExplain";
import Signup from "./pages/Signup"

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/pass" element={<ForgotPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/welcome"
          element={
            <RequireAuth>
              <Landing />
            </RequireAuth>
          }
        />

        <Route
          path="/"
          element={<Navigate to="/welcome" replace />}
        />

        <Route
          path="/preferences"
          element={
            <RequireAuth>
              <Preferences />
            </RequireAuth>
          }
        />
        <Route
          path="/venue"
          element={
            <RequireAuth>
              <Venue />
            </RequireAuth>
          }
        />
        <Route
          path="/venue/:venueId/people"
          element={
            <RequireAuth>
              <PeopleHere />
            </RequireAuth>
          }
        />
        <Route
          path="/match/:userId"
          element={
            <RequireAuth>
              <MatchExplain />
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}

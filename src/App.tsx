import type { ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { TabBar } from "./components/TabBar.tsx";
import { ImportScreen } from "./screens/ImportScreen.tsx";
import { LibraryScreen } from "./screens/LibraryScreen.tsx";
import { ReviewScreen } from "./screens/ReviewScreen.tsx";
import { TodayScreen } from "./screens/TodayScreen.tsx";
import { CianProvider } from "./state/store.tsx";

function WithTabs({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <main className="main">{children}</main>
      <TabBar />
    </div>
  );
}

export default function App() {
  return (
    <CianProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Routes>
          <Route
            path="/"
            element={
              <WithTabs>
                <TodayScreen />
              </WithTabs>
            }
          />
          <Route
            path="/library"
            element={
              <WithTabs>
                <LibraryScreen />
              </WithTabs>
            }
          />
          <Route
            path="/library/import"
            element={
              <WithTabs>
                <ImportScreen />
              </WithTabs>
            }
          />
          <Route
            path="/review"
            element={
              <div className="shell">
                <ReviewScreen />
              </div>
            }
          />
          <Route
            path="*"
            element={
              <WithTabs>
                <TodayScreen />
              </WithTabs>
            }
          />
        </Routes>
      </BrowserRouter>
    </CianProvider>
  );
}

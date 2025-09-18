import "./App.css";
import { Dashboard } from "./dashboard/Dashboard";
import { Navbar } from "./components/Navbar";

function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl p-6">
        <Dashboard />
      </main>
    </div>
  );
}

export default App;

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { Dashboard }from "./pages/Dashboard/Dashboard";
import { Library } from "./pages/Library/LibraryBrowser";
import { Statistics } from "./pages/Statistics/Statistics";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element ={<Dashboard />} />
          <Route path="/library" element={<Library />} />
          <Route path="/statistics" element={<Statistics/> }/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
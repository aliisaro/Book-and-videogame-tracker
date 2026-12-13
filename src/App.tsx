import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { UpdatePrompt } from "./components/UI/UpdatePrompt/UpdatePrompt";
import { Dashboard }from "./pages/Dashboard/Dashboard";
import { Library } from "./pages/Library/LibraryBrowser";
import { Statistics } from "./pages/Statistics/Statistics";
import { Notes } from "./pages/Notes/Notes";
import { Challenges } from "./pages/Challenges/Challenges";
import { Toast } from "./components/UI/Toast/Toast";
import { ConfirmDialog } from "./components/UI/ConfirmDialog/ConfirmDialog";
import { Tooltip } from "./components/UI/Tooltip/Tooltip";

function App() {
  return (
    <BrowserRouter>
      <UpdatePrompt />
      <Toast />
      <ConfirmDialog />
      <Tooltip />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element ={<Dashboard />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/library" element={<Library />} />
          <Route path="/statistics" element={<Statistics/> }/>
          <Route path="/challenges" element={<Challenges /> }/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
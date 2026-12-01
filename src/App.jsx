import { useRef } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Cover from "./components/Cover";
import DetailUndangan from "./components/DetailUndangan";

function App() {
  const audioRef = useRef(null);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Cover audioRef={audioRef} />} />
        <Route path="/" element={<Cover audioRef={audioRef} />} />

        <Route path="/detailundangan" element={<DetailUndangan />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

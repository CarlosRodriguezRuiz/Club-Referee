import { Routes, Route } from 'react-router-dom';

// Las páginas (árbitros, competiciones, designaciones…) se irán añadiendo en src/pages
function App() {
  return (
    <main>
      <Routes>
        <Route path="/" element={<h1>Club Referee</h1>} />
      </Routes>
    </main>
  );
}

export default App;

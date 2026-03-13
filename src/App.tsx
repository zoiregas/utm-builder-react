// src/App.tsx
import UTMForm from './components/UTMForm/UTMForm';
import './styles/app.css';

function App() {
  return (
    <main className="container">
      <h1>UTM Generator</h1>
      <UTMForm />
    </main>
  );
}

export default App;
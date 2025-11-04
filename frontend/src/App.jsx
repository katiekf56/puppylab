import Header from "./components/Header.jsx";
import Body from "./components/Body.jsx";
import Footer from "./components/Footer.jsx";

function App() {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#fffaf0", minHeight: "100vh" }}>
      <Header />
      <Body />
      <Footer />
    </div>
  );
}

export default App;

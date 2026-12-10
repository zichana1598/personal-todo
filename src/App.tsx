import "./App.css";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "./firebase";

function App() {
  async function handleLogin() {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    console.log(result.user);
  }

  return (
    <>
      <header className="home-header">
        <h1>Personal Todo</h1>
        <button className="home-login" onClick={handleLogin}>Log in</button>
      </header>
      <main className="home-main">
        <section className="home-intro">
          <h2>What can you do?</h2>
          <p>You can manage YOURSELF</p>
        </section>
        <section className="home-features">
          <p>Manage Todo</p>
          <p>Browse and save news articles</p>
        </section>
      </main>
      <footer></footer>
    </>
  );
}

export default App;

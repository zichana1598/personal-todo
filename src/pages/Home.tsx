import ThemeToggle from "../components/ThemeToggle";
import { Link } from "react-router";

function Home() {
  return (
    <>
      <header className="home-header">
        <h1>Personal Todo</h1>
        <div className="header-actions">
          <Link to="/login" className="home-login">Log in</Link>
          <ThemeToggle />
        </div>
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

export default Home;

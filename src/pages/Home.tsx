type HomeProps = {
  onLogin: () => void;
  pending: boolean;
  error: string | null;
};

function Home({ onLogin, pending, error }: HomeProps) {
  return (
    <>
      <header className="home-header">
        <h1>Personal Todo</h1>
        <button type="button" className="home-login" onClick={onLogin} disabled={pending}>
          Log in
        </button>
      </header>
      <main className="home-main">
        {pending && <p role="status">Signing in…</p>}
        {error && <p role="alert">{error}</p>}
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

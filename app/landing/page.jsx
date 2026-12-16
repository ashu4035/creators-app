import "./landing.css";
export default function Landing() {
  return (
    <main className="landing">
      <header className="between">
        <i />
        <span>Nav 1　　 Nav 2　　 Nav 3　　 Nav 4</span>
        <a href="/">Sign In</a>
        <a href="/">Join as a Creator</a>
      </header>
      <small>PLACEHOLDER EYEBROW TEXT</small>
      <h1>Lo-Fi Dummy Headline Goes Here</h1>
      <p>
        Placeholder supporting copy for the dummy landing page. This text stands
        in for real messaging until content is finalized.
      </p>
      <a href="/">Get Started</a> <a href="#image">Learn More</a>
      <div id="image">IMAGE PLACEHOLDER</div>
    </main>
  );
}

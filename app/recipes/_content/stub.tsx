export function StubRecipe() {
  return (
    <>
      <h2>Drafting in public</h2>
      <p>
        This recipe is sketched but not yet shipped. The shape will mirror the{" "}
        <a href="/recipes/nextjs-server-action">universal Server Action recipe</a>
        : quote with <code>sdk.getQuote</code>, sign on the client with the
        platform-native wallet, post with <code>OrderBookApi.sendOrder</code>.
      </p>
      <p>
        If you want this one next — open an issue or PR on the{" "}
        <a
          href="https://github.com/drew-dot-com/cow-cookbook"
          target="_blank"
          rel="noreferrer"
        >
          cookbook repo
        </a>
        .
      </p>
    </>
  );
}

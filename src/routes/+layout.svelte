<script>
  import '../app.css';
  /** @type {import('./$types').LayoutProps} */
  let { children, data } = $props();
</script>

<header class="site-header shell">
  <a class="brand" href="/"><span class="brand-icon" aria-hidden="true">±</span> Reputation</a>
  <nav aria-label="Account navigation">
    {#if data.signedIn}
      <a href="/account">My badge</a>
      <a href="/account/api-keys">API keys</a>
      <form method="POST" action="/sign-out"><button class="text-button" type="submit">Sign out</button></form>
    {:else}
      <a href="/sign-in">Sign in</a>
    {/if}
  </nav>
</header>
<main class="shell">{@render children()}</main>
<footer class="shell site-footer">Reputation <span aria-hidden="true">/</span> A badge you choose to share.</footer>

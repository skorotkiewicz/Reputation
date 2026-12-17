<script>
  import '../app.css';
  import { afterNavigate } from '$app/navigation';
  import Icon from '$lib/Icon.svelte';
  /** @type {import('./$types').LayoutProps} */
  let { children, data } = $props();
  let open = $state(false);
  afterNavigate(() => {
    open = false;
  });
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') open = false;
  }}
/>

{#snippet brand()}
  <a class="brand" href="/">
    <img src="/mark.svg" width="40" height="40" alt="" />
    Reputation
  </a>
{/snippet}

<header>
  <div class="shell bar">
    {@render brand()}
    <nav aria-label="Main">
      <div id="links" class:open>
        <a href="/#how-it-works">How it works</a>
        <a href="/#faq">FAQ</a>
        {#if data.signedIn}
          <a class="account" href="/account/activity">My activity</a>
          <a href="/account/api-keys">API keys</a>
          <form method="POST" action="/sign-out">
            <button class="text-button" type="submit">Sign out</button>
          </form>
        {:else}
          <a class="account" href="/sign-in">Sign in</a>
        {/if}
      </div>
      <a class="button dark" href={data.signedIn ? '/account' : '/sign-in?mode=register'}>
        {data.signedIn ? 'My badge' : 'Get started'}
        <Icon name="northeast" size={17} />
      </a>
      <button
        class="menu"
        aria-label="Toggle navigation"
        aria-expanded={open}
        aria-controls="links"
        onclick={() => (open = !open)}
      >
        <Icon name={open ? 'close' : 'menu'} size={24} />
      </button>
    </nav>
  </div>
</header>
<main>{@render children()}</main>
<footer class="shell">
  {@render brand()}
  <span>A badge you choose to share.</span>
</footer>

<style>
  header {
    position: relative;
    z-index: 2;
    background: var(--paper);
    border-bottom: 1px solid var(--line);
  }
  .bar,
  nav,
  #links,
  .brand,
  footer {
    display: flex;
    align-items: center;
  }
  .bar,
  footer {
    justify-content: space-between;
  }
  .bar {
    min-height: 88px;
  }
  .brand {
    gap: 0.55rem;
    font-size: 1.55rem;
    font-weight: 800;
    letter-spacing: -0.045em;
    color: var(--ink);
  }
  a {
    text-decoration: none;
  }
  nav {
    gap: 1.6rem;
    font-size: 0.96rem;
    font-weight: 600;
  }
  #links {
    gap: 2.25rem;
  }
  #links a,
  #links button {
    color: inherit;
  }
  #links a:hover,
  #links button:hover {
    color: var(--green);
  }
  .account {
    padding-left: 2.25rem;
    border-left: 1px solid #d6d6d0;
  }
  nav .button {
    min-height: 44px;
    padding: 0 1.25rem;
    font-size: 0.94rem;
  }
  .menu {
    display: none;
  }
  footer {
    padding-block: 2rem;
    color: var(--muted);
    font-size: 0.92rem;
    border-top: 1px solid var(--line);
  }
  footer .brand {
    font-size: 1.18rem;
  }
  footer img {
    width: 29px;
    height: auto;
  }
  @media (max-width: 900px) {
    #links {
      gap: 1.1rem;
    }
    .account {
      padding-left: 1.1rem;
    }
    nav {
      gap: 1rem;
    }
  }
  @media (max-width: 820px) {
    .bar {
      min-height: 72px;
    }
    .brand {
      font-size: 1.25rem;
      gap: 0.35rem;
    }
    .brand img {
      width: 32px;
      height: auto;
    }
    nav {
      gap: 0.65rem;
    }
    nav .button {
      font-size: 0.82rem;
      padding: 0 0.92rem;
      min-height: 38px;
      gap: 0.35rem;
    }
    .menu {
      display: grid;
      place-items: center;
      background: none;
      padding: 0.3rem 0 0.3rem 0.1rem;
      border: 0;
    }
    #links {
      display: none;
      position: absolute;
      inset: 100% 0 auto;
      padding: 1.4rem 6%;
      background: var(--paper);
      box-shadow: 0 16px 20px #12170412;
      border-block: 1px solid var(--line);
    }
    #links.open {
      display: grid;
    }
    .account {
      padding: 0;
      border: none;
    }
    footer {
      flex-direction: column;
      gap: 0.5rem;
    }
  }
  @media (max-width: 380px) {
    nav .button :global(svg) {
      display: none;
    }
  }
</style>

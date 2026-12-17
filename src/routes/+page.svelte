<script>
  /** @type {import('./$types').PageProps} */
  let { data } = $props();
</script>

<svelte:head><title>Reputation — Your own public badge</title></svelte:head>

<section class="hero">
  <div>
    <p class="eyebrow">A social badge inspired by The Orville</p>
    <h1>Your reputation.<br />One link.</h1>
    <p class="intro">Create a badge, share it, and let people tell you how today went. Anyone can see your badge; only signed-in accounts can vote.</p>
    <a class="button primary" href={data.signedIn ? '/account' : '/sign-in?mode=register'}>{data.signedIn ? 'My badge' : 'Create my badge'}</a>
  </div>
  <div class="panel sample">
    <p class="eyebrow">Example badge</p>
    <h2>Morning Coffee</h2>
    <p>Good coffee, good company.</p>
    <div class="totals" aria-label="32 plus votes, 2 minus votes">
      <span class="plus">+32</span><span class="minus">−2</span>
    </div>
    <p class="muted">18 distinct voters</p>
  </div>
</section>

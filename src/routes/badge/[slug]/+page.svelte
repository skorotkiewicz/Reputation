<script>
  import { enhance } from '$app/forms';
  import Badge from '$lib/Badge.svelte';
  import Icon from '$lib/Icon.svelte';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let copyStatus = $state('');

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(data.qr.href);
      copyStatus = 'Link copied.';
    } catch {
      copyStatus = 'Copy the URL from your browser’s address bar.';
    }
  }
</script>

<svelte:head><title>{data.badge.displayName} — Reputation</title></svelte:head>

<section>
  <Badge
    badge={data.badge}
    qr={data.qr}
    stats={data.stats}
    currentVote={data.currentVote}
    formId={data.voterAccount ? 'vote' : undefined}
  />
  {#if data.isOwner}
    <div class="actions">
      <button class="button primary" type="button" onclick={copyLink}>
        <Icon name="link" /> Copy badge link
      </button>
      <a class="button" href="/account"><Icon name="edit" size={17} /> Edit badge</a>
    </div>
    <p class="muted" aria-live="polite">
      {copyStatus || 'Share your link or QR code so others can vote.'}
    </p>
  {:else if data.voterAccount}
    <form method="POST" id="vote" use:enhance>
      <input type="hidden" name="voterAccount" value={data.voterAccount} />
      <input type="hidden" name="day" value={data.today} />
      <h2 aria-live="polite">
        {data.currentVote
          ? `You voted ${data.currentVote === 'PLUS' ? 'plus' : 'minus'} today.`
          : 'How did it go today?'}
      </h2>
      <p class="muted">
        Tap + or − to {data.currentVote ? 'switch your vote' : 'vote'}. You can change your vote
        until midnight UTC, but you can’t remove it.
      </p>
    </form>
  {:else}
    <a
      class="button primary"
      href={`/sign-in?next=${encodeURIComponent(`/badge/${data.badge.slug}`)}`}
    >
      Sign in to vote <Icon name="arrow" />
    </a>
  {/if}
  {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
  {#if data.history.length}
    <details>
      <summary>Your past votes on this badge</summary>
      <ul class="history">
        {#each data.history as vote (vote.day)}
          <li>
            <time datetime={vote.day}>{vote.day}</time>
            <strong class:minus={vote.direction === 'MINUS'}>
              {vote.direction === 'PLUS' ? 'Plus' : 'Minus'}
            </strong>
          </li>
        {/each}
      </ul>
    </details>
  {/if}
</section>

<style>
  section {
    max-width: 24rem;
    margin-inline: auto;
    text-align: center;
  }
  .actions,
  form,
  section > a,
  details {
    justify-content: center;
    margin-top: 2rem;
  }
  p {
    margin-top: 0.9rem;
  }
  summary {
    font-weight: 650;
  }
  strong {
    color: var(--green);
  }
  .minus {
    color: var(--red);
  }
</style>

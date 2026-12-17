<script>
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let copyStatus = $state('');

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      copyStatus = 'Link copied.';
    } catch {
      copyStatus = 'Copy the URL from your browser’s address bar.';
    }
  }
</script>

<svelte:head><title>{data.badge.displayName} — Reputation</title></svelte:head>

<section class="panel narrow badge">
  <p class="eyebrow">Public badge <span aria-hidden="true">/</span> @{data.badge.slug}</p>
  <h1>{data.badge.displayName}</h1>
  {#if data.badge.bio}<p class="bio">{data.badge.bio}</p>{/if}
  <div class="totals" aria-label={`${data.stats.plus} plus votes, ${data.stats.minus} minus votes`}>
    <span class="plus">+{data.stats.plus}</span><span class="minus">−{data.stats.minus}</span>
  </div>
  <p class="muted">{data.stats.people} distinct {data.stats.people === 1 ? 'voter' : 'voters'}</p>

  <div class="vote-area">
    {#if data.isOwner}
      <p class="muted">Share this link to let others vote on your badge.</p>
      <div class="actions">
        <button class="button primary" type="button" onclick={copyLink}>Copy badge link</button>
        <a href="/account">Edit badge</a>
      </div>
      <p class="muted" aria-live="polite">{copyStatus}</p>
    {:else if data.signedIn}
      <h2>How did it go today?</h2>
      <form method="POST" use:enhance class="actions">
        <input type="hidden" name="day" value={data.today} />
        <button class="button plus" name="intent" value="PLUS" aria-pressed={data.currentVote === 'PLUS'}>+ Vote</button>
        <button class="button minus" name="intent" value="MINUS" aria-pressed={data.currentVote === 'MINUS'}>− Vote</button>
        {#if data.currentVote}<button class="text-button" name="intent" value="withdraw">Undo today’s vote</button>{/if}
      </form>
      <p class="muted">You can change your vote today. A new voting day starts at midnight UTC.</p>
    {:else}
      <a class="button primary" href={`/sign-in?next=${encodeURIComponent(`/badge/${data.badge.slug}`)}`}>Sign in to vote</a>
    {/if}
    {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
    {#if data.history.length}
      <details>
        <summary>Your past votes on this badge</summary>
        <ul class="history">
          {#each data.history as vote (vote.day)}
            <li>
              <span><time datetime={vote.day}>{vote.day}</time> · {vote.direction === 'PLUS' ? '+' : '−'}</span>
              <form method="POST" use:enhance>
                <input type="hidden" name="day" value={vote.day} />
                <button class="text-button" name="intent" value="withdraw" aria-label={`Withdraw vote from ${vote.day}`}>Withdraw</button>
              </form>
            </li>
          {/each}
        </ul>
      </details>
    {/if}
  </div>
</section>

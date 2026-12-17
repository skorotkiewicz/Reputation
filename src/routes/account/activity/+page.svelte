<script>
  /** @type {import('./$types').PageProps} */
  let { data } = $props();
  const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

  /** @param {string} day */
  function displayDay(day) {
    return dateFormat.format(new Date(`${day}T00:00:00Z`));
  }

  /** @param {'given' | 'received'} view @param {number} [page] */
  function activityLink(view, page = 1) {
    const params = new URLSearchParams();
    if (view === 'received') params.set('view', 'received');
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `/account/activity?${query}` : '/account/activity';
  }
</script>

<svelte:head><title>My activity — Reputation</title></svelte:head>

<section class="panel activity">
  <p class="eyebrow">Your account</p>
  <h1>My activity</h1>
  <p class="muted">A private history of your badge activity. Dates and daily totals use UTC.</p>

  <nav class="views" aria-label="Activity views">
    <a href={activityLink('given')} aria-current={data.view === 'given' ? 'page' : undefined}>
      Votes I gave
    </a>
    <a href={activityLink('received')} aria-current={data.view === 'received' ? 'page' : undefined}>
      Votes I received
    </a>
  </nav>

  {#if data.rows.length === 0}
    {#if data.page > 1}
      <p class="muted">
        No more activity on this page. <a href={activityLink(data.view)}>Back to newest</a>
      </p>
    {:else if data.view === 'given'}
      <p class="muted">You haven’t voted on any badges yet.</p>
    {:else if data.hasBadge}
      <p class="muted">No votes on your badge yet. Share your badge link to get feedback.</p>
    {:else}
      <p class="muted">
        You don’t have a badge yet. <a href="/account">Create your badge</a>
        to receive votes.
      </p>
    {/if}
  {:else if data.view === 'given'}
    <ul class="activity-list" aria-label="Votes I gave">
      {#each data.rows as vote (`${vote.badge.slug}:${vote.day}`)}
        <li>
          <span class="vote-target">
            <span class="muted">You →</span>
            <a href={`/badge/${vote.badge.slug}`}>{vote.badge.displayName}</a>
          </span>
          <span class="score" class:negative={vote.direction === 'MINUS'}>
            {vote.direction === 'PLUS' ? '+ Plus' : '− Minus'}
          </span>
          <time class="muted" datetime={vote.day}>{displayDay(vote.day)}</time>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted">Only daily totals are shown here, not who voted.</p>
    <ul class="activity-list" aria-label="Daily totals for votes I received">
      {#each data.rows as total (total.day)}
        <li>
          <time datetime={total.day}>{displayDay(total.day)}</time>
          <span class="score">+{total.plus}</span>
          <span class="score negative">−{total.minus}</span>
        </li>
      {/each}
    </ul>
  {/if}

  {#if data.page > 1 || data.hasMore}
    <nav class="pagination" aria-label="Activity pagination">
      {#if data.page > 1}
        <a class="button" rel="prev" href={activityLink(data.view, data.page - 1)}>Newer</a>
      {/if}
      <span class="muted">Page {data.page}</span>
      {#if data.hasMore}
        <a class="button" rel="next" href={activityLink(data.view, data.page + 1)}>Older</a>
      {/if}
    </nav>
  {/if}
</section>

<style>
  .activity {
    max-width: 46rem;
  }
  .views,
  .pagination {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }
  .views {
    margin-block: 1.5rem;
    border-bottom: 1px solid var(--line);
    padding-bottom: 0.7rem;
  }
  .views a {
    border-radius: 100px;
    padding: 0.45rem 0.85rem;
    color: var(--muted);
    font-weight: 650;
    text-decoration: none;
  }
  .views a[aria-current='page'] {
    background: #e4f8e9;
    color: #07673b;
  }
  .activity-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .activity-list li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 0.5rem 1rem;
    padding-block: 0.7rem;
    border-bottom: 1px solid var(--line);
  }
  .vote-target {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.3rem;
  }
  .vote-target a {
    font-weight: 700;
  }
  .activity-list time {
    white-space: nowrap;
    font-size: 0.91rem;
  }
  .score {
    border-radius: 100px;
    min-width: 3rem;
    padding: 0.24rem 0.55rem;
    background: #e4f8e9;
    color: #07673b;
    text-align: center;
    white-space: nowrap;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
  }
  .score.negative {
    background: #fff0ee;
    color: #a5342b;
  }
  .pagination {
    justify-content: center;
    margin-top: 1.3rem;
  }
  .pagination .button {
    min-height: 36px;
    padding: 0.25rem 0.85rem;
  }
  @media (max-width: 440px) {
    .activity-list li:has(.vote-target) {
      grid-template-columns: 1fr auto;
    }
    .activity-list li:has(.vote-target) time {
      grid-column: 1 / -1;
    }
  }
</style>

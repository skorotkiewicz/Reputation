<script>
  import Icon from './Icon.svelte';
  /** @type {{
   * badge: {displayName: string, slug: string, bio?: string | null, backgroundImageUrl?: string | null, avatarImageUrl?: string | null, verified?: boolean},
   * stats: {plus: number, minus: number}, demo?: boolean,
   * currentVote?: string | null, formId?: string, qr: {href: string, image: string}
   * }} */
  let { badge, stats, demo = false, currentVote, formId, qr } = $props();
  let sampleVote = $state('');
  let failedImage = $state('');
  let backgroundImage = $derived(badge.backgroundImageUrl ?? '');
  let failedAvatar = $state('');
  let avatarImage = $derived(demo ? '/alex.webp' : (badge.avatarImageUrl ?? ''));
  let initials = $derived(
    badge.displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join('')
      .toUpperCase(),
  );
</script>

<div class="card" class:demo>
  <div class="landscape">
    {#if backgroundImage && backgroundImage !== failedImage}
      <img
        src={backgroundImage}
        alt=""
        decoding="async"
        referrerpolicy="no-referrer"
        onerror={() => {
          failedImage = backgroundImage;
        }}
      />
    {/if}
  </div>
  <div class="avatar">
    {#if avatarImage && avatarImage !== failedAvatar}
      <img
        src={avatarImage}
        alt=""
        decoding="async"
        referrerpolicy="no-referrer"
        onerror={(event) => {
          failedAvatar = event.currentTarget.getAttribute('src') ?? '';
        }}
      />
    {:else}
      {initials}
    {/if}
  </div>
  {#if demo}
    <h2>{badge.displayName}</h2>
  {:else}
    <h1>
      {badge.displayName}
      {#if badge.verified}
        <span
          class="verified"
          role="img"
          aria-label="Verified email"
          title="Email verified through Google or GitHub"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 2.5a4 4 0 0 1 6 0 4 4 0 0 1 5 3.6 4 4 0 0 1 1.9 5.9 4 4 0 0 1-1.9 5.9 4 4 0 0 1-5 3.6 4 4 0 0 1-6 0 4 4 0 0 1-5-3.6A4 4 0 0 1 2.1 12 4 4 0 0 1 4 6.1a4 4 0 0 1 5-3.6Z" />
            <path
              d="m7.3 12.2 3.1 3.1 6.4-6.6"
              fill="none"
              stroke="white"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
      {/if}
    </h1>
  {/if}
  <p class="handle">@{badge.slug}</p>
  {#if badge.bio}<p class="bio">{badge.bio}</p>{/if}
  <div class="scores">
    {#each ['PLUS', 'MINUS'] as direction}
      {@const positive = direction === 'PLUS'}
      {@const selected = (demo ? sampleVote : currentVote) === direction}
      {@const count = (positive ? stats.plus : stats.minus) + (demo && selected ? 1 : 0)}
      {@const label = positive ? 'plus' : 'minus'}
      {#snippet total()}
        <span class="sign"><Icon name={positive ? 'plus' : 'minus'} size={18} /></span>
        {count.toLocaleString('en-US')}
      {/snippet}
      {#if demo || formId}
        <button
          class="score"
          class:positive
          type={demo ? 'button' : 'submit'}
          name="intent"
          value={direction}
          form={formId}
          aria-pressed={selected}
          aria-label={`${demo ? 'Preview' : 'Vote'} ${label}, ${count} votes`}
          onclick={demo ? () => (sampleVote = direction) : undefined}
        >
          {@render total()}
        </button>
      {:else}
        <span class="score" class:positive role="img" aria-label={`${count} ${label} votes`}>
          {@render total()}
        </span>
      {/if}
    {/each}
  </div>
  <div class="stamp">
    <span class="wordmark">
      <img src="/mark.svg" width="26" height="26" alt="" />
      Reputation
    </span>
    <a
      class="qr"
      href={qr.href}
      aria-label={demo ? 'Open the Reputation homepage' : `Open ${badge.displayName}’s badge`}
    >
      <img src={qr.image} width="88" height="88" alt="" />
    </a>
  </div>
</div>

<style>
  .card {
    position: relative;
    padding: 8px;
    border-radius: 26px;
    background: white;
    text-align: center;
    overflow-wrap: anywhere;
    box-shadow:
      0 0 0 1px #23211410,
      inset 0 -2px 1px #0000000a,
      0 3px 4px #322c1514,
      0 15px 32px #322c1514;
  }
  .demo {
    box-shadow:
      inset 0 -1px 3px #3535292b,
      0 1px 1px #deddd7,
      0 2px 1px #bcbcb5,
      0 4px 4px #302c231f,
      4px 13px 15px #38342616,
      10px 24px 36px #302c231c;
  }
  .landscape {
    background: url('/hills.webp') center / cover;
    border-radius: 19px 19px 7px 7px;
    aspect-ratio: 8 / 3;
    overflow: hidden;
  }
  .landscape img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    color: transparent;
  }
  .avatar {
    position: relative;
    display: grid;
    place-items: center;
    width: 92px;
    height: 92px;
    margin: -50px auto 10px;
    border-radius: 50%;
    border: 5px solid white;
    background: #d3f3dc;
    color: #134828;
    font-weight: 750;
    font-size: 2rem;
    letter-spacing: -0.04em;
  }
  .avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
  }
  h1,
  h2 {
    font-size: 1.72rem;
    letter-spacing: -0.045em;
    margin-inline: 8px;
  }
  .verified {
    display: inline-block;
    width: 0.88em;
    vertical-align: -0.1em;
    color: var(--green);
    filter: drop-shadow(0 1px 1px #005c3226);
  }
  .verified svg {
    display: block;
    width: 100%;
  }
  .handle {
    color: #686a68;
    font-size: 1rem;
    margin-top: 3px;
  }
  .bio {
    white-space: pre-wrap;
    margin: 15px 20px;
  }
  .scores {
    display: flex;
    gap: 12px;
    margin: 22px 18px;
  }
  .score {
    --color: #d8453c;
    --tint: #fff0ee;
    --edge: #ffcec8;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    flex: 1;
    padding: 10px 2px;
    background: var(--tint);
    color: var(--color);
    border: 1.5px solid var(--edge);
    border-radius: 15px;
    font-size: 1.65rem;
    letter-spacing: -0.04em;
    line-height: 1.35;
    font-weight: 750;
  }
  .positive {
    --color: #04834a;
    --tint: #e4f8e9;
    --edge: #afe9c3;
  }
  .sign {
    flex-shrink: 0;
    display: grid;
    place-items: center;
    background: var(--color);
    color: white;
    border-radius: 50%;
    width: 24px;
    height: 24px;
  }
  .sign :global(svg) {
    stroke-width: 3.2px;
  }
  button.score {
    transition:
      transform 0.18s,
      box-shadow 0.18s;
  }
  button:hover {
    transform: translateY(-2px);
    box-shadow: 0 2px 0 var(--edge);
    border-color: var(--color);
  }
  button:active {
    transform: translateY(1px);
  }
  button[aria-pressed='true'] {
    background: var(--color);
    color: white;
    border-color: transparent;
  }
  button[aria-pressed='true'] .sign {
    color: var(--color);
    background: white;
  }
  .stamp {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 1rem;
    letter-spacing: -0.05em;
    font-weight: 800;
    margin: 0 16px;
    padding: 16px 0 10px;
    border-top: 2px dashed #e6e5df;
  }
  .wordmark {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .qr {
    margin-left: auto;
    flex-shrink: 0;
    border-radius: 7px;
  }
  .qr img {
    display: block;
  }
</style>

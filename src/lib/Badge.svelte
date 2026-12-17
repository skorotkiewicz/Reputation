<script>
  import Icon from './Icon.svelte';
  /** @type {{
   * badge: {displayName: string, slug: string, bio?: string | null},
   * stats: {plus: number, minus: number}, demo?: boolean,
   * currentVote?: string | null, formId?: string
   * }} */
  let { badge, stats, demo = false, currentVote, formId } = $props();
  let sampleVote = $state('');
  let initials = $derived(badge.displayName.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase());
</script>

<div class="card" class:demo>
  <div class="landscape"></div>
  <div class="avatar">
    {#if demo}
      <img src="/alex.webp" alt="" />
    {:else}
      {initials}
    {/if}
  </div>
  {#if demo}
    <h2>{badge.displayName}</h2>
  {:else}
    <h1>{badge.displayName}</h1>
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
        <span class="sign"><Icon name={positive ? 'plus' : 'minus'} size={18}/></span>{count.toLocaleString('en-US')}
      {/snippet}
      {#if demo || formId}
        <button class="score" class:positive type={demo ? 'button' : 'submit'} name="intent" value={direction}
          form={formId} aria-pressed={selected} aria-label={`${demo ? 'Preview' : 'Vote'} ${label}, ${count} votes`}
          onclick={demo ? () => sampleVote = direction : undefined}>
          {@render total()}
        </button>
      {:else}
        <span class="score" class:positive role="img" aria-label={`${count} ${label} votes`}>{@render total()}</span>
      {/if}
    {/each}
  </div>
  <div class="stamp" aria-hidden="true">
    <img src="/mark.svg" width="26" height="26" alt="" />Reputation
    <span class="barcode"></span>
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
    box-shadow: 0 0 0 1px #23211410, inset 0 -2px 1px #0000000a, 0 3px 4px #322c1514, 0 15px 32px #322c1514;
  }
  .demo {
    box-shadow: inset 0 -1px 3px #3535292b, 0 1px 1px #deddd7, 0 2px 1px #bcbcb5, 0 4px 4px #302c231f, 4px 13px 15px #38342616, 10px 24px 36px #302c231c;
  }
  .landscape { background: url('/hills.webp') center / cover; border-radius: 19px 19px 7px 7px; aspect-ratio: 8 / 3; }
  .avatar {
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
    letter-spacing: -.04em;
  }
  .avatar img { width: 100%; border-radius: 50%; }
  h1, h2 { font-size: 1.72rem; letter-spacing: -.045em; margin-inline: 8px; }
  .handle { color: #686a68; font-size: 1rem; margin-top: 3px; }
  .bio { white-space: pre-wrap; margin: 15px 20px; }
  .scores { display: flex; gap: 12px; margin: 22px 18px; }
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
    letter-spacing: -.04em;
    line-height: 1.35;
    font-weight: 750;
  }
  .positive { --color: #04834a; --tint: #e4f8e9; --edge: #afe9c3; }
  .sign { flex-shrink: 0; display: grid; place-items: center; background: var(--color); color: white; border-radius: 50%; width: 24px; height: 24px; }
  .sign :global(svg) { stroke-width: 3.2px; }
  button.score { transition: transform .18s, box-shadow .18s; }
  button:hover { transform: translateY(-2px); box-shadow: 0 2px 0 var(--edge); border-color: var(--color); }
  button:active { transform: translateY(1px); }
  button[aria-pressed='true'] { background: var(--color); color: white; border-color: transparent; }
  button[aria-pressed='true'] .sign { color: var(--color); background: white; }
  .stamp {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 1rem;
    letter-spacing: -.05em;
    font-weight: 800;
    margin: 0 16px;
    padding: 16px 0 10px;
    border-top: 2px dashed #e6e5df;
  }
  .barcode {
    height: 25px;
    width: 35%;
    margin-left: auto;
    background: repeating-linear-gradient(90deg, #242522 0 2px, transparent 2px 4px, #242522 4px 5px, transparent 5px 7px, #242522 7px 10px, transparent 10px 11px, #242522 11px 12px, transparent 12px 15px, #242522 15px 16px, transparent 16px 17px, #242522 17px 19px, transparent 19px 21px);
  }
</style>

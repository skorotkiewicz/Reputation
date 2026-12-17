<script>
  import Icon from '$lib/Icon.svelte';
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let copyStatus = $state('');

  /** @param {string} key */
  async function copyKey(key) {
    try {
      await navigator.clipboard.writeText(key);
      copyStatus = 'API key copied.';
    } catch {
      copyStatus = 'Copy the key from the field above.';
    }
  }
</script>

<svelte:head><title>API keys — Reputation</title></svelte:head>

<section class="panel">
  <p class="eyebrow"><Icon name="key" /> Account / Devices</p>
  <h1>API keys</h1>
  <p class="muted">
    Give a device permission to vote as you. Your web and device votes share the same daily limit.
    Keys expire after 90 days by default.
  </p>
  <form
    method="POST"
    action="?/create"
    use:enhance={() => {
      copyStatus = '';
    }}
    class="stack"
  >
    <label>
      Key name <input name="label" maxlength="60" placeholder="My Orville badge" required />
    </label>
    <label class="key-expiration">
      <input type="checkbox" name="neverExpires" value="yes" />
      Never expires
    </label>
    <button class="button primary"><Icon name="plus" /> Create API key</button>
  </form>
  {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
  {#if form?.key}
    <div class="vote-area">
      <h2>Copy your new key</h2>
      <p class="muted">It won’t be shown again. Treat it like a password.</p>
      <label>
        API key <input value={form.key} readonly spellcheck="false" autocomplete="off" />
      </label>
      <button class="button" type="button" onclick={() => form?.key && copyKey(form.key)}>
        <Icon name="copy" /> Copy key
      </button>
      <p class="muted" aria-live="polite">{copyStatus}</p>
    </div>
  {/if}
  <div class="vote-area">
    <h2>Active keys</h2>
    {#if form?.revoked}<p role="status">Key revoked.</p>{/if}
    {#if data.keys.length}
      <ul class="history">
        {#each data.keys as key (key.id)}
          <li>
            <span>
              {key.label}
              <small class="muted">
                · {#if key.expiresAt}Expires <time datetime={key.expiresAt}>{key.expiresAt}</time>
                   UTC{:else}Never expires{/if}
              </small>
            </span>
            <form method="POST" action="?/revoke" use:enhance>
              <input type="hidden" name="id" value={key.id} />
              <button class="text-button" aria-label={`Revoke ${key.label}`}>Revoke</button>
            </form>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="muted">No active keys.</p>
    {/if}
  </div>
</section>

<style>
  .key-expiration {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }
  .key-expiration input {
    margin: 0;
  }
</style>

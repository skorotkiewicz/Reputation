<script>
  import Icon from '$lib/Icon.svelte';
  import { enhance } from '$app/forms';
  import { base } from '$app/paths';
  import { page } from '$app/state';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let copyStatus = $state('');
  let exampleCopyStatus = $state('');
  let badgeEndpoint = $derived(new URL(`${base}/api/v1/badges/alice`, page.url).href);
  let readCommand = $derived(`curl '${badgeEndpoint}'`);
  let voteCommand = $derived(
    [
      `curl -X PUT '${badgeEndpoint}/vote' \\`,
      '  -H "Authorization: Bearer $REPUTATION_API_KEY" \\',
      `  -H 'Content-Type: application/json' \\`,
      `  -d '{"day":"YYYY-MM-DD","direction":"plus"}'`,
    ].join('\n'),
  );

  /** @param {string} command */
  async function copyExample(command) {
    try {
      await navigator.clipboard.writeText(command);
      exampleCopyStatus = 'Command copied.';
    } catch {
      exampleCopyStatus = 'Select and copy the command from the code block.';
    }
  }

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
  <details class="vote-area api-examples">
    <summary>Quick API examples</summary>
    <p class="muted">
      Replace <code>alice</code>
      with the URL name of the badge you want to use.
    </p>

    <div class="example">
      <div class="example-heading">
        <h3>Read a badge</h3>
        <button
          class="button"
          type="button"
          aria-label="Copy read command"
          onclick={() => copyExample(readCommand)}
        >
          <Icon name="copy" size={16} /> Copy
        </button>
      </div>
      <p class="muted">
        No API key needed. The response includes the current <code>votingDay</code>
        .
      </p>
      <pre><code>{readCommand}</code></pre>
    </div>

    <div class="example">
      <div class="example-heading">
        <h3>Vote on someone else’s badge</h3>
        <button
          class="button"
          type="button"
          aria-label="Copy vote command"
          onclick={() => copyExample(voteCommand)}
        >
          <Icon name="copy" size={16} /> Copy
        </button>
      </div>
      <p class="muted">
        Set <code>REPUTATION_API_KEY</code>
        in your shell and replace
        <code>YYYY-MM-DD</code>
        with the
        <code>votingDay</code>
        from the read response.
      </p>
      <pre><code>{voteCommand}</code></pre>
    </div>

    <p class="muted" aria-live="polite">{exampleCopyStatus}</p>
    <a href="https://github.com/skorotkiewicz/Reputation/blob/main/README-dev.md#badge-api-v1">
      Full API documentation
    </a>
  </details>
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
  .api-examples summary {
    font-weight: 700;
  }
  .example > * + * {
    margin-top: 0.55rem;
  }
  .example-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
  }
  .example-heading h3 {
    font-size: 1.05rem;
  }
  .example-heading .button {
    min-height: 34px;
    padding: 0.25rem 0.7rem;
    font-size: 0.85rem;
  }
  pre {
    padding: 0.75rem 0.85rem;
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    background: #f5f6ef;
    font-size: 0.86rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>

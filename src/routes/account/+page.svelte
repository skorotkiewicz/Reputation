<script>
  import Icon from '$lib/Icon.svelte';
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let connectedCount = $derived(data.providers.filter(({ connected }) => connected).length);
</script>

<svelte:head><title>My badge — Reputation</title></svelte:head>

<section class="panel">
  <p class="eyebrow"><Icon name="edit" size={17} /> Public profile</p>
  <h1>{data.badge ? 'Edit your badge' : 'Create your badge'}</h1>
  <p class="muted">
    Your name, bio, and badge images will be visible to anyone who opens your badge link.
  </p>
  <form class="stack" method="POST" use:enhance>
    <label>
      Display name <input
        name="displayName"
        autocomplete="off"
        data-lpignore="true"
        placeholder="Alex Morgan"
        maxlength="60"
        value={form?.displayName ?? data.badge?.displayName ?? ''}
        required
      />
    </label>
    {#if data.badge}
      <p class="muted">
        Your link: <a href={`/badge/${data.badge.slug}`}>/badge/{data.badge.slug}</a>
      </p>
    {:else}
      <label>
        Badge URL name <input
          name="slug"
          placeholder="alex"
          autocapitalize="none"
          minlength="3"
          maxlength="30"
          value={form?.slug ?? ''}
          required
        />
      </label>
      <small class="muted">
        Choose carefully: your badge URL stays the same when you edit your profile.
      </small>
    {/if}
    <label>
      Bio <textarea
        name="bio"
        placeholder="A little about you…"
        maxlength="280"
        rows="3"
        value={form?.bio ?? data.badge?.bio ?? ''}></textarea>
    </label>
    <label>
      Avatar image URL <span class="muted">(optional)</span>
      <input
        name="avatarImageUrl"
        type="url"
        placeholder="https://example.com/avatar.webp"
        maxlength="2048"
        value={form?.avatarImageUrl ?? data.badge?.avatarImageUrl ?? ''}
        aria-describedby="avatar-image-help"
      />
    </label>
    <small class="muted" id="avatar-image-help">
      Use a direct HTTPS image link, or leave it blank to show your initials.
    </small>
    <label>
      Background image URL <span class="muted">(optional)</span>
      <input
        name="backgroundImageUrl"
        type="url"
        placeholder="https://example.com/photo.webp"
        maxlength="2048"
        value={form?.backgroundImageUrl ?? data.badge?.backgroundImageUrl ?? ''}
        aria-describedby="background-image-help"
      />
    </label>
    <small class="muted" id="background-image-help">
      Use a direct HTTPS image link, or leave it blank for the default landscape.
    </small>
    {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
    <button class="button primary" type="submit">
      {data.badge ? 'Save badge' : 'Publish badge'}
      <Icon name="arrow" />
    </button>
  </form>
  {#if data.providers.length}
    <details
      class="vote-area connected-accounts"
      id="connected-accounts"
      open={!!data.connectedProvider || data.connectionError}
    >
      <summary>
        Connected accounts <span class="muted">· {connectedCount} connected</span>
      </summary>
      <p class="muted">
        Connect a provider with the same verified email to sign in to this account.
      </p>
      {#if data.connectedProvider}
        <p role="status">{data.connectedProvider} connected. You can now use it to sign in.</p>
      {:else if data.connectionError}
        <p class="notice" role="alert">
          Couldn’t connect the provider. Check that it uses the same verified email and isn’t
          already connected to another account.
        </p>
      {/if}
      <ul class="history">
        {#each data.providers as provider (provider.id)}
          <li>
            <span>{provider.name}</span>
            {#if provider.connected}
              <strong>Connected</strong>
            {:else}
              <form method="POST" action="/account/connect">
                <button class="button" type="submit" name="provider" value={provider.id}>
                  Connect {provider.name}
                </button>
              </form>
            {/if}
          </li>
        {/each}
      </ul>
    </details>
  {/if}
</section>

<style>
  .connected-accounts summary {
    font-weight: 700;
  }
  .connected-accounts li {
    align-items: center;
  }
  .connected-accounts strong {
    color: var(--green);
  }
  .connected-accounts .button {
    min-height: 36px;
    padding: 0.3rem 0.9rem;
    font-size: 0.9rem;
  }
</style>

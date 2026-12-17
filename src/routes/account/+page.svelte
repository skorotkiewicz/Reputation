<script>
  import Icon from '$lib/Icon.svelte';
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let emailVisible = $state(false);
  let connectedCount = $derived(data.providers.filter(({ connected }) => connected).length);
  /** @type {Record<string, string>} */
  const passwordMessages = {
    set: 'Password set. You can now sign in with your email and password.',
    changed: 'Password changed. Your other sessions have been signed out.',
    invalid_length: 'Use a new password between 12 and 128 characters.',
    mismatch: 'The new passwords do not match.',
    invalid_current: 'The current password is incorrect.',
    fresh_session: 'Sign out and sign back in before setting a password.',
    error: 'Couldn’t save the password. Try again.',
  };
  let passwordMessage = $derived(
    data.passwordStatus ? passwordMessages[data.passwordStatus] : undefined,
  );
  let passwordSaved = $derived(data.passwordStatus === 'set' || data.passwordStatus === 'changed');
</script>

<svelte:head><title>My badge — Reputation</title></svelte:head>

<section class="panel">
  <p class="eyebrow"><Icon name="edit" size={17} /> Public profile</p>
  <h1>{data.badge ? 'Edit your badge' : 'Create your badge'}</h1>
  <p class="muted">
    Your name, bio, and badge images will be visible to anyone who opens your badge link.
  </p>
  <p class="muted">
    Signed in as
    <button
      class="email-toggle"
      type="button"
      aria-label={emailVisible ? `Hide sign-in email: ${data.email}` : 'Show sign-in email'}
      onclick={() => (emailVisible = !emailVisible)}
    >
      <strong class:blurred={!emailVisible} aria-hidden={!emailVisible}>{data.email}</strong>
    </button>
    · Only visible to you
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
      open={!!(data.connectedProvider || data.disconnectedProvider || data.disconnectError) ||
        data.connectionError}
    >
      <summary>
        Connected accounts <span class="muted">· {connectedCount} connected</span>
      </summary>
      <p class="muted">
        Connect a provider with the same verified email to sign in to this account.
      </p>
      {#if data.connectedProvider}
        <p role="status">{data.connectedProvider} connected. You can now use it to sign in.</p>
      {:else if data.disconnectedProvider}
        <p role="status">{data.disconnectedProvider} disconnected.</p>
      {:else if data.disconnectError}
        <p class="notice" role="alert">
          {data.disconnectError === 'last_method'
            ? 'Keep at least one sign-in method. Set a password or connect another provider first.'
            : data.disconnectError === 'fresh_session'
              ? 'Sign out and sign back in before disconnecting a provider.'
              : 'That provider is not connected.'}
        </p>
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
              <div class="provider-actions">
                <strong>{provider.available ? 'Connected' : 'Connected · unavailable'}</strong>
                {#if provider.canDisconnect}
                  <form method="POST" action="/account/disconnect">
                    <button
                      class="button"
                      type="submit"
                      name="provider"
                      value={provider.id}
                      aria-label={`Disconnect ${provider.name}`}
                    >
                      Disconnect
                    </button>
                  </form>
                {:else}
                  <small class="muted">Add another sign-in method to disconnect.</small>
                {/if}
              </div>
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
  <details class="vote-area password-settings" id="password-settings" open={!!passwordMessage}>
    <summary>{data.hasPassword ? 'Change password' : 'Set a password'}</summary>
    <p class="muted">
      {data.hasPassword
        ? 'Use at least 12 characters. Changing your password signs out your other sessions.'
        : 'Add email and password as another way to sign in. Use at least 12 characters.'}
    </p>
    {#if passwordMessage}
      {#if passwordSaved}
        <p role="status">{passwordMessage}</p>
      {:else}
        <p class="notice" role="alert">{passwordMessage}</p>
      {/if}
    {/if}
    <form class="stack" method="POST" action="/account/password">
      {#if data.hasPassword}
        <label>
          Current password
          <input
            name="currentPassword"
            type="password"
            autocomplete="current-password"
            maxlength="128"
            required
          />
        </label>
      {/if}
      <label>
        New password
        <input
          name="newPassword"
          type="password"
          autocomplete="new-password"
          minlength="12"
          maxlength="128"
          required
        />
      </label>
      <label>
        Confirm new password
        <input
          name="passwordConfirmation"
          type="password"
          autocomplete="new-password"
          minlength="12"
          maxlength="128"
          required
        />
      </label>
      <button class="button" type="submit">
        {data.hasPassword ? 'Change password' : 'Set password'}
      </button>
    </form>
  </details>
</section>

<style>
  .email-toggle {
    max-width: 100%;
    padding: 0 0.2rem;
    border: 0;
    background: transparent;
    overflow-wrap: anywhere;
  }
  .email-toggle .blurred {
    filter: blur(8px);
    user-select: none;
  }
  .connected-accounts summary,
  .password-settings summary {
    font-weight: 700;
  }
  .connected-accounts li {
    align-items: center;
  }
  .provider-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.6rem;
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

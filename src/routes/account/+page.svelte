<script>
  import Icon from '$lib/Icon.svelte';
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
</script>

<svelte:head><title>My badge — Reputation</title></svelte:head>

<section class="panel">
  <p class="eyebrow"><Icon name="edit" size={17} /> Public profile</p>
  <h1>{data.badge ? 'Edit your badge' : 'Create your badge'}</h1>
  <p class="muted">Your name and bio will be visible to anyone who opens your badge link.</p>
  <form class="stack" method="POST" use:enhance>
    <label>Display name <input name="displayName" placeholder="Alex Morgan" maxlength="60" value={form?.displayName ?? data.badge?.displayName ?? ''} required /></label>
    {#if data.badge}
      <p class="muted">Your link: <a href={`/badge/${data.badge.slug}`}>/badge/{data.badge.slug}</a></p>
    {:else}
      <label>Badge URL name <input name="slug" placeholder="alex" autocapitalize="none" minlength="3" maxlength="30" value={form?.slug ?? ''} required /></label>
      <small class="muted">Choose carefully: your badge URL stays the same when you edit your profile.</small>
    {/if}
    <label>Bio <textarea name="bio" placeholder="A little about you…" maxlength="280" rows="3" value={form?.bio ?? data.badge?.bio ?? ''}></textarea></label>
    {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
    <button class="button primary" type="submit">{data.badge ? 'Save badge' : 'Publish badge'} <Icon name="arrow" /></button>
  </form>
</section>

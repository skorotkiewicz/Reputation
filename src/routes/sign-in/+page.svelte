<script>
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let register = $derived(form?.register ?? data.register);
  let next = $derived(data.next ? `next=${encodeURIComponent(data.next)}` : '');
  let alternate = $derived([register ? '' : 'mode=register', next].filter(Boolean).join('&'));
</script>

<svelte:head><title>{register ? 'Create account' : 'Sign in'} — Reputation</title></svelte:head>

<section class="panel narrow">
  <p class="eyebrow">Reputation account</p>
  <h1>{register ? 'Create an account' : 'Sign in'}</h1>
  {#if data.next}<p class="muted">Sign in or create an account to vote on this badge.</p>{/if}
  <form method="POST" action={`?/${register ? 'register' : 'login'}${next ? `&${next}` : ''}`} use:enhance class="stack">
    <label>Email <input name="email" type="email" autocomplete="email" maxlength="254" value={form?.email ?? ''} required /></label>
    <label>Password
      <input name="password" type="password" autocomplete={register ? 'new-password' : 'current-password'} minlength="12" maxlength="128" required />
    </label>
    {#if register}
      <label>Confirm password
        <input name="passwordConfirmation" type="password" autocomplete="new-password" minlength="12" maxlength="128" required />
      </label>
      <small class="muted">Use at least 12 characters. Your email stays private.</small>
    {/if}
    {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
    <button class="button primary" type="submit">{register ? 'Create account' : 'Sign in'}</button>
  </form>
  <p class="muted">{register ? 'Already registered?' : 'New here?'} <a href={`/sign-in${alternate ? `?${alternate}` : ''}`}>{register ? 'Sign in' : 'Create an account'}</a></p>
</section>

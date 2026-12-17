<script>
  import Icon from '$lib/Icon.svelte';
  import { enhance } from '$app/forms';
  /** @type {import('./$types').PageProps} */
  let { data, form } = $props();
  let register = $derived(form?.register ?? data.register);
  let next = $derived(data.next ? `next=${encodeURIComponent(data.next)}` : '');
  let alternate = $derived([register ? '' : 'mode=register', next].filter(Boolean).join('&'));
</script>

<svelte:head><title>{register ? 'Create account' : 'Sign in'} — Reputation</title></svelte:head>

<section class="panel">
  <img src="/mark.svg" width="48" height="48" alt="" />
  <h1>{register ? 'Create an account' : 'Welcome back'}</h1>
  <p class="muted">
    {data.next === '/account/activity'
      ? 'Sign in to see your activity.'
      : data.next
        ? 'Sign in or create an account to vote on this badge.'
        : register
          ? 'Get your badge and start voting.'
          : 'Sign in to your Reputation account.'}
  </p>
  <form
    method="POST"
    action={`?/${register ? 'register' : 'login'}${next ? `&${next}` : ''}`}
    use:enhance
    class="stack"
  >
    <label>
      Email <input
        name="email"
        type="email"
        placeholder="you@example.com"
        autocomplete="email"
        maxlength="254"
        value={form?.email ?? ''}
        required
      />
    </label>
    <label>
      Password
      <input
        name="password"
        type="password"
        placeholder={register ? 'At least 12 characters' : 'Your password'}
        autocomplete={register ? 'new-password' : 'current-password'}
        minlength="12"
        maxlength="128"
        required
      />
    </label>
    {#if register}
      <label>
        Confirm password
        <input
          name="passwordConfirmation"
          type="password"
          placeholder="Repeat your password"
          autocomplete="new-password"
          minlength="12"
          maxlength="128"
          required
        />
      </label>
      <small class="muted">Your email stays private.</small>
    {/if}
    {#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
    <button class="button primary" type="submit">
      {register ? 'Create account' : 'Sign in'}
      <Icon name="arrow" />
    </button>
  </form>
  {#if data.google || data.github}
    <div class="social">
      <p class="muted">Or continue with</p>
      <form method="POST" action={`?/social${next ? `&${next}` : ''}`}>
        {#if data.google}
          <button class="button" type="submit" name="provider" value="google">Google</button>
        {/if}
        {#if data.github}
          <button class="button" type="submit" name="provider" value="github">GitHub</button>
        {/if}
      </form>
    </div>
  {/if}
  {#if data.oauthError}<p class="notice" role="alert">
      Couldn’t sign in with that provider. Try again or use email and password.
    </p>{/if}
  <p class="muted">
    {register ? 'Already registered?' : 'New here?'}
    <a href={`/sign-in${alternate ? `?${alternate}` : ''}`}>
      {register ? 'Sign in' : 'Create an account'}
    </a>
  </p>
</section>

<style>
  .panel {
    max-width: 29rem;
    text-align: center;
  }
  h1 {
    margin-top: 0.65rem;
    font-size: clamp(1.8rem, 5vw, 2.15rem);
  }
  h1 + p {
    margin-top: 0.6rem;
  }
  .stack {
    text-align: left;
  }
  .stack + p {
    font-size: 0.94rem;
  }
  .social {
    margin-block: 1.4rem;
    padding-top: 1.1rem;
    border-top: 1px solid var(--line);
  }
  .social form {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
    margin-top: 0.6rem;
  }
  a {
    font-weight: 650;
  }
</style>

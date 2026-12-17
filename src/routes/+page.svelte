<script>
  import Badge from '$lib/Badge.svelte';
  import Icon from '$lib/Icon.svelte';
  /** @type {import('./$types').PageProps} */
  let { data } = $props();
  const questions = [
    [
      'Who can see my badge?',
      'Anyone with the link can see your name, bio, and vote totals. Your email stays private.',
    ],
    [
      'How often can someone vote?',
      'Signed-in users can give each badge one plus or minus per day. A new voting day starts at midnight UTC. You can’t vote on your own badge.',
    ],
    [
      'Can I change my vote?',
      'You can switch between plus and minus until midnight UTC. After that, the vote is final. Votes can’t be removed.',
    ],
    [
      'Can anyone see how I voted?',
      'Only you can see your voting history. The badge shows totals, not voter names or individual votes.',
    ],
  ];
</script>

<svelte:head>
  <title>Reputation — Your own public badge</title>
  <meta
    name="description"
    content="Create your public reputation badge and share one link for simple, daily plus or minus feedback."
  />
</svelte:head>

<div class="stage">
  <section class="shell hero">
    <div class="pitch">
      <h1>
        Your reputation.
        <br />
        <span>
          One link.
          <svg aria-hidden="true" viewBox="0 0 310 25" fill="currentColor">
            <path d="M4 19C69 1 241-6 304 11q8 3 2 5C191 2 71 16 6 24q-9-1-2-5Z" />
          </svg>
        </span>
      </h1>
      <p>
        Create a public badge, share your link, and let people give you a plus or minus once a day.
      </p>
      <a class="button primary" href={data.signedIn ? '/account' : '/sign-in?mode=register'}>
        {data.signedIn ? 'My badge' : 'Create my badge'}
        <Icon name="arrow" size={22} />
      </a>
    </div>
    <div class="preview" role="group" aria-label="Example badge. Try a vote without saving it.">
      <div class="lanyard">
        <Badge
          demo
          qr={data.demoQr}
          badge={{ displayName: 'Alex Morgan', slug: 'alex' }}
          stats={{ plus: 128, minus: 4 }}
        />
      </div>
      <svg
        class="rays"
        aria-hidden="true"
        viewBox="0 0 56 60"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-width="4.5"
        fill="none"
      >
        <path d="M50 25 43 3M32 36 7 19M23 52 3 53" />
      </svg>
      <div class="note" aria-hidden="true">
        <svg
          viewBox="0 0 90 75"
          fill="none"
          stroke="currentColor"
          stroke-width="2.3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M4 68Q60 76 74 9M58 22 75 6 82 26" />
        </svg>
        Try voting!
      </div>
    </div>
  </section>
</div>
<section class="steps shell" id="how-it-works" aria-label="How it works">
  <article>
    <svg aria-hidden="true" viewBox="0 0 66 64">
      <g transform="rotate(-10 30 33)">
        <rect x="9" y="16" width="42" height="40" rx="8" fill="#20211f" />
        <rect x="6" y="13" width="42" height="40" rx="8" fill="#9fe4ae" />
        <circle cx="27" cy="28" r="6" fill="#fff" />
        <path fill="#fff" d="M16 43c2-11 20-11 22 0Z" />
      </g>
      <path d="m47 9 2-6m4 10 7-5m-4 12h7" />
    </svg>
    <h2>Create your badge</h2>
    <p>Pick a name, add a short bio, and make your badge your own.</p>
  </article>
  <article>
    <svg aria-hidden="true" viewBox="0 0 66 64">
      <g transform="rotate(-40 33 32)">
        {#each [0, 180] as angle}
          <g transform={`rotate(${angle} 33 32)`}>
            <path
              fill="#c3b0ff"
              d="M26 19H15a13 13 0 0 0 0 26h11a13 13 0 0 0 0-26Zm0 8a5 5 0 0 1 0 10H15a5 5 0 0 1 0-10Z"
              fill-rule="evenodd"
            />
          </g>
        {/each}
        <rect x="19" y="29" width="28" height="6" rx="3" fill="#f2ecff" />
      </g>
      <path d="m11 10 5 6m5-12 1 7M5 21l6 1m36 24 6 6m-12-1 1 7m10-18 7 1" />
    </svg>
    <h2>Share one link</h2>
    <p>Drop your unique link in your bio, messages, or anywhere you like.</p>
  </article>
  <article>
    <svg aria-hidden="true" viewBox="0 0 66 64">
      <g transform="rotate(9 42 38)">
        <path fill="#ffb09c" d="M24 33q0-8 8-8h20q8 0 8 8v11q0 8-8 8h-1v8l-11-8h-8q-8 0-8-8Z" />
        <path d="M41 39h10" stroke-width="3.5" />
      </g>
      <g transform="rotate(-9 26 24)">
        <path fill="#ffda74" d="M5 15q0-8 8-8h20q8 0 8 8v14q0 8-8 8H23l-11 8v-8q-7 0-7-8Z" />
        <path d="M17 22h12m-6-6v12" stroke-width="3.5" />
      </g>
      <path d="m49 14 5-7m1 12 7-3" />
    </svg>
    <h2>Get daily feedback</h2>
    <p>Signed-in users can vote once a day. Only the totals are public.</p>
  </article>
</section>
<section class="faq shell" id="faq">
  <h2>Frequently asked questions</h2>
  <div>
    {#each questions as [question, answer]}
      <details>
        <summary>{question} <Icon name="plus" size={23} /></summary>
        <p>{answer}</p>
      </details>
    {/each}
  </div>
</section>

<style>
  .stage {
    overflow: clip;
  }
  .hero {
    display: grid;
    grid-template-columns: 55% 45%;
    align-items: center;
    min-height: clamp(570px, 45vw, 650px);
  }
  .pitch {
    position: relative;
    z-index: 1;
    padding-block: 4rem;
  }
  h1 {
    font-size: clamp(3rem, 5.85vw, 4.9rem);
    line-height: 1.06;
    letter-spacing: -0.06em;
    font-weight: 750;
  }
  h1 span {
    color: var(--green);
    position: relative;
  }
  h1 svg {
    position: absolute;
    width: 100%;
    left: 0;
    top: 91%;
  }
  .pitch p {
    font-size: clamp(1.1rem, 1.5vw, 1.32rem);
    line-height: 1.55;
    letter-spacing: -0.017em;
    color: #50534e;
    max-width: 24em;
    margin: 2.35rem 0 2rem;
  }
  .pitch .button {
    font-size: 1.12rem;
    min-height: 58px;
    padding-inline: 1.7rem;
    gap: 1rem;
  }
  .preview {
    position: relative;
    justify-self: center;
    width: 328px;
    margin: 24px 12px 0 0;
    isolation: isolate;
  }
  .preview::before {
    content: '';
    position: absolute;
    inset: -35% -65%;
    z-index: -1;
    background-image: radial-gradient(#d2d3c8 1.1px, transparent 1.25px);
    background-size: 19px 19px;
    mask-image: radial-gradient(ellipse, #000 29%, transparent 70%);
  }
  .lanyard {
    transform: rotate(7deg);
    position: relative;
  }
  .lanyard::before {
    content: '';
    position: absolute;
    z-index: 1;
    top: 31px;
    left: 50%;
    transform: translateX(-50%);
    width: 62px;
    height: 12px;
    background: #444743;
    border-radius: 20px;
    box-shadow:
      inset 0 4px 4px #272a26,
      0 1px 2px #fff;
  }
  .lanyard::after {
    content: '';
    position: absolute;
    z-index: 1;
    bottom: calc(100% - 44px);
    left: 50%;
    transform: translateX(-50%);
    width: 86px;
    height: 320px;
    background: url('/strap.svg');
    filter: drop-shadow(3px 4px 3px #312f2b40);
  }
  .rays {
    width: 49px;
    position: absolute;
    right: 100%;
    top: -48px;
    color: var(--green);
  }
  .note {
    position: absolute;
    right: calc(100% + 58px);
    top: 70%;
    font:
      600 1.65rem/1 Caveat,
      cursive;
    white-space: nowrap;
    transform: rotate(-10deg);
  }
  .note svg {
    display: block;
    width: 72px;
    margin: 0 -12px 3px auto;
    transform: rotate(27deg);
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding-block: 3.35rem 4rem;
    border-block: 1px solid var(--line);
  }
  article {
    padding-right: 3vw;
  }
  article + article {
    border-left: 1px solid var(--line);
    padding-left: clamp(2rem, 5vw, 5rem);
  }
  article:last-child {
    padding-right: 0;
  }
  article svg {
    width: 58px;
    stroke: var(--ink);
    stroke-width: 2.6px;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }
  article h2 {
    font-size: 1.45rem;
    margin: 1rem 0 0.65rem;
  }
  article p,
  details p {
    color: var(--muted);
    line-height: 1.6;
    font-size: 1.05rem;
    letter-spacing: -0.01em;
  }
  article p {
    max-width: 30ch;
  }
  .faq {
    display: grid;
    grid-template-columns: 40% 1fr;
    gap: 1.5rem;
    padding-block: 5.5rem;
  }
  .faq h2 {
    font-size: clamp(2rem, 3.5vw, 3rem);
    max-width: 12ch;
    letter-spacing: -0.05em;
  }
  details {
    border-bottom: 1px solid var(--line);
  }
  summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    list-style: none;
    padding-block: 1.25rem;
    font-size: 1.18rem;
    font-weight: 650;
    letter-spacing: -0.025em;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:hover {
    color: var(--green);
  }
  summary :global(svg) {
    flex-shrink: 0;
  }
  details[open] :global(svg) {
    transform: rotate(45deg);
  }
  details p {
    padding-bottom: 1.35rem;
  }
  @media (max-width: 1120px) {
    .preview {
      scale: 0.88;
      margin-right: 0;
    }
    .pitch p {
      max-width: 22em;
    }
    .note {
      right: calc(100% + 42px);
      top: 79%;
    }
    .note svg {
      transform: rotate(0);
    }
  }
  @media (max-width: 940px) {
    .preview {
      scale: 0.78;
    }
    .hero {
      min-height: 510px;
    }
    .note {
      top: 84%;
      right: calc(100% + 39px);
    }
    .pitch .button {
      font-size: 1rem;
      min-height: 52px;
    }
    .pitch p {
      max-width: 19em;
      text-wrap: balance;
    }
    article {
      padding-right: 1.4rem;
    }
    article + article {
      padding-left: 1.4rem;
    }
    article h2 {
      font-size: 1.2rem;
    }
    article p {
      font-size: 0.99rem;
    }
  }
  @media (max-width: 760px) {
    .hero,
    .steps,
    .faq {
      grid-template-columns: 100%;
    }
    .pitch {
      text-align: center;
      padding: 3.2rem 0 0;
    }
    h1 {
      font-size: clamp(2.4rem, 11vw, 4rem);
    }
    .pitch p {
      margin: 1.8rem auto 1.4rem;
      font-size: 1.07rem;
      max-width: 24em;
    }
    .preview {
      margin: 1rem 0 2rem;
      scale: 0.8;
    }
    .lanyard {
      transform: rotate(5deg);
    }
    .lanyard::after {
      height: 82px;
      background-position: bottom;
      border-radius: 12px 12px 0 0;
    }
    .note {
      top: 99%;
      right: 64%;
    }
    .note svg {
      margin: -4px 0 -19px -2.35rem;
      width: 48px;
      transform: rotate(-42deg);
    }
    .rays {
      width: 37px;
      right: 95%;
      top: -46px;
    }
    .steps {
      padding-block: 2.5rem;
      gap: 2.25rem;
    }
    article,
    article + article {
      border: 0;
      padding: 0;
      display: grid;
      grid-template-columns: 56px 1fr;
      column-gap: 1rem;
    }
    article svg {
      grid-row: span 2;
      width: 51px;
    }
    article h2 {
      margin: 0 0 0.45rem;
    }
    article p {
      max-width: none;
    }
    .faq {
      padding-block: 3rem;
    }
    .faq h2 {
      max-width: unset;
    }
    summary {
      font-size: 1.07rem;
    }
  }
  @media (max-width: 420px) {
    .preview {
      scale: 0.73;
      margin-top: 0;
    }
    .note {
      right: 57%;
      top: 100%;
    }
  }
</style>

<script>
  const paths = {
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    northeast: 'M5 19 19 5M6 5h13v13',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    check: 'm5 12 4 4L19 6',
    menu: 'M3 8h18M3 16h18',
    close: 'M5 5l14 14M19 5 5 19',
    link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
    key: 'M21 8a6 6 0 0 1-7.5 5.8L10 17v2H7v3H2v-5l7-7A6.2 6.2 0 1 1 21 8ZM16 7h.1',
    edit: 'm15 5 4 4m-16 12 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16Z',
    copy: 'M11 8h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1',
  };
  /** @type {{name: keyof typeof paths, size?: number}} */
  let { name, size = 20 } = $props();
</script>

<svg
  aria-hidden="true"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2.2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d={paths[name]} />
</svg>

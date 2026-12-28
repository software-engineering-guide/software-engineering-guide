<script>
  import Breadcrumb from '#lib/Breadcrumb.svelte';
  import { DEFAULT_LOCALE } from '#lib/locales.js';

  let { data } = $props();
</script>

<svelte:head>
  <title>{data.entry.title} — Software Engineering Guide</title>
  <meta name="description" content="{data.entry.title}, from the Software Engineering Guide." />
</svelte:head>

<Breadcrumb
  items={[{ label: 'Home', href: `/${DEFAULT_LOCALE}/` }, { label: 'Contributing', href: '/contributing/' }, { label: data.entry.title }]}
/>

<data.content />

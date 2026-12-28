<script>
  import manifest from 'virtual:manifest-shared';

  let { data } = $props();
</script>

<svelte:head>
  <title>Contributing — Software Engineering Guide</title>
  <meta name="description" content="How to contribute to the Software Engineering Guide." />
</svelte:head>

<data.content />

<ul class="card-grid">
  {#each manifest.contributing as entry (entry.slug)}
    <li>
      <a class="card" href="/contributing/{entry.slug}/">
        <h2 class="card-heading">{entry.title}</h2>
      </a>
    </li>
  {/each}
</ul>

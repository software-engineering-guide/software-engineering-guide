<script>
  import manifest from 'virtual:manifest-shared';

  let { data } = $props();
</script>

<svelte:head>
  <title>Examples — Software Engineering Guide</title>
  <meta name="description" content="Worked examples from the Software Engineering Guide." />
</svelte:head>

<data.content />

<ul class="card-grid">
  {#each manifest.examples as entry (entry.slug)}
    <li>
      <a class="card" href="/examples/{entry.slug}/">
        <h2 class="card-heading">{entry.title}</h2>
      </a>
    </li>
  {/each}
</ul>

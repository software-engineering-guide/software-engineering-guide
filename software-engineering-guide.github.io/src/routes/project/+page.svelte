<script>
  import manifest from 'virtual:manifest-shared';

  let { data } = $props();
</script>

<svelte:head>
  <title>Project — Software Engineering Guide</title>
  <meta name="description" content="About the Software Engineering Guide project." />
</svelte:head>

<data.content />

<ul class="card-grid">
  {#each manifest.project as entry (entry.slug)}
    <li>
      <a class="card" href="/project/{entry.slug}/">
        <h2 class="card-heading">{entry.title}</h2>
      </a>
    </li>
  {/each}
</ul>

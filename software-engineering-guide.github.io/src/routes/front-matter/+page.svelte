<script>
  import manifest from 'virtual:manifest-shared';
</script>

<svelte:head>
  <title>Front matter — Software Engineering Guide</title>
  <meta name="description" content="Start here: what the guide is, who it is for, and the full contents." />
</svelte:head>

<div class="prose">
  <h1>Front matter</h1>
  <p>Start here: what the guide is, who it is for, and the full contents.</p>
</div>

<ul class="card-grid">
  {#each manifest.frontMatter as entry (entry.slug)}
    <li>
      <a class="card" href="/front-matter/{entry.slug}/">
        <h2 class="card-heading">{entry.title}</h2>
      </a>
    </li>
  {/each}
</ul>

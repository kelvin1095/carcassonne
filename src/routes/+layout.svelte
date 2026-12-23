<script lang="ts">
    import { page } from '$app/state';
    import './layout.css';
    import favicon from '#lib/assets/favicon.png';
    import type { LayoutProps } from './$types';

    let { children }: LayoutProps = $props();
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
</svelte:head>

<div class:personal-home={page.url.pathname === '/'}>
    {@render children()}
</div>

<style>
    .personal-home {
        min-height: 100vh;
        color: #eef4f0;
        background:
            radial-gradient(circle at 80% 10%, rgb(61 108 83 / 18%), transparent 30rem), #0b110e;
        position: relative;
        z-index: 1;
    }
</style>

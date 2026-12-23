<svelte:head>
    <title>Developer tools - Carcassonne</title>
</svelte:head>

<main class="editor-page">
    <header class="page-header">
        <div>
            <p class="eyebrow">Tile development tools</p>
            <h1>Developer tools</h1>
            <p class="intro">
                Choose a tool to review tile definitions or place meeple anchors on tile artwork.
            </p>
        </div>
        <nav aria-label="Main navigation">
            <a href="/carcassonne">Home</a>
            <a href="/carcassonne/play">Game</a>
        </nav>
    </header>

    <section class="tool-grid" aria-label="Developer tools">
        <a class="tool-card" href="/carcassonne/editor/definition">
            <span class="tool-kicker">Tile data</span>
            <strong>Tile definition editor</strong>
            <span>Review edges and feature connections for catalog tiles.</span>
            <span class="tool-arrow" aria-hidden="true">Open →</span>
        </a>
        <a class="tool-card" href="/carcassonne/editor/meeple">
            <span class="tool-kicker">Artwork</span>
            <strong>Meeple anchor editor</strong>
            <span>Place normalized meeple positions on tile artwork.</span>
            <span class="tool-arrow" aria-hidden="true">Open →</span>
        </a>
        <a class="tool-card" href="/carcassonne/editor/scoring">
            <span class="tool-kicker">Rules</span>
            <strong>Scoring lab</strong>
            <span>
                Select each tile in turn and test completed feature scoring on a live board.
            </span>
            <span class="tool-arrow" aria-hidden="true">Open →</span>
        </a>
    </section>
</main>

<style>
    .editor-page {
        min-height: 100vh;
        width: min(1180px, calc(100% - 48px));
        margin: 0 auto;
        padding: 34px 0 64px;
    }

    .page-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 32px;
        padding: 28px 0 38px;
        border-bottom: 1px solid rgb(239 232 210 / 12%);
    }

    .eyebrow,
    .tool-kicker {
        color: #cbb879;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.17em;
        text-transform: uppercase;
    }

    h1 {
        margin: 8px 0 10px;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: clamp(38px, 6vw, 64px);
        font-weight: 500;
        letter-spacing: -0.04em;
    }

    .intro {
        max-width: 620px;
        margin: 0;
        color: #b7c0b7;
        line-height: 1.7;
    }

    nav {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
    }

    nav a {
        padding: 9px 12px;
        border: 1px solid rgb(239 232 210 / 14%);
        border-radius: 3px;
        color: #dfe3d8;
        font-size: 12px;
        font-weight: 700;
        text-decoration: none;
    }

    nav a:hover {
        border-color: rgb(214 193 121 / 45%);
        color: #e4d59f;
    }

    .tool-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 16px;
        margin-top: 32px;
    }

    .tool-card {
        min-height: 210px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 28px;
        border: 1px solid rgb(239 232 210 / 12%);
        border-radius: 5px;
        background: rgb(255 255 255 / 2%);
        text-decoration: none;
        transition:
            transform 160ms ease,
            border-color 160ms ease,
            background 160ms ease;
    }

    .tool-card:hover {
        transform: translateY(-3px);
        border-color: rgb(214 193 121 / 42%);
        background: rgb(255 255 255 / 4%);
    }

    .tool-card strong {
        color: #f4efe3;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 24px;
        font-weight: 600;
    }

    .tool-card > span:not(.tool-kicker, .tool-arrow) {
        color: #adb6aa;
        line-height: 1.6;
    }

    .tool-arrow {
        margin-top: auto;
        color: #d6c179;
        font-size: 12px;
        font-weight: 800;
    }

    @media (max-width: 700px) {
        .editor-page {
            width: calc(100% - 32px);
            padding-top: 20px;
        }

        .page-header {
            flex-direction: column;
            padding-top: 20px;
        }

        nav {
            justify-content: flex-start;
        }

        .tool-grid {
            grid-template-columns: 1fr;
        }
    }
</style>

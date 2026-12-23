<svelte:head>
    <title>Kelvin — Code, maths & puzzles</title>
    <meta
        name="description"
        content="Kelvin's personal website — interactive puzzles, mathematical experiments, and thoughtful software."
    />
    <link
        rel="icon"
        href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231d2a24'/%3E%3Cpath d='M17 15h8v15l15-15h10L33 32l18 17H40L25 35v14h-8z' fill='%23f4a261'/%3E%3C/svg%3E"
    />
</svelte:head>

<div class="site-shell">
    <header class="site-header">
        <a class="wordmark" href="/" aria-label="Kelvin home">
            <span class="wordmark-mark" aria-hidden="true">K</span>
            <span>Kelvin</span>
        </a>

        <nav aria-label="Primary navigation">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="https://github.com/kelvin1095" target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
            </a>
        </nav>
    </header>

    <main>
        <section class="hero" aria-labelledby="hero-title">
            <div class="hero-copy">
                <p class="eyebrow">Code · maths · puzzles</p>
                <h1 id="hero-title">I turn tricky problems into playful things.</h1>
                <p class="intro">
                    Hi, I’m Kelvin. I build small worlds for curious minds—mixing logic, geometry,
                    and code to make complicated ideas satisfying to explore.
                </p>
                <div class="hero-actions">
                    <a class="button primary" href="#work">
                        Explore the work <span aria-hidden="true">↓</span>
                    </a>
                    <a
                        class="text-link"
                        href="https://github.com/kelvin1095"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Find me on GitHub <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </div>

            <div class="hero-note" aria-label="A classic dot-connecting puzzle">
                <div class="note-topline">
                    <span>A small puzzle</span>
                    <span class="note-symbol" aria-hidden="true">∑</span>
                </div>
                <div class="dot-puzzle" aria-hidden="true">
                    <span></span><span></span><span></span>
                    <span></span><span></span><span></span>
                    <span></span><span></span><span></span>
                </div>
                <p>Connect all nine with four straight lines. Don’t lift your pen.</p>
                <div class="note-footer">
                    <span>GEOMETRY</span>
                    <span>LOGIC</span>
                    <span>NO LIFTING</span>
                </div>
            </div>
        </section>

        <section class="work-section" id="work" aria-labelledby="work-title">
            <div class="section-heading">
                <div>
                    <p class="section-label">Selected work</p>
                    <h2 id="work-title">Projects with a problem to solve.</h2>
                </div>
                <p>
                    Interactive systems, mathematical tools, and puzzles that reward a closer look.
                </p>
            </div>

            <a class="project-card featured-project" href="/carcassonne">
                <div class="project-visual" aria-hidden="true">
                    <div class="visual-label">FEATURED PROJECT · 01</div>
                    <div class="tile tile-one">
                        <img src="/baseGame/Base_Game_C3_Tile_D.jpeg" alt="" />
                    </div>
                    <div class="tile tile-two">
                        <img src="/baseGame/Base_Game_C3_Tile_H.jpeg" alt="" />
                    </div>
                    <div class="tile tile-three">
                        <img src="/baseGame/Base_Game_C3_Tile_A.jpeg" alt="" />
                    </div>
                    <span class="visual-arrow">↗</span>
                </div>

                <div class="project-copy">
                    <p class="project-type">Interactive system</p>
                    <h3>Carcassonne, online.</h3>
                    <p>
                        A browser-based tile puzzle with placement constraints, graph connectivity,
                        local multiplayer, live scoring, and a lot of combinatorial edge cases.
                    </p>
                    <div class="project-meta">
                        <span>SvelteKit</span>
                        <span>TypeScript</span>
                        <span>Combinatorics</span>
                    </div>
                    <span class="project-link">
                        View project <span aria-hidden="true">↗</span>
                    </span>
                </div>
            </a>

            <div class="project-grid">
                <a class="small-project editor-project" href="/carcassonne/editor">
                    <span class="project-number">02</span>
                    <div>
                        <p class="project-type">Puzzle tooling</p>
                        <h3>Tile logic lab</h3>
                        <p>
                            Editors for testing tile rules, feature connections, and scoring
                            systems.
                        </p>
                    </div>
                    <span class="small-arrow" aria-hidden="true">↗</span>
                </a>

                <a
                    class="small-project github-project"
                    href="https://github.com/kelvin1095"
                    target="_blank"
                    rel="noreferrer"
                >
                    <span class="project-number">03</span>
                    <div>
                        <p class="project-type">Open notebook</p>
                        <h3>Experiments on GitHub</h3>
                        <p>Code sketches, mathematical curiosities, and works in progress.</p>
                    </div>
                    <span class="small-arrow" aria-hidden="true">↗</span>
                </a>
            </div>
        </section>

        <section class="about-section" id="about" aria-labelledby="about-title">
            <p class="section-label">A little about me</p>
            <div class="about-grid">
                <h2 id="about-title">
                    Building at the intersection of mathematics, play, and useful software.
                </h2>
                <div class="about-copy">
                    <p>
                        I’m drawn to problems with hidden structure: clear rules, surprising
                        patterns, and systems that become more interesting the longer you examine
                        them.
                    </p>
                    <p>
                        This is a home for the puzzles, tools, and little discoveries I make along
                        the way.
                    </p>
                </div>
            </div>
        </section>
    </main>

    <footer>
        <a class="wordmark footer-wordmark" href="/" aria-label="Back to home">
            <span class="wordmark-mark" aria-hidden="true">K</span>
            <span>Kelvin</span>
        </a>
        <p>Made with care for the open web.</p>
        <a href="https://github.com/kelvin1095" target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
        </a>
    </footer>
</div>

<style>
    .site-shell {
        width: min(1160px, calc(100% - 64px));
        min-height: 100vh;
        margin: 0 auto;
    }

    .site-header {
        min-height: 96px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid #2a3932;
    }

    .wordmark {
        display: inline-flex;
        align-items: center;
        gap: 11px;
        color: #eef4f0;
        font-size: 17px;
        font-weight: 800;
        letter-spacing: -0.02em;
        text-decoration: none;
    }

    .wordmark-mark {
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #d8f27a;
        color: #111814;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 19px;
        font-weight: 700;
    }

    nav {
        display: flex;
        align-items: center;
        gap: 32px;
    }

    nav a,
    footer a {
        color: #a6b5ad;
        font-size: 12px;
        font-weight: 750;
        text-decoration: none;
    }

    nav a:hover,
    .text-link:hover,
    footer a:hover {
        color: #d8f27a;
    }

    .hero {
        min-height: 620px;
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(300px, 0.6fr);
        align-items: center;
        gap: clamp(60px, 10vw, 130px);
        padding: 80px 4% 90px 0;
    }

    .eyebrow,
    .section-label,
    .project-type {
        margin: 0;
        color: #9cdcb9;
        font-size: 10px;
        font-weight: 850;
        letter-spacing: 0.16em;
        text-transform: uppercase;
    }

    h1 {
        max-width: 720px;
        margin: 19px 0 24px;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: clamp(60px, 7.2vw, 96px);
        font-weight: 500;
        letter-spacing: -0.065em;
        line-height: 0.98;
        text-wrap: balance;
    }

    .intro {
        max-width: 570px;
        margin: 0;
        color: #a5b2ab;
        font-size: 18px;
        line-height: 1.7;
    }

    .hero-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 25px;
        margin-top: 35px;
    }

    .button {
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 22px;
        padding: 0 20px;
        border-radius: 3px;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
        transition:
            background 160ms ease,
            transform 160ms ease;
    }

    .button:hover {
        transform: translateY(-2px);
    }

    .primary {
        border: 1px solid #d8f27a;
        background: #d8f27a;
        color: #111814;
    }

    .primary:hover {
        background: #e5ff91;
    }

    .text-link {
        color: #d6dfda;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
    }

    .hero-note {
        position: relative;
        min-height: 310px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        overflow: hidden;
        padding: 23px;
        border: 1px solid #4b6759;
        border-radius: 2px;
        background:
            linear-gradient(rgb(136 196 163 / 7%) 1px, transparent 1px),
            linear-gradient(90deg, rgb(136 196 163 / 7%) 1px, transparent 1px), #142019;
        background-size: 28px 28px;
        box-shadow: 13px 13px 0 #4e8b6d;
        transform: rotate(2deg);
    }

    .hero-note::after {
        content: '';
        position: absolute;
        width: 170px;
        height: 170px;
        right: -70px;
        bottom: -95px;
        border: 36px solid rgb(216 242 122 / 7%);
        border-radius: 50%;
    }

    .note-topline,
    .note-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #8fa198;
        font-size: 9px;
        font-weight: 850;
        letter-spacing: 0.13em;
        text-transform: uppercase;
    }

    .note-symbol {
        color: #d8f27a;
        font-size: 20px;
    }

    .dot-puzzle {
        width: 82px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 22px;
        margin: 28px auto 20px;
    }

    .dot-puzzle span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #d8f27a;
        box-shadow: 0 0 10px rgb(216 242 122 / 25%);
    }

    .hero-note > p {
        margin: 0 0 28px;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: clamp(24px, 2.3vw, 31px);
        letter-spacing: -0.04em;
        line-height: 1.2;
    }

    .note-footer {
        gap: 20px;
        justify-content: flex-start;
        color: #b9c9c0;
        font-size: 8px;
    }

    .note-footer span + span::before {
        content: '·';
        margin-right: 20px;
        color: #d8f27a;
    }

    .work-section {
        padding: 82px 0 110px;
        border-top: 1px solid #2a3932;
    }

    .section-heading {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 50px;
        margin-bottom: 42px;
    }

    h2,
    h3 {
        font-family: Georgia, 'Times New Roman', serif;
        font-weight: 500;
        letter-spacing: -0.045em;
    }

    h2 {
        margin: 12px 0 0;
        font-size: clamp(38px, 4.5vw, 58px);
        line-height: 1.05;
    }

    .section-heading > p {
        max-width: 340px;
        margin: 0 0 5px;
        color: #91a198;
        font-size: 13px;
        line-height: 1.65;
    }

    .project-card {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        overflow: hidden;
        border: 1px solid #405249;
        border-radius: 4px;
        background: #111b17;
        color: inherit;
        text-decoration: none;
        transition:
            box-shadow 180ms ease,
            transform 180ms ease;
    }

    .project-card:hover {
        border-color: #83bf9d;
        box-shadow: 8px 8px 0 #315e48;
        transform: translate(-3px, -3px);
    }

    .project-visual {
        position: relative;
        min-height: 410px;
        overflow: hidden;
        background:
            radial-gradient(circle at 50% 50%, rgb(156 220 185 / 14%), transparent 42%), #0a100d;
    }

    .visual-label {
        position: absolute;
        top: 24px;
        left: 26px;
        color: #86978e;
        font-size: 8px;
        font-weight: 800;
        letter-spacing: 0.15em;
    }

    .visual-arrow {
        position: absolute;
        right: 24px;
        bottom: 22px;
        color: #d8f27a;
        font-size: 24px;
    }

    .tile {
        position: absolute;
        width: 39%;
        aspect-ratio: 1;
        overflow: hidden;
        border: 5px solid #e5dcc8;
        border-radius: 3px;
        box-shadow: 0 18px 35px rgb(0 0 0 / 35%);
    }

    .tile img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .tile-one {
        top: 18%;
        left: 9%;
        transform: rotate(-9deg);
    }

    .tile-two {
        top: 14%;
        right: 9%;
        transform: rotate(8deg);
    }

    .tile-three {
        bottom: 9%;
        left: 34%;
        z-index: 2;
        transform: rotate(2deg);
    }

    .project-copy {
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: clamp(36px, 5vw, 70px);
    }

    .project-copy h3,
    .small-project h3 {
        margin: 14px 0 17px;
        font-size: clamp(34px, 4vw, 50px);
        line-height: 1;
    }

    .project-copy > p:not(.project-type),
    .small-project div > p:last-child {
        margin: 0;
        color: #9aaba1;
        font-size: 13px;
        line-height: 1.75;
    }

    .project-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin-top: 25px;
    }

    .project-meta span {
        padding: 6px 9px;
        border: 1px solid #32443b;
        border-radius: 2px;
        color: #aebcb4;
        font-size: 9px;
        font-weight: 750;
    }

    .project-link {
        display: inline-flex;
        gap: 10px;
        margin-top: 38px;
        color: #d8f27a;
        font-size: 11px;
        font-weight: 850;
    }

    .project-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-top: 16px;
    }

    .small-project {
        min-height: 250px;
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: start;
        gap: 24px;
        padding: 28px;
        border: 1px solid #2e3e36;
        border-radius: 4px;
        color: inherit;
        text-decoration: none;
        transition:
            border-color 160ms ease,
            background 160ms ease,
            transform 160ms ease;
    }

    .small-project:hover {
        border-color: #5d7a6b;
        background: #121d18;
        transform: translateY(-3px);
    }

    .project-number {
        color: #708178;
        font-size: 9px;
        font-weight: 800;
    }

    .small-project h3 {
        margin: 12px 0 14px;
        font-size: 30px;
    }

    .small-project div {
        align-self: center;
    }

    .small-arrow {
        color: #9cdcb9;
        font-size: 17px;
    }

    .about-section {
        padding: 90px 0 120px;
        border-top: 1px solid #2a3932;
    }

    .about-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.65fr;
        gap: clamp(60px, 10vw, 130px);
        align-items: end;
    }

    .about-grid h2 {
        max-width: 690px;
        margin-top: 20px;
    }

    .about-copy {
        color: #9eada4;
        font-size: 14px;
        line-height: 1.8;
    }

    .about-copy p {
        margin: 0;
    }

    .about-copy p + p {
        margin-top: 18px;
    }

    footer {
        min-height: 100px;
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 30px;
        border-top: 1px solid #2a3932;
    }

    footer p {
        margin: 0;
        color: #77877e;
        font-size: 10px;
    }

    footer > a:last-child {
        justify-self: end;
    }

    .footer-wordmark {
        font-size: 14px;
    }

    .footer-wordmark .wordmark-mark {
        width: 28px;
        height: 28px;
        font-size: 15px;
    }

    @media (max-width: 820px) {
        .site-shell {
            width: min(100% - 40px, 640px);
        }

        .hero {
            min-height: 0;
            grid-template-columns: 1fr;
            gap: 65px;
            padding: 72px 5px 90px;
        }

        h1 {
            max-width: 600px;
        }

        .hero-note {
            width: min(100% - 13px, 390px);
            justify-self: end;
        }

        .section-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 20px;
        }

        .project-card {
            grid-template-columns: 1fr;
        }

        .project-visual {
            min-height: 390px;
        }

        .about-grid {
            grid-template-columns: 1fr;
            gap: 35px;
        }
    }

    @media (max-width: 560px) {
        .site-shell {
            width: calc(100% - 32px);
        }

        .site-header {
            min-height: 78px;
        }

        nav {
            gap: 17px;
        }

        nav a {
            font-size: 11px;
        }

        nav a:nth-child(2) {
            display: none;
        }

        .hero {
            gap: 55px;
            padding-top: 55px;
        }

        h1 {
            font-size: clamp(52px, 15vw, 72px);
        }

        .intro {
            font-size: 16px;
        }

        .hero-actions {
            align-items: flex-start;
            flex-direction: column;
            gap: 18px;
        }

        .hero-note {
            min-height: 280px;
            padding: 20px;
        }

        .work-section,
        .about-section {
            padding: 70px 0 85px;
        }

        .project-visual {
            min-height: 330px;
        }

        .project-copy {
            padding: 32px 25px 38px;
        }

        .project-copy h3 {
            font-size: 38px;
        }

        .project-grid {
            grid-template-columns: 1fr;
        }

        .small-project {
            min-height: 220px;
            gap: 17px;
            padding: 23px 19px;
        }

        footer {
            grid-template-columns: 1fr auto;
        }

        footer p {
            display: none;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .button,
        .project-card,
        .small-project {
            transition: none;
        }
    }
</style>

<svelte:head>
    <title>Carcassonne — Build your kingdom</title>
    <meta
        name="description"
        content="Play Carcassonne online, build a kingdom tile by tile, or explore the tile editor."
    />
</svelte:head>

<main>
    <nav aria-label="Primary navigation">
        <a class="brand" href="/" aria-label="Carcassonne home">
            <span class="brand-mark" aria-hidden="true">
                <img src="/baseGame/Base_Game_C3_Tile_A.jpeg" alt="" />
            </span>
            <span>Carcassonne</span>
        </a>
        <div class="nav-actions">
            <a class="nav-tool" href="/carcassonne/editor">Developer tools</a>
            <a class="nav-play" href="/carcassonne/play">
                Play now <span aria-hidden="true">↗</span>
            </a>
        </div>
    </nav>

    <section class="welcome" aria-labelledby="welcome-title">
        <div class="welcome-copy">
            <p class="eyebrow"><span></span> Your next great kingdom starts here</p>
            <h1 id="welcome-title">A world built<br />one tile at a time.</h1>
            <p class="intro">
                Shape the countryside, raise grand cities, and send your meeples out to claim their
                place in a timeless strategy game.
            </p>
            <div class="actions">
                <a class="button button-primary" href="/carcassonne">
                    Discover the game <span aria-hidden="true">→</span>
                </a>
                <a class="button button-quiet" href="/carcassonne/play">Jump into a game</a>
            </div>
            <div class="quick-facts" aria-label="Game details">
                <span>1–6 players</span>
                <span>Build together</span>
                <span>Every game is unique</span>
            </div>
        </div>

        <div class="tile-scene" aria-label="A small landscape of game tiles">
            <div class="scene-glow"></div>
            <div class="scene-label"><span>THE COUNTRYSIDE</span><span>001 — ∞</span></div>
            <div class="tile tile-a"><img src="/baseGame/Base_Game_C3_Tile_D.jpeg" alt="" /></div>
            <div class="tile tile-b"><img src="/baseGame/Base_Game_C3_Tile_H.jpeg" alt="" /></div>
            <div class="tile tile-c"><img src="/baseGame/Base_Game_C3_Tile_L.jpeg" alt="" /></div>
            <div class="tile tile-d"><img src="/baseGame/Base_Game_C3_Tile_R.jpeg" alt="" /></div>
            <div class="tile tile-e"><img src="/baseGame/Base_Game_C3_Tile_A.jpeg" alt="" /></div>
            <p class="scene-caption">Place a tile. Make it yours.</p>
        </div>
    </section>

    <section class="destinations" aria-label="Explore">
        <a class="destination game-destination" href="/carcassonne">
            <span class="destination-icon" aria-hidden="true">✦</span>
            <span class="destination-copy">
                <span class="destination-kicker">THE GAME</span>
                <strong>Discover Carcassonne</strong>
                <span>Learn the game and start building your kingdom.</span>
            </span>
            <span class="destination-arrow" aria-hidden="true">↗</span>
        </a>
        <a class="destination editor-destination" href="/carcassonne/editor">
            <span class="destination-icon editor-icon" aria-hidden="true">⌘</span>
            <span class="destination-copy">
                <span class="destination-kicker">THE WORKSHOP</span>
                <strong>Tile anchor editor</strong>
                <span>Explore tile features and adjust meeple anchors.</span>
            </span>
            <span class="destination-arrow" aria-hidden="true">↗</span>
        </a>
    </section>

    <footer>
        <span>Take your place in the countryside.</span><span>CARCASSONNE · ONLINE</span>
    </footer>
</main>

<style>
    main {
        width: min(1200px, calc(100% - 64px));
        min-height: 100vh;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
    }

    nav {
        height: 92px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid rgb(239 232 210 / 10%);
    }

    .brand {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        color: #f7f2e7;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 21px;
        font-weight: 700;
        text-decoration: none;
    }

    .brand-mark {
        width: 40px;
        height: 40px;
        overflow: hidden;
        border: 1px solid rgb(255 255 255 / 24%);
        border-radius: 6px;
        box-shadow: 0 7px 20px rgb(0 0 0 / 25%);
        transform: rotate(-4deg);
    }

    .brand-mark img,
    .tile img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .nav-actions {
        display: flex;
        align-items: center;
        gap: 28px;
        font-size: 13px;
        font-weight: 700;
    }

    .nav-tool {
        color: #c0c6bc;
        text-decoration: none;
    }

    .nav-play {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        padding: 11px 15px;
        border: 1px solid rgb(214 193 121 / 45%);
        border-radius: 3px;
        color: #e4d59f;
        text-decoration: none;
    }

    .welcome {
        min-height: 570px;
        flex: 1;
        display: grid;
        grid-template-columns: 1fr 0.94fr;
        align-items: center;
        gap: 36px;
        padding: 40px 0 50px;
    }

    .welcome-copy {
        position: relative;
        z-index: 1;
        padding: 12px 0 20px;
    }

    .eyebrow,
    .destination-kicker {
        color: #cbb879;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.17em;
        text-transform: uppercase;
    }

    .eyebrow {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0 0 24px;
    }

    .eyebrow span {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #d3bd70;
        box-shadow: 0 0 12px rgb(211 189 112 / 65%);
    }

    h1 {
        margin: 0;
        color: #f8f3e8;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: clamp(54px, 6.4vw, 82px);
        font-weight: 500;
        letter-spacing: -0.06em;
        line-height: 0.99;
        text-wrap: balance;
    }

    .intro {
        max-width: 470px;
        margin: 25px 0 29px;
        color: #b7c0b7;
        font-size: 16px;
        line-height: 1.75;
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
    }

    .button {
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 0 17px;
        border-radius: 3px;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
        transition:
            transform 160ms ease,
            background 160ms ease;
    }

    .button:hover,
    .destination:hover {
        transform: translateY(-2px);
    }

    .button-primary {
        background: #d6c179;
        color: #172016;
    }

    .button-primary:hover {
        background: #e4d18e;
    }

    .button-quiet {
        border: 1px solid rgb(239 232 210 / 18%);
        color: #e2e4da;
    }

    .quick-facts {
        display: flex;
        flex-wrap: wrap;
        gap: 0;
        margin-top: 37px;
        color: #929e93;
        font-size: 10px;
        font-weight: 700;
    }

    .quick-facts span + span::before {
        content: '·';
        margin: 0 11px;
        color: #cbb879;
    }

    .tile-scene {
        position: relative;
        width: 100%;
        max-width: 500px;
        aspect-ratio: 1.05;
        justify-self: end;
        isolation: isolate;
    }

    .scene-glow {
        position: absolute;
        inset: 14%;
        z-index: -1;
        border-radius: 50%;
        background: rgb(191 157 79 / 10%);
        filter: blur(40px);
    }

    .scene-label,
    .scene-caption {
        position: absolute;
        z-index: 5;
        color: #939b8c;
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.15em;
    }

    .scene-label {
        inset: 8% 2% auto;
        display: flex;
        justify-content: space-between;
    }

    .scene-caption {
        right: 2%;
        bottom: 3%;
        margin: 0;
        color: #d0c28f;
        letter-spacing: 0.08em;
    }

    .tile {
        position: absolute;
        width: 42%;
        aspect-ratio: 1;
        overflow: hidden;
        border: 5px solid #d5cfb6;
        border-radius: 3px;
        background: #d5cfb6;
        box-shadow: 0 17px 35px rgb(0 0 0 / 37%);
    }

    .tile-a {
        top: 17%;
        left: 13%;
        transform: rotate(-11deg);
    }

    .tile-b {
        top: 14%;
        right: 6%;
        transform: rotate(7deg);
    }

    .tile-c {
        bottom: 12%;
        left: 5%;
        transform: rotate(6deg);
    }

    .tile-d {
        right: 12%;
        bottom: 7%;
        transform: rotate(-7deg);
    }

    .tile-e {
        top: 33%;
        left: 34%;
        z-index: 2;
        width: 34%;
        border-width: 4px;
        transform: rotate(2deg);
    }

    .destinations {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
        margin: 0 0 38px;
    }

    .destination {
        min-height: 114px;
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px 22px;
        border: 1px solid rgb(239 232 210 / 10%);
        border-radius: 4px;
        background: rgb(255 255 255 / 2%);
        text-decoration: none;
        transition:
            border-color 160ms ease,
            background 160ms ease,
            transform 160ms ease;
    }

    .destination:hover {
        border-color: rgb(214 193 121 / 40%);
        background: rgb(255 255 255 / 4%);
    }

    .destination-icon {
        width: 38px;
        height: 38px;
        flex: 0 0 38px;
        display: grid;
        place-items: center;
        border: 1px solid rgb(214 193 121 / 30%);
        border-radius: 50%;
        color: #d6c179;
        font-size: 17px;
    }

    .editor-icon {
        color: #a4b7a3;
        border-color: rgb(164 183 163 / 30%);
    }

    .destination-copy {
        min-width: 0;
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 5px;
    }

    .destination-kicker {
        font-size: 8px;
    }

    .destination-copy strong {
        color: #f0ecdf;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 17px;
        font-weight: 600;
    }

    .destination-copy > span:last-child {
        color: #9da69b;
        font-size: 11px;
        line-height: 1.5;
    }

    .destination-arrow {
        align-self: flex-start;
        color: #b0b6a8;
        font-size: 14px;
    }

    footer {
        min-height: 52px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        border-top: 1px solid rgb(239 232 210 / 10%);
        color: #788579;
        font-size: 9px;
    }

    footer span:last-child {
        letter-spacing: 0.12em;
    }

    @media (max-width: 760px) {
        main {
            width: min(100% - 40px, 560px);
        }

        nav {
            height: 76px;
        }

        .welcome {
            min-height: 0;
            grid-template-columns: 1fr;
            gap: 18px;
            padding: 60px 0 30px;
        }

        .welcome-copy {
            padding: 0;
        }

        h1 {
            font-size: clamp(54px, 12vw, 76px);
        }

        .tile-scene {
            width: min(100%, 430px);
            justify-self: center;
        }

        .destinations {
            grid-template-columns: 1fr;
            margin-bottom: 28px;
        }
    }

    @media (max-width: 480px) {
        main {
            width: calc(100% - 32px);
        }

        .brand {
            gap: 9px;
            font-size: 18px;
        }

        .brand-mark {
            width: 34px;
            height: 34px;
        }

        .nav-actions {
            gap: 13px;
            font-size: 11px;
        }

        .nav-play {
            gap: 6px;
            padding: 9px 10px;
        }

        .welcome {
            padding-top: 46px;
        }

        .eyebrow {
            font-size: 9px;
        }

        h1 {
            font-size: clamp(47px, 13vw, 61px);
        }

        .intro {
            font-size: 14px;
        }

        .actions {
            align-items: stretch;
            flex-direction: column;
        }

        .quick-facts {
            margin-top: 25px;
            font-size: 9px;
        }

        .quick-facts span + span::before {
            margin: 0 7px;
        }

        .destination {
            gap: 12px;
            padding: 16px 14px;
        }

        .destination-copy strong {
            font-size: 15px;
        }

        footer {
            font-size: 8px;
        }
    }
</style>

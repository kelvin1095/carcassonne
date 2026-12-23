<svelte:head>
    <title>Carcassonne - Home</title>
</svelte:head>

<main>
    <nav aria-label="Primary navigation">
        <a class="brand" href="/carcassonne" aria-label="Carcassonne home">
            <span class="brand-mark" aria-hidden="true">
                <img src="/baseGame/Base_Game_C3_Tile_A.jpeg" alt="" />
            </span>
            <span>Carcassonne</span>
        </a>
        <a class="nav-link" href="/carcassonne/play">Play now</a>
    </nav>

    <section class="hero">
        <div class="copy">
            <p class="eyebrow">A tabletop classic, rebuilt for the browser</p>
            <h1>Build a kingdom.<br />Claim the countryside.</h1>
            <p class="subtitle">
                Place roads, cities, monasteries and fields while your meeples compete for control
                of every corner of the board.
            </p>
            <div class="actions">
                <a class="primary-button" href="/carcassonne/play">
                    <span>Start a game</span>
                    <span aria-hidden="true">→</span>
                </a>
                <a class="text-button" href="/carcassonne/editor">Developer tools</a>
            </div>
            <ul class="features" aria-label="Game features">
                <li>1–6 players</li>
                <li>Local multiplayer</li>
                <li>Expansions</li>
            </ul>
        </div>

        <div class="board-art" aria-label="A sample arrangement of Carcassonne tiles">
            <div class="tile tile-one">
                <img src="/baseGame/Base_Game_C3_Tile_D.jpeg" alt="" />
            </div>
            <div class="tile tile-two">
                <img src="/baseGame/Base_Game_C3_Tile_H.jpeg" alt="" />
            </div>
            <div class="tile tile-three">
                <img src="/baseGame/Base_Game_C3_Tile_L.jpeg" alt="" />
            </div>
            <div class="tile tile-four">
                <img src="/baseGame/Base_Game_C3_Tile_R.jpeg" alt="" />
            </div>
        </div>
    </section>
</main>

<style>
    main {
        position: relative;
        min-height: 100vh;
        box-sizing: border-box;
        overflow: hidden;
    }

    nav {
        width: min(1180px, calc(100% - 48px));
        height: 96px;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        color: #f7f2e7;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 21px;
        font-weight: 700;
        text-decoration: none;
    }

    .brand-mark {
        width: 42px;
        height: 42px;
        display: block;
        overflow: hidden;
        border: 1px solid rgb(255 255 255 / 25%);
        border-radius: 7px;
        box-shadow: 0 8px 24px rgb(0 0 0 / 25%);
        transform: rotate(-4deg);
    }

    .brand-mark img,
    .tile img {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: cover;
    }

    .nav-link {
        color: #d8d4c8;
        font-size: 14px;
        font-weight: 700;
        text-decoration: none;
        border-bottom: 1px solid rgb(216 212 200 / 40%);
        padding: 8px 1px 6px;
    }

    .hero {
        width: min(1180px, calc(100% - 48px));
        min-height: calc(100vh - 96px);
        margin: 0 auto;
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(380px, 0.88fr);
        align-items: center;
        gap: 32px;
        padding-bottom: 7vh;
        box-sizing: border-box;
    }

    .copy {
        position: relative;
        z-index: 2;
        max-width: 650px;
    }

    .eyebrow {
        margin: 0 0 18px;
        color: #cbb377;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.16em;
        text-transform: uppercase;
    }

    h1 {
        margin: 0;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: clamp(52px, 7vw, 88px);
        font-weight: 700;
        line-height: 0.96;
        letter-spacing: -0.055em;
        text-wrap: balance;
    }

    .subtitle {
        max-width: 570px;
        margin: 28px 0 32px;
        color: #bfc6be;
        font-size: clamp(17px, 2vw, 20px);
        line-height: 1.65;
    }

    .actions {
        display: flex;
        align-items: center;
        gap: 26px;
    }

    .primary-button {
        min-width: 190px;
        height: 56px;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding: 0 20px;
        border: 1px solid #e2d19d;
        border-radius: 4px;
        background: #d6c179;
        box-shadow: 0 14px 38px rgb(0 0 0 / 25%);
        color: #172016;
        font-size: 15px;
        font-weight: 800;
        text-decoration: none;
        transition:
            transform 160ms ease,
            background 160ms ease;
    }

    .primary-button:hover {
        background: #e2cf91;
        transform: translateY(-2px);
    }

    .text-button {
        color: #dfe3dc;
        font-size: 14px;
        font-weight: 750;
        text-decoration: none;
        border-bottom: 1px solid rgb(223 227 220 / 35%);
        padding-bottom: 5px;
    }

    .features {
        margin: 38px 0 0;
        padding: 0;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        list-style: none;
    }

    .features li {
        color: #9fa99f;
        font-size: 12px;
        font-weight: 700;
    }

    .features li:not(:last-child)::after {
        content: '•';
        margin-left: 10px;
        color: #617066;
    }

    .board-art {
        position: relative;
        width: min(100%, 510px);
        aspect-ratio: 1 / 0.92;
        justify-self: end;
        filter: drop-shadow(0 28px 38px rgb(0 0 0 / 35%));
    }

    .board-art::before {
        content: '';
        position: absolute;
        width: 370px;
        height: 370px;
        right: -70px;
        bottom: -50px;
        border: 1px solid rgb(214 193 121 / 12%);
        border-radius: 50%;
        box-shadow:
            0 0 0 45px rgb(214 193 121 / 3%),
            0 0 0 90px rgb(214 193 121 / 2%);
    }

    .tile {
        position: absolute;
        width: 210px;
        height: 210px;
        overflow: hidden;
        border: 6px solid #d6d0b8;
        border-radius: 3px;
        background: #d6d0b8;
        box-shadow: 0 18px 30px rgb(0 0 0 / 38%);
    }

    .tile-one {
        z-index: 1;
        left: 18%;
        top: 18%;
        transform: rotate(-9deg);
    }

    .tile-two {
        z-index: 2;
        right: 2%;
        top: 7%;
        transform: rotate(7deg);
    }

    .tile-three {
        z-index: 3;
        left: 2%;
        bottom: 1%;
        transform: rotate(5deg);
    }

    .tile-four {
        z-index: 4;
        right: 8%;
        bottom: -5%;
        transform: rotate(-6deg);
    }

    @media (max-width: 850px) {
        nav {
            width: min(100% - 36px, 1180px);
            height: 82px;
        }

        .hero {
            width: min(100% - 36px, 1180px);
            min-height: calc(100vh - 82px);
            grid-template-columns: 1fr;
            align-content: center;
            gap: 25px;
            padding: 40px 0 70px;
        }

        .copy {
            max-width: 620px;
        }

        h1 {
            font-size: clamp(48px, 13vw, 72px);
        }

        .board-art {
            width: 390px;
            max-width: 82%;
            margin: -10px auto 0;
            justify-self: center;
        }

        .tile {
            width: 160px;
            height: 160px;
        }
    }

    @media (max-width: 520px) {
        nav {
            height: 72px;
        }

        .brand-mark {
            width: 36px;
            height: 36px;
        }

        .brand {
            font-size: 17px;
        }

        .nav-link {
            display: none;
        }

        .hero {
            min-height: calc(100vh - 72px);
            align-content: start;
            padding-top: 48px;
        }

        h1 {
            font-size: clamp(44px, 14vw, 58px);
        }

        .subtitle {
            margin: 22px 0 26px;
            font-size: 16px;
        }

        .actions {
            align-items: flex-start;
            flex-direction: column;
            gap: 18px;
        }

        .primary-button {
            width: 100%;
        }

        .features {
            margin-top: 28px;
        }

        .board-art {
            width: 310px;
            max-width: 88%;
            margin-top: 30px;
        }

        .tile {
            width: 132px;
            height: 132px;
            border-width: 4px;
        }
    }
</style>

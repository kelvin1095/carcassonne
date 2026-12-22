<script lang="ts">
    import type { ExpansionId } from '#lib/types/game.ts';
    import type { ExpansionOption } from '#lib/data/gameSetup.ts';

    let {
        expansion,
        selected,
        onToggle,
    }: {
        expansion: ExpansionOption;
        selected: boolean;
        onToggle: (id: ExpansionId) => void;
    } = $props();
</script>

<label class="expansion-option" class:enabled={selected}>
    <input
        type="checkbox"
        value={expansion.id}
        checked={selected}
        onchange={() => onToggle(expansion.id)}
    />
    <span class="expansion-copy">
        <span class="expansion-name">{expansion.name}</span>
        <span class="expansion-description">{expansion.description}</span>
    </span>
</label>

<style>
    .expansion-option {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 9px 12px;
        border: 1px solid #43594a;
        border-radius: 10px;
        background: #19271f;
        cursor: pointer;
    }

    .expansion-option.enabled {
        border-color: #e3bd70;
        background: #2c3b2b;
    }

    input {
        width: 18px;
        height: 18px;
        flex: 0 0 auto;
        accent-color: #d9b469;
    }

    .expansion-copy {
        display: grid;
        gap: 4px;
    }

    .expansion-name {
        color: #e4ecdf;
        font-size: 0.92rem;
        font-weight: 650;
    }

    .expansion-description {
        color: #9eafa2;
        font-size: 0.8rem;
    }
</style>

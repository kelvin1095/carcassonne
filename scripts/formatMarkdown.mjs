import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import prettier from 'prettier';

const markdownWidth = 120;
const ignoredDirectories = new Set(['.git', '.svelte-kit', 'build', 'node_modules']);

async function findMarkdownFiles(target) {
    const absoluteTarget = path.resolve(target);
    const stat = await fs.stat(absoluteTarget);
    if (stat.isFile()) {
        return /\.(md|markdown)$/i.test(absoluteTarget) ? [absoluteTarget] : [];
    }

    const files = [];
    for (const entry of await fs.readdir(absoluteTarget, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (!ignoredDirectories.has(entry.name)) {
                files.push(...(await findMarkdownFiles(path.join(absoluteTarget, entry.name))));
            }
        } else if (/\.(md|markdown)$/i.test(entry.name)) {
            files.push(path.join(absoluteTarget, entry.name));
        }
    }
    return files;
}

async function main() {
    const args = process.argv.slice(2);
    const check = args.includes('--check');
    const targets = args.filter((arg) => arg !== '--check');
    if (targets.length === 0) targets.push('.');

    const files = [...new Set((await Promise.all(targets.map(findMarkdownFiles))).flat())];
    let changed = false;

    for (const absolutePath of files.sort()) {
        const source = await fs.readFile(absolutePath, 'utf8');
        const prettierConfig = await prettier.resolveConfig(absolutePath);
        const formatted = await prettier.format(source, {
            ...prettierConfig,
            filepath: absolutePath,
            parser: 'markdown',
            printWidth: markdownWidth,
            proseWrap: 'always',
        });

        if (formatted === source) continue;
        changed = true;
        const relativePath = path.relative(process.cwd(), absolutePath);
        if (check) {
            console.log(`${relativePath} needs formatting`);
        } else {
            await fs.writeFile(absolutePath, formatted);
            console.log(`Formatted ${relativePath}`);
        }
    }

    if (check && changed) process.exitCode = 1;
}

await main();

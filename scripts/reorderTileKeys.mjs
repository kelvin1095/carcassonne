import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import prettier from 'prettier';
import ts from 'typescript';

const priority = {
    kind: 10,
    id: 20,
    label: 30,
    choices: 40,
    image: 50,
    category: 60,
    role: 70,
    effect: 80,
    type: 90,
    north: 100,
    east: 110,
    south: 120,
    west: 130,
    x: 140,
    y: 150,
    edges: 160,
    anchor: 170,
    attributes: 180,
    adjacentCityIds: 190,
    features: 210,
    width: 220,
    height: 230,
    segments: 240,
};

function propertyName(property) {
    if (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) {
        return property.name.text;
    }
    return undefined;
}

function reorderObject(object) {
    const names = object.properties.map(propertyName).filter(Boolean);
    const hasKnownKeys = names.some((name) => priority[name] !== undefined);
    if (!hasKnownKeys) return object;

    const properties = [...object.properties].sort((left, right) => {
        const leftName = propertyName(left);
        const rightName = propertyName(right);
        const leftPriority = leftName ? (priority[leftName] ?? 1000) : 1000;
        const rightPriority = rightName ? (priority[rightName] ?? 1000) : 1000;
        return leftPriority - rightPriority;
    });

    if (properties.every((property, index) => property === object.properties[index])) {
        return object;
    }
    return ts.factory.updateObjectLiteralExpression(object, properties);
}

async function main() {
    const args = process.argv.slice(2);
    const check = args.includes('--check');
    const files = args.filter((arg) => arg !== '--check');
    if (files.length === 0) files.push('src/lib/data/baseGameTiles.ts');

    let changed = false;
    for (const file of files) {
        const absolutePath = path.resolve(file);
        const source = await fs.readFile(absolutePath, 'utf8');
        const sourceFile = ts.createSourceFile(
            absolutePath,
            source,
            ts.ScriptTarget.Latest,
            true,
            ts.ScriptKind.TS,
        );

        const transformer = (context) => {
            const visit = (node) => {
                const visited = ts.visitEachChild(node, visit, context);
                return ts.isObjectLiteralExpression(visited) ? reorderObject(visited) : visited;
            };
            return (rootNode) => ts.visitNode(rootNode, visit);
        };

        const transformed = ts.transform(sourceFile, [transformer]).transformed[0];
        const printer = ts.createPrinter({
            newLine: ts.NewLineKind.LineFeed,
            preserveSourceNewlines: true,
        });
        const printed = printer.printFile(transformed);
        const prettierConfig = await prettier.resolveConfig(absolutePath);
        const formatted = await prettier.format(printed, {
            ...prettierConfig,
            filepath: absolutePath,
            parser: 'typescript',
        });

        if (formatted === source) continue;
        changed = true;
        if (check) {
            console.log(`${file} needs tile-key reordering`);
        } else {
            await fs.writeFile(absolutePath, formatted);
            console.log(`Reordered tile keys in ${file}`);
        }
    }

    if (check && changed) process.exitCode = 1;
}

await main();

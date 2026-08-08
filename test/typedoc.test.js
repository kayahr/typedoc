import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert";
import { mkdtemp, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { exec } from "node:child_process";
import { promisify } from "node:util";

const rawExecAsync = promisify(exec);
const tmpPrefix = join(tmpdir(), "@kayahr-typedoc-");

async function execAsync(command, options) {
    await rawExecAsync(`${command} > stdout.txt 2> stderr.txt`, options);
    return {
        stdout: await readFile(join(options.cwd, "stdout.txt"), "utf8"),
        stderr: await readFile(join(options.cwd, "stderr.txt"), "utf8")
    };
}

describe("typedoc", () => {
    let tmpDir;

    beforeEach(async () => {
        // Create temporary working directory
        tmpDir = await mkdtemp(tmpPrefix);

        // Copy typedoc bundle into bin directory
        const binDir = join(tmpDir, "lib");
        await mkdir(binDir);
        await cp("lib", binDir, { recursive: true });
        await writeFile(join(tmpDir, "package.json"), JSON.stringify({
            name: "typedoc-test",
            type: "module"
        }));
    });

    afterEach(async () => {
        await rm(tmpDir, { recursive: true });
    });

    it("correctly outputs help", async () => {
        const { stdout, stderr } = await execAsync("node lib/bin/cli.js --help", { cwd: tmpDir });
        assert.equal(stderr, "");
        assert.match(stdout, /^typedoc path\/to\/entry\.ts.*/);
    });

    it("generates documentation without an installed TypeScript", async () => {
        await writeFile(join(tmpDir, "entry.ts"), "export const answer: number = 42;\n");

        const { stderr } = await execAsync("node lib/bin/cli.js --json output.json entry.ts", { cwd: tmpDir });

        assert.equal(stderr, "");
        const output = JSON.parse(await readFile(join(tmpDir, "output.json"), "utf8"));
        assert.equal(output.children[0].name, "answer");
    });
});

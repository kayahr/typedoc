import { describe, it } from "node:test";
import assert from "node:assert";
import packageJSON from "../package.json" with { type: "json" };
import typescriptPackageJSON from "typescript/package.json" with { type: "json" };

describe("version", () => {
    it("matches upstream version", () => {
        const typedocVersion = packageJSON.devDependencies["typedoc"];
        const bundleVersion = packageJSON.version;
        assert(bundleVersion.startsWith(`${typedocVersion}-bundle.`));
    });

    it("uses TypeScript 6", () => {
        assert.match(
            typescriptPackageJSON.version,
            /^6\./,
            "TypeDoc no longer installs TypeScript 6; remove the temporary TypeScript embedding"
        );
    });
});

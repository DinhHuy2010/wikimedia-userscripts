import { Mwn } from "mwn";
import { Wikis } from "../src/wikis/types.ts";
import _wikis from "../data/wikis.json" with { type: "json" };
import { BuildTarget } from "./types.ts";

const WIKIS = _wikis as Wikis;

const WIKIMEDIA_OAUTH_ACCESS_TOKEN = Deno.env.get(
    "WIKIMEDIA_OAUTH_ACCESS_TOKEN",
);
const UNDER_GITHUB_ACTIONS = Deno.env.get("GITHUB_ACTIONS") === "true";

const USER_AGENT =
    `DinhHuy2010/wikimedia-userscripts Deno/${Deno.version.deno} (+https://meta.wikimedia.org/wiki/User:DinhHuy2010)`;

async function loadConfig() {
    const module = await import("../config.ts");
    return module.config;
}
const conf = await loadConfig();

function createEditSummary(page: string): string {
    if (!UNDER_GITHUB_ACTIONS) {
        return `Update ${page} from wikimedia-userscripts repository`;
    }
    const sha = Deno.env.get("GITHUB_SHA")?.slice(0, 7) || "unknown";
    const ref = Deno.env.get("GITHUB_REF") || "unknown";
    const runId = Deno.env.get("GITHUB_RUN_ID") || "unknown";
    return `Update ${page} from wikimedia-userscripts repository via GitHub Actions (${sha}@${ref} via run #${runId})`;
}

async function publishFromBuildTarget(mwn: Mwn, target: BuildTarget) {
    let blob: string;
    try {
        blob = await Deno.readTextFile(target.expectedOutputLocation);
    } catch (error) {
        console.error(
            `Error reading file at ${target.expectedOutputLocation}:`,
            error,
            " Maybe the file doesn't exist?",
        );
        return;
    }
    return mwn.save(
        target.targetpage,
        blob,
        createEditSummary(target.targetpage),
    );
}

async function getBuildTargets(): Promise<BuildTarget[]> {
    let o: string[];
    try {
        o = JSON.parse(await Deno.readTextFile("./scripts/built-files.json"));
    } catch (error) {
        console.error("Error reading built files:", error);
        Deno.exit(1);
    }
    return o.map((codename) => {
        const target = conf.buildTargets[codename];
        if (!target) {
            throw new Error(`Unknown build target codename: ${codename}`);
        }
        return target;
    });
}

export async function main(): Promise<void> {
    if (!WIKIMEDIA_OAUTH_ACCESS_TOKEN) {
        console.error(
            "WIKIMEDIA_OAUTH_ACCESS_TOKEN must be set in the environment.",
        );
        Deno.exit(1);
    }
    console.log(`Publishing scripts...`);
    if (UNDER_GITHUB_ACTIONS) {
        console.info(
            "Running under GitHub Actions!",
        );
    }
    const promises = (await getBuildTargets()).map(async (target) => {
        const apiUrl = new URL(WIKIS[target.targetwiki].url);
        apiUrl.pathname = "/w/api.php";
        const mwn = await Mwn.init({
            apiUrl: apiUrl.toString(),
            userAgent: USER_AGENT,
            OAuth2AccessToken: WIKIMEDIA_OAUTH_ACCESS_TOKEN,
        });
        const response = await publishFromBuildTarget(mwn, target);
        console.debug(response);
        if (response?.nochange) {
            console.log(`No changes made to ${target.name}`);
        } else {
            console.log("Update complete.");
            console.log(`Result: ${response?.result}`);
            console.log(`New revision ID: ${response?.newrevid}`);
        }
    });
    await Promise.all(promises);
    console.log("All updates completed.");
}

if (import.meta.main) {
    await main();
}

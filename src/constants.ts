/**
 * @private
 * @description Constants used in the global script
 */

const WIKIBASE_DATA_NS = [640, 120, 146, 0];

export const SCRIPT_NAME = "User:DinhHuy2010/global.js";
export const DATABASE_NAME = mw.config.get("wgDBname");
export const NAMESPACE = mw.config.get("wgNamespaceNumber");
export const IS_IN_SPECIAL_NAMESPACE = NAMESPACE < 0;
export const IS_IN_WIKIDATA_DATA_NAMESPACE =
    WIKIBASE_DATA_NS.includes(NAMESPACE) &&
    mw.config.get("wgDBname") === "wikidatawiki";
export const VECTOR_SKINS = ["vector", "vector-2022"];
export const SKIN = mw.config.get("skin");
export const SKINS_FOR_VECTOR_SELECTOR = [...VECTOR_SKINS, "monobook"];

export const GIT_BRANCH = "nextgen-2026";
export const REPOSITORY = "DinhHuy2010/wikimedia-userscripts";

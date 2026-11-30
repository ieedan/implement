import { addAPIProvider, getAPIConfig, listAPIProviders } from "@iconify/core/lib/api/config";
import { loadIcon, loadIcons } from "@iconify/core/lib/api/icons";
import { setCustomIconLoader, setCustomIconsLoader } from "@iconify/core/lib/api/loaders";
import { setAPIModule } from "@iconify/core/lib/api/modules";
import { fetchAPIModule, getFetch, setFetch } from "@iconify/core/lib/api/modules/fetch";
import { sendAPIQuery } from "@iconify/core/lib/api/query";
import {
	addCollection,
	addIcon,
	allowSimpleNames,
	getIcon,
	getIconData,
	iconLoaded,
} from "@iconify/core/lib/storage/functions";
import { listIcons } from "@iconify/core/lib/storage/storage";

// Iconify names are `prefix:name` or `@provider:prefix:name`. Allowing simple
// names too lets `addIcon("home", data)` register an icon with no prefix, the
// same as the other Iconify components.
allowSimpleNames(true);

// Fetch icons from the Iconify API over `fetch`. This is the only API module
// there is, and it is what turns an unknown name into a request.
setAPIModule("", fetchAPIModule);

/**
 * The Iconify internals that a custom API provider or a test stub reaches
 * for (Iconify exposes the same object as `_api`). Experimental upstream:
 * use it carefully.
 */
export const iconifyApi = {
	getAPIConfig,
	setAPIModule,
	sendAPIQuery,
	setFetch,
	getFetch,
	listAPIProviders,
};

export {
	addAPIProvider,
	addCollection,
	addIcon,
	getIcon,
	getIconData,
	iconLoaded,
	listIcons,
	loadIcon,
	loadIcons,
	setCustomIconLoader,
	setCustomIconsLoader,
};

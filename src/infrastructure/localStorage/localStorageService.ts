import { FollowedChannel } from "../../domain/twitch/service";
import {
	BADGE_ICON_ENABLE_KEY,
	FOLLOWED_CHANNELS_KEY,
	NOTIFICATIONS_ENABLE_KEY,
	TOKEN_KEY,
} from "../../domain/utils/localStorageContants";

/**
 * Returns if the notifications flag is stored (enabled or disabled)
 */
export const isNotificationFlagStored = async (): Promise<string | undefined> =>
	(await chrome.storage.local.get(NOTIFICATIONS_ENABLE_KEY))[
		NOTIFICATIONS_ENABLE_KEY
	];

/**
 * Returns if the notifications are enabled
 */
export const isNotificationFlagEnabled = async (): Promise<boolean> =>
	(await isNotificationFlagStored()) === "true";

/**
 * Returns Twitch token
 */
export const getTokenFromStorage = async (): Promise<string> =>
	(await chrome.storage.local.get(TOKEN_KEY))[TOKEN_KEY] || "";

/**
 * Saves the Twitch token
 * @param { string } token - Twitch authentication token
 */
export const storeTokenOnStorage = async (token: string): Promise<void> =>
	await chrome.storage.local.set({ [TOKEN_KEY]: token });

/**
 * saves the current state of the notifications
 * @param {boolean} state - Notifications flag
 */
export const storeNotificationsFlagOnStorage = async (state: boolean) =>
	await chrome.storage.local.set({ [NOTIFICATIONS_ENABLE_KEY]: state + "" });

/**
 * Removes the token and the cached followed channels from local storage
 */
export const clearTokenFromStorage = async (): Promise<void> =>
	await chrome.storage.local.remove([TOKEN_KEY, FOLLOWED_CHANNELS_KEY]);

/**
 * Returns the followed channels cached on the last refresh, or null if never loaded
 */
export const getFollowedChannelsFromStorage = async (): Promise<
	FollowedChannel[] | null
> =>
	((await chrome.storage.local.get(FOLLOWED_CHANNELS_KEY))[
		FOLLOWED_CHANNELS_KEY
	] as FollowedChannel[] | undefined) ?? null;

/**
 * Caches the followed channels so the offline tab can render without API calls
 * @param {FollowedChannel[]} channels - All followed channels, live or offline
 */
export const storeFollowedChannelsOnStorage = async (
	channels: FollowedChannel[],
): Promise<void> =>
	await chrome.storage.local.set({ [FOLLOWED_CHANNELS_KEY]: channels });

/**
 * saves the badge icon setting
 * @param {boolean} state - Badge icon flag
 */
export const storeBadgeIconFlagOnStorage = async (state: boolean) =>
	await chrome.storage.local.set({ [BADGE_ICON_ENABLE_KEY]: state + "" });

/**
 * Returns if the badge icon is enabled
 */
export const isBadgeIconFlagStored = async (): Promise<string | undefined> =>
	(await chrome.storage.local.get(BADGE_ICON_ENABLE_KEY))[
		BADGE_ICON_ENABLE_KEY
	];

/**
 * Returns if the badge icon is enabled
 */
export const isBadgeIconFlagEnabled = async (): Promise<boolean> =>
	(await isBadgeIconFlagStored()) === "true";

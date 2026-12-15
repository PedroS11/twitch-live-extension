import {
	getTwitchFollowedChannels,
	getTwitchFollowedStreams,
	getTwitchStreams,
	getTwitchUsers,
	validateTwitchToken,
} from "./twitchRepository";
import { getTokenFromStorage } from "../localStorage/localStorageService";
import {
	GetFollowedStreamsResponse,
	GetStreamsResponse,
	GetUsersResponse,
	TwitchFollowedChannel,
	TwitchFollowedStream,
	TwitchStream,
	TwitchUser,
	ValidateTokenResponse,
} from "../../domain/twitch/api";
import {
	FollowedStream,
	FollowedStreamResponse,
	FollowedChannel,
	TopStream,
	TopStreamResponse,
} from "../../domain/twitch/service";
import { createFollowedTopStream } from "./twitchHelpers";
import {
	ONE_MINUTE_IN_MILLISECONDS,
	POOLING_JUST_WENT_LIVE,
} from "../../domain/background/constants";

/**
 * Gets Twitch user by its id
 * @param {string} userId - Twitch user id
 */
export const getUserById = async (userId: string): Promise<TwitchUser> => {
	const response: GetUsersResponse = await getTwitchUsers([userId]);

	return response?.data[0];
};

/**
 * Gets the token information for the current logged in user
 */
export const getCurrentUser = async (): Promise<
	ValidateTokenResponse | undefined
> => {
	try {
		return await validateTwitchToken();
	} catch (error) {
		console.error(
			"Error getting current user",
			JSON.stringify(error?.response?.data) || error.message,
		);
		return undefined;
	}
};

export const getFollowedStreams = async (
	userId: string,
	cursor?: string,
	first = 20,
): Promise<FollowedStreamResponse> => {
	const streams: GetFollowedStreamsResponse = await getTwitchFollowedStreams(
		userId,
		cursor,
		first,
	);

	const promisesGetExtraInfo = streams.data.map(
		async (stream: TwitchFollowedStream): Promise<FollowedStream> => {
			const streamer: TwitchUser = await getUserById(stream.user_id);

			const result: FollowedStream = createFollowedTopStream(stream, streamer);

			return result as FollowedStream;
		},
	);

	const response: FollowedStreamResponse = {
		cursor: streams.pagination?.cursor,
		data: [],
	};

	const responseLivestreams: PromiseSettledResult<FollowedStream>[] =
		await Promise.allSettled(promisesGetExtraInfo);

	responseLivestreams.forEach(
		(result: PromiseSettledResult<FollowedStream>) => {
			if (result.status === "fulfilled") {
				response.data = [...response.data, result.value];
			}
		},
	);

	return response;
};

export const getAllFollowedStreams = async (
	userId: string,
): Promise<FollowedStream[]> => {
	try {
		let streams: FollowedStream[] = [];
		let response: FollowedStreamResponse;
		let cursor: string | undefined = "";
		do {
			response = await getFollowedStreams(userId, cursor, 100);

			cursor = response?.cursor;
			streams = [...streams, ...response.data];
		} while (response?.cursor);

		return streams;
	} catch (e) {
		console.error(
			"Error getting followed streams",
			JSON.stringify(e?.response?.data) || e.message,
		);
		throw e;
	}
};

/**
 * Gets all channels the user follows, live or offline, sorted by name
 * @param {string} userId - Twitch user id of the logged in user
 */
export const getFollowedChannels = async (
	userId: string,
): Promise<FollowedChannel[]> => {
	let follows: TwitchFollowedChannel[] = [];
	let cursor = "";
	do {
		const page = await getTwitchFollowedChannels(userId, cursor);
		follows = [...follows, ...page.data];
		cursor = page.pagination?.cursor ?? "";
	} while (cursor);

	const ids = follows.map((follow) => follow.broadcaster_id);

	// The users endpoint accepts at most 100 ids per request
	let users: TwitchUser[] = [];
	for (let i = 0; i < ids.length; i += 100) {
		const response = await getTwitchUsers(ids.slice(i, i + 100));
		users = [...users, ...response.data];
	}

	return users
		.map((user) => ({
			id: user.id,
			display_name: user.display_name,
			profile_image_url: user.profile_image_url,
			url: `https://twitch.tv/${user.login}/videos`,
		}))
		.sort((a, b) => a.display_name.localeCompare(b.display_name));
};

export const getNumberOfLivestreams = async (): Promise<number | null> => {
	// The first time it's installed, there's no token, so it shouldn't render the icon
	const token: string = await getTokenFromStorage();
	if (!token) {
		return null;
	}
	const user: ValidateTokenResponse | undefined = await getCurrentUser();

	if (user) {
		const streams: FollowedStream[] = await getAllFollowedStreams(user.user_id);
		return streams.length;
	}

	return null;
};

export const getJustWentLive = async () => {
	const user: ValidateTokenResponse | undefined = await getCurrentUser();
	if (!user) {
		return [];
	}

	const livestreams: FollowedStream[] = await getAllFollowedStreams(
		user.user_id,
	);

	const nowUTC: Date = new Date(new Date().getTime());

	return livestreams.filter(
		(stream: FollowedStream) =>
			Math.round(
				(nowUTC.getTime() - new Date(stream.started_at).getTime()) /
					ONE_MINUTE_IN_MILLISECONDS,
			) <= POOLING_JUST_WENT_LIVE,
	);
};

export const getTopStreams = async (
	cursor?: string,
): Promise<TopStreamResponse> => {
	const streams: GetStreamsResponse = await getTwitchStreams(cursor);

	const promisesGetExtraInfo = streams.data.map(
		async (stream: TwitchStream): Promise<TopStream> => {
			const streamer: TwitchUser = await getUserById(stream.user_id);

			const result: TopStream = createFollowedTopStream(stream, streamer);

			return result as TopStream;
		},
	);

	const response: TopStreamResponse = {
		cursor: streams.pagination?.cursor,
		data: [],
	};

	const responseLivestreams: PromiseSettledResult<TopStream>[] =
		await Promise.allSettled(promisesGetExtraInfo);

	responseLivestreams.forEach((result: PromiseSettledResult<TopStream>) => {
		if (result.status === "fulfilled") {
			response.data = [...response.data, result.value];
		}
	});

	return response;
};

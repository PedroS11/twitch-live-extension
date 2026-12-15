import React, { useEffect, useState, useMemo, useRef } from "react";
import { useTwitchStore } from "../../store/twitch";
import { CircularProgress } from "../../components/circularProgress/CircularProgress";
import { debounce, Tab, Tabs, Typography } from "@mui/material";
import { StreamsList } from "../../components/streamsList/StreamsList";
import { SearchBar } from "../../components/searchBar/SearchBar";
import { FollowedStream, FollowedChannel } from "../../domain/twitch/service";
import {
	getCurrentUser,
	getFollowedChannels,
} from "../../infrastructure/twitch/twitchService";
import { LoginToTwitch } from "./LoginToTwitch";
import { OfflineChannelsList } from "../../components/streamsList/OfflineChannelsList";
import { setupLocalStorageSettings } from "../../infrastructure/utils/setupLocalStorageSettings";
import {
	getFollowedChannelsFromStorage,
	getTokenFromStorage,
	storeFollowedChannelsOnStorage,
} from "../../infrastructure/localStorage/localStorageService";

const FollowedStreams = () => {
	const [inputSearch, setInputSearch] = useState("");
	const [isTyping, setIsTyping] = useState(false);
	const [searchedLivestreams, setSearchedLivestreams] = useState([]);
	const [loggedIn, setLoggedIn] = useState(false);
	const [tab, setTab] = useState<"live" | "offline">("live");
	// All followed channels, cached in storage. Offline = followed minus live,
	// so the offline count follows the live status without any API call
	const [followedChannels, setFollowedChannels] = useState<
		FollowedChannel[] | null
	>(null);
	const [offlineLoading, setOfflineLoading] = useState(false);

	useEffect(() => {
		getFollowedChannelsFromStorage().then(setFollowedChannels);
	}, []);

	const inputRef = useRef<HTMLInputElement>();

	const getLivestreams = useTwitchStore((state) => state.getLivestreams);

	const { livestreams, loading } = useTwitchStore((state) => ({
		livestreams: state.livestreams,
		loading: state.loading,
	}));

	const debouncedSearch = useMemo(
		() =>
			debounce((query: string) => {
				setIsTyping(false);

				setSearchedLivestreams(
					livestreams.filter((stream: FollowedStream) =>
						stream.display_name.toLowerCase().includes(query.toLowerCase()),
					),
				);
			}, 500),
		[livestreams],
	);

	const searchLivestreamsHandler = (query: string) => {
		setIsTyping(true);
		setInputSearch(query);

		if (!query) {
			// If the input becomes empty
			// Set isTyping to false and clean the previous search results to not show them when user starts searching again
			// And, for a brief moment, sees the old search results
			setIsTyping(false);
			setSearchedLivestreams([]);
			return;
		}

		debouncedSearch(query);
	};

	const noStreamsFoundOnSearch = (): boolean =>
		!loading &&
		!isTyping &&
		inputSearch.length > 0 &&
		searchedLivestreams.length === 0;

	const streamsFoundOnSearch = (): boolean =>
		inputSearch.length > 0 && searchedLivestreams.length > 0;

	useEffect(() => {
		inputRef.current?.focus();
	}, [inputRef.current]);

	useEffect(() => {
		(async () => {
			// Since the App launches from this component
			// Make it setup all the settings on load
			await setupLocalStorageSettings();
			const token = await getTokenFromStorage();
			setLoggedIn(!!token);

			if (loggedIn) {
				getLivestreams();
			}
		})();

		return () => {
			debouncedSearch.clear();
		};
	}, [loggedIn]);

	let livestreamsToRender = livestreams;
	if (streamsFoundOnSearch()) {
		livestreamsToRender = searchedLivestreams;
	} else if (noStreamsFoundOnSearch()) {
		livestreamsToRender = [];
	}

	if (!loggedIn) {
		return <LoginToTwitch />;
	}

	const liveIds = livestreams.map((stream) => stream.user_id);
	const offlineChannels = followedChannels?.filter(
		(channel) => !liveIds.includes(channel.id),
	);

	// Opening the offline tab refreshes the cache (new follows, new avatars);
	// the cached list stays visible meanwhile
	const showTab = async (newTab: "live" | "offline") => {
		setTab(newTab);
		// The search bar remounts empty on a tab switch, so clear the filter too
		searchLivestreamsHandler("");
		if (newTab !== "offline" || offlineLoading) {
			return;
		}
		setOfflineLoading(true);
		try {
			const user = await getCurrentUser();
			if (user) {
				const channels = await getFollowedChannels(user.user_id);
				setFollowedChannels(channels);
				await storeFollowedChannelsOnStorage(channels);
			}
		} catch (e) {
			console.log("An unexpected error was thrown", e);
		} finally {
			setOfflineLoading(false);
		}
	};

	const tabs = (
		<Tabs
			value={tab}
			onChange={(_, value) => showTab(value)}
			variant="fullWidth"
			sx={{
				minHeight: 36,
				"& .MuiTab-root": { minHeight: 36, py: 0 },
				"& .Mui-selected": { color: "rgb(190,154,252) !important" },
				"& .MuiTabs-indicator": { backgroundColor: "rgb(190,154,252)" },
			}}
		>
			<Tab value="live" label={`Live (${livestreams.length})`} />
			<Tab
				value="offline"
				label={`Offline${offlineChannels && !loading ? ` (${offlineChannels.length})` : ""}`}
			/>
		</Tabs>
	);

	const searchBar = (
		<SearchBar
			onChangeHandler={(e) => searchLivestreamsHandler(e.target.value)}
			inputRef={(element: HTMLInputElement) => (inputRef.current = element)}
		/>
	);

	if (tab === "offline") {
		return (
			<>
				{searchBar}
				{tabs}
				{offlineLoading && !offlineChannels && <CircularProgress />}
				{offlineChannels && (
					<OfflineChannelsList
						channels={offlineChannels}
						filter={inputSearch}
					/>
				)}
			</>
		);
	}

	return (
		<>
			{searchBar}
			{tabs}

			{!loading && livestreams.length === 0 && (
				<Typography align={"center"}>
					Your followed channels are all offline...
				</Typography>
			)}

			{noStreamsFoundOnSearch() && (
				<Typography align={"center"}>
					{/* eslint-disable-next-line react/no-unescaped-entities */}
					Your search doesn't match any streams
				</Typography>
			)}

			{loading && <CircularProgress />}
			{!loading && <StreamsList liveStreams={livestreamsToRender} />}
		</>
	);
};

export default FollowedStreams;

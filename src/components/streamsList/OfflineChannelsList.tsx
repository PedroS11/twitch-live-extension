import React from "react";
import {
	Avatar,
	List,
	ListItemAvatar,
	ListItemButton,
	ListItemText,
	Typography,
} from "@mui/material";
import { FollowedChannel } from "../../domain/twitch/service";
import { MAX_HEIGHT } from "./StreamsList";

interface OfflineChannelsListProps {
	channels: FollowedChannel[];
	filter: string;
}

export const OfflineChannelsList = ({
	channels,
	filter,
}: OfflineChannelsListProps) => {
	const visible = channels.filter((channel) =>
		channel.display_name.toLowerCase().includes(filter.toLowerCase()),
	);

	if (visible.length === 0) {
		return (
			<Typography align="center">
				{filter
					? "Your search doesn't match any channels"
					: "No offline channels"}
			</Typography>
		);
	}

	return (
		<List dense sx={{ maxHeight: MAX_HEIGHT, overflowY: "auto", py: 0 }}>
			{visible.map((channel) => (
				<ListItemButton
					key={channel.id}
					component="a"
					href={channel.url}
					target="_blank"
					rel="noopener noreferrer"
					divider
					sx={{ backgroundColor: "#4c4c4c", height: 50 }}
				>
					<ListItemAvatar>
						<Avatar
							src={channel.profile_image_url}
							sx={{ filter: "grayscale(1)" }}
						/>
					</ListItemAvatar>
					<ListItemText primary={channel.display_name} />
				</ListItemButton>
			))}
		</List>
	);
};

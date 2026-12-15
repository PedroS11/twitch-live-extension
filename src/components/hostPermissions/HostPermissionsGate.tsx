import React, { ReactNode, useEffect, useState } from "react";
import { Button, Grid, Typography } from "@mui/material";

// Firefox MV3 treats host_permissions as optional: after an install or update
// they can be missing, and every Twitch API call then fails with a CORS error.
const origins: string[] = chrome.runtime.getManifest().host_permissions ?? [];

export const HostPermissionsGate = ({ children }: { children: ReactNode }) => {
	const [granted, setGranted] = useState<boolean | null>(null);

	useEffect(() => {
		chrome.permissions.contains({ origins }).then(setGranted);
	}, []);

	if (granted === null) {
		return null;
	}

	if (granted) {
		return <>{children}</>;
	}

	return (
		<Grid
			container
			direction="column"
			alignItems="center"
			sx={{ marginBottom: "10px", gap: "10px" }}
		>
			<Typography align="center">
				The extension needs access to the Twitch API to load your streams.
			</Typography>
			<Button
				variant="outlined"
				sx={{
					color: "white",
					textTransform: "none",
					borderColor: "rgba(169, 112, 255, 0.4)",
					"&:hover": { borderColor: "rgba(169, 112, 255, 0.6)" },
				}}
				onClick={async () => {
					// Must run directly in the click handler: browsers only allow
					// permission requests from a user gesture
					setGranted(await chrome.permissions.request({ origins }));
				}}
			>
				Grant access
			</Button>
		</Grid>
	);
};

import React from "react";
import {
	BottomNavigation,
	BottomNavigationAction,
	BottomNavigationProps,
	Divider,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import FavoriteIcon from "@mui/icons-material/Favorite";
import SettingsIcon from "@mui/icons-material/Settings";
import ExploreIcon from "@mui/icons-material/Explore";
import { styled } from "@mui/material/styles";
import darkTheme from "../../../theme/darkTheme";

const FooterWrapper = styled(BottomNavigation)<BottomNavigationProps>(() => ({
	"& .Mui-selected, .Mui-selected > svg": {
		color: "rgb(190,154,252)",
	},
	height: 50,
	backgroundColor: darkTheme.palette.background.default,
}));

export const Footer = () => {
	const { pathname } = useLocation();

	return (
		<>
			<Divider />
			<FooterWrapper showLabels value={pathname}>
				<BottomNavigationAction
					label="Favorites"
					value="/"
					component={Link}
					to="/"
					icon={<FavoriteIcon />}
				/>
				<BottomNavigationAction
					label="Explore"
					value="/explore"
					component={Link}
					to="/explore"
					icon={<ExploreIcon />}
				/>
				<BottomNavigationAction
					label="Settings"
					value="/settings"
					component={Link}
					to="/settings"
					icon={<SettingsIcon />}
				/>
			</FooterWrapper>
		</>
	);
};

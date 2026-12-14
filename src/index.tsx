import React from "react";
import ReactDOM from "react-dom";
import darkTheme from "./theme/darkTheme";
import { ThemeProvider } from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { HashRouter, Routes, Route } from "react-router-dom";
import { Header } from "./components/common/header/Header";
import { Footer } from "./components/common/footer/Footer";
import { HostPermissionsGate } from "./components/hostPermissions/HostPermissionsGate";
import "./index.css";

const Explore = React.lazy(() => import("./pages/Explore/Explore"));
const Settings = React.lazy(() => import("./pages/Settings/Settings"));
const FollowedStreams = React.lazy(
	() => import("./pages/FollowedStreams/FollowedStreams"),
);

const routing = (
	<ThemeProvider theme={darkTheme}>
		<HashRouter>
			<CssBaseline />
			<Header />
			<HostPermissionsGate>
				<Routes>
					<Route
						path="/"
						element={
							<React.Suspense fallback={<>...</>}>
								<FollowedStreams />
							</React.Suspense>
						}
					/>
					<Route
						path="/explore"
						element={
							<React.Suspense fallback={<>...</>}>
								<Explore />
							</React.Suspense>
						}
					/>
					<Route
						path="/settings"
						element={
							<React.Suspense fallback={<>...</>}>
								<Settings />
							</React.Suspense>
						}
					/>
					<Route
						path="*"
						element={
							<React.Suspense fallback={<>...</>}>
								<FollowedStreams />
							</React.Suspense>
						}
					/>
				</Routes>
			</HostPermissionsGate>
			<Footer />
		</HashRouter>
	</ThemeProvider>
);

const root = document.createElement("div");
document.body.appendChild(root);
ReactDOM.render(routing, root);

import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import unusedImports from "eslint-plugin-unused-imports";
import prettierConfig from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
	// 1. Base ESLint & TypeScript recommended configs
	eslint.configs.recommended,
	...tseslint.configs.recommended,

	// 2. React recommended flat config + version detection
	{
		...reactPlugin.configs.flat.recommended,
		settings: {
			react: {
				version: "detect",
			},
		},
	},

	// 3. Project language options, globals, plugins, and custom rules
	{
		files: ["**/*.{ts,tsx,js,jsx}"],
		languageOptions: {
			ecmaVersion: "latest",
			sourceType: "module",
			globals: {
				...globals.browser,
				...globals.es2021,
				...globals.jest,
			},
			parserOptions: {
				projectService: true,
				// @ts-ignore
				tsconfigRootDir: import.meta.dirname,
			},
		},
		plugins: {
			"unused-imports": unusedImports,
		},
		rules: {
			indent: ["error", "tab"],
			"linebreak-style": ["error", "unix"],
			quotes: ["error", "double"],
			semi: ["error", "always"],
			"@typescript-eslint/ban-ts-comment": "off",
			"unused-imports/no-unused-imports": "error",
		},
	},

	// 4. Disable rules that conflict with Prettier (must come last)
	prettierConfig,
);

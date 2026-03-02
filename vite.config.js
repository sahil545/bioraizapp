import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import legacy from "@vitejs/plugin-legacy";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";
import { creaoPlugins } from "./config/vite/creao-plugin.mjs";

// https://vitejs.dev/config/
export default defineConfig({
	base: process.env.TENANT_ID ? `/${process.env.TENANT_ID}/` : "./",
	define: {
		"import.meta.env.TENANT_ID": JSON.stringify(process.env.TENANT_ID || ""),
	},
	plugins: [
		...creaoPlugins(),
		TanStackRouterVite({
			autoCodeSplitting: false, // affects pick-n-edit feature. disabled for now.
		}),
		viteReact({
			jsxRuntime: "automatic",
		}),
		svgr(),
		tailwindcss(),
		legacy({
			targets: ["chrome >= 80", "android >= 7"],
			additionalLegacyPolyfills: ["regenerator-runtime/runtime"],
			modernPolyfills: true,
			renderLegacyChunks: true,
		}),
	],
	resolve: {
		alias: {
			"@": resolve(__dirname, "./src"),
		},
	},
	server: {
		host: "0.0.0.0",
		port: 3000,
		allowedHosts: true, // respond to *any* Host header
		watch: {
			usePolling: true,
			interval: 300, // ms; tune if CPU gets high
		},
	},
	build: {
		chunkSizeWarningLimit: 1500,
		target: "es2015", // Target ES2015 for broader browser support (Chrome 51+)
		cssTarget: "chrome80", // Target Chrome 80 for CSS compatibility
		minify: "terser",
		terserOptions: {
			compress: {
				ecma: 2015,
			},
			format: {
				ecma: 2015,
			},
		},
	},
	optimizeDeps: {
		esbuildOptions: {
			target: "es2015",
		},
	},
});

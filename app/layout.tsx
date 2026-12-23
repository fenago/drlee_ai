import { ReactNode } from "react";
import { Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import { themeScript } from "@/lib/theme";
import { Viewport } from "next";
import Script from "next/script";
import { getSEOTags } from "@/libs/seo";
import ClientLayout from "@/components/LayoutClient";
import { ThemeProvider } from "@/components/ThemeProvider";
import LeavingNote from "@/components/site/LeavingNote";
import RememberPartner from "@/components/site/RememberPartner";
import config from "@/config";
import "./globals.css";

// Mona Sans, variable weight and width (SIL Open Font License, see public/fonts)
const mona = localFont({
	src: "../public/fonts/mona-sans.woff2",
	weight: "200 900",
	declarations: [{ prop: "font-stretch", value: "75% 125%" }],
	variable: "--font-mona",
	display: "swap",
});
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const viewport: Viewport = {
	// Will use the primary color of your theme to show a nice theme color in the URL bar of supported browsers
	themeColor: config.colors.main,
	width: "device-width",
	initialScale: 1,
};

// This adds default SEO tags to all pages in our app.
// You can override them in each page passing params to getSOTags() function.
export const metadata = getSEOTags({
	// Proves to Google Search Console and Bing Webmaster Tools that this site is ours. Both re-check, so these have to stay.
	extraTags: { verification: { google: "s_YqbwQM7QxpDQelGGng5LUA9OwrVhcKszdE7x_1L-Q", other: { "msvalidate.01": "73A710CB8C4C023F6B4D309170B73281" } } },
});

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html
			lang="en"
			data-theme="dark"
			className={`dark ${mona.variable} ${playfair.variable} ${mona.className}`}
			suppressHydrationWarning
		>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body className="bg-paper text-ink">
				<ThemeProvider>
					{/* ClientLayout contains all the client wrappers (Crisp chat support, toast messages, tooltips, etc.) */}
					<RememberPartner />
					<ClientLayout>{children}</ClientLayout>
					<LeavingNote />
				</ThemeProvider>
				{/* Visitor measuring. Off until it's connected in the admin. */}
				<Script src="/track.js" strategy="afterInteractive" />
				{/* tawk.to live chat. Loads last, so it never slows the page down. */}
				<Script id="tawk" src="https://embed.tawk.to/6b2727a9cf213843c42fc95e/1ka8f5rpm" strategy="lazyOnload" crossOrigin="anonymous" />
			</body>
		</html>
	);
}

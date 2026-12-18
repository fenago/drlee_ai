import { ReactNode } from "react";
import localFont from "next/font/local";
import { Viewport } from "next";
import { getSEOTags } from "@/libs/seo";
import ClientLayout from "@/components/LayoutClient";
import { ThemeProvider } from "@/components/ThemeProvider";
import config from "@/config";
import "./globals.css";

// Mona Sans, the brand typeface (SIL Open Font License, see public/fonts)
const mona = localFont({ src: "../public/fonts/mona-sans.woff2", weight: "200 900", variable: "--font-mona", display: "swap" });

export const viewport: Viewport = {
	// Will use the primary color of your theme to show a nice theme color in the URL bar of supported browsers
	themeColor: config.colors.main,
	width: "device-width",
	initialScale: 1,
};

// This adds default SEO tags to all pages in our app.
// You can override them in each page passing params to getSOTags() function.
export const metadata = getSEOTags();

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html
			lang="en"
			data-theme="dark"
			className={`dark ${mona.variable} ${mona.className}`}
			suppressHydrationWarning
		>
			<body className="bg-page text-mid">
				<ThemeProvider>
					{/* ClientLayout contains all the client wrappers (Crisp chat support, toast messages, tooltips, etc.) */}
					<ClientLayout>{children}</ClientLayout>
				</ThemeProvider>
			</body>
		</html>
	);
}

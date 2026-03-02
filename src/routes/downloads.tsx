import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/downloads")({
	component: DownloadsPage,
});

function DownloadsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader />

			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">Downloads</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto p-4">
				<div className="text-center text-gray-500 mt-8">
					<p>Downloads page coming soon...</p>
				</div>
			</main>

			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />
		</div>
	);
}

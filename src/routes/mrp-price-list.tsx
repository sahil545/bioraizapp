import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ArrowLeft, Download, FileText, ExternalLink, IndianRupee } from "lucide-react";
import { useState, useEffect } from "react";
import { isAuthenticated } from "@/services/auth";
import { getPDFLink } from "@/services/pdf";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/mrp-price-list")({
	component: MRPPriceListPage});

function MRPPriceListPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
	const [loading, setLoading] = useState(false);
	const [pdfUrl, setPdfUrl] = useState<string>("");

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
	};

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
	};

	const handleDownloadPDF = async () => {
		try {
			setLoading(true);
			console.log("🔄 Fetching PDF link for MRP Price List...");
			const response = await getPDFLink("primary", "Open PDF");

			if (response.status === 1 && response.url) {
				setPdfUrl(response.url);
				console.log("✅ PDF URL received:", response.url);

				// Open PDF in new window/tab
				window.open(response.url, "_blank");

				toast.success("PDF Opened", {
					description: "The MRP price list PDF has been opened in a new window."});
			} else {
				toast.error("Failed to load PDF", {
					description: "Unable to retrieve the PDF link. Please try again."});
			}
		} catch (error) {
			console.error("❌ Error downloading PDF:", error);
			toast.error("Download failed", {
				description: "An error occurred while loading the PDF."});
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader
				onLoginClick={() => setShowLogin(true)}
				onRegisterClick={() => setShowRegistration(true)}
				onLogoutSuccess={handleLogoutSuccess}
			/>

			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">MRP Price List</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto">
				{/* Hero Section */}
				<div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6">
					<div className="flex items-center gap-3 mb-2">
						<IndianRupee className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">MRP Price List</h2>
							<p className="text-sm text-green-100">Maximum Retail Price Catalog</p>
						</div>
					</div>
					<p className="text-sm mt-3 text-green-50 leading-relaxed">
						Download MRP pricing information for all our products
					</p>
				</div>

				{/* Content */}
				<div className="p-4 pb-24 space-y-4">
					{/* Download Card */}
					<Card>
						<CardContent className="p-6">
							<div className="flex flex-col items-center text-center space-y-4">
								<div className="p-4 bg-green-100 rounded-full">
									<IndianRupee className="h-12 w-12 text-green-600" />
								</div>
								<div>
									<h3 className="text-lg font-semibold text-gray-900 mb-2">
										MRP Price Catalog
									</h3>
									<p className="text-sm text-gray-600">
										Download the complete Maximum Retail Price (MRP) list for all our
										pharmaceutical products. This includes consumer pricing details.
									</p>
								</div>
								<Button
									onClick={handleDownloadPDF}
									disabled={loading}
									className="bg-green-500 hover:bg-green-600 text-white w-full max-w-xs"
									size="lg"
								>
									{loading ? (
										<>
											<LoadingSpinner size="sm" className="mr-2" />
											Loading PDF...
										</>
									) : (
										<>
											<Download className="mr-2 h-5 w-5" />
											Download MRP List
										</>
									)}
								</Button>
								{pdfUrl && !loading && (
									<Button
										variant="outline"
										onClick={() => window.open(pdfUrl, "_blank")}
										className="w-full max-w-xs"
									>
										<ExternalLink className="mr-2 h-4 w-4" />
										Open in New Tab
									</Button>
								)}
							</div>
						</CardContent>
					</Card>

					{/* Information Card */}
					<Card className="bg-green-50 border-green-200">
						<CardContent className="p-4">
							<h4 className="font-semibold text-green-900 mb-2">
								About MRP Pricing
							</h4>
							<ul className="space-y-2 text-sm text-green-800">
								<li className="flex items-start gap-2">
									<span className="text-green-600 mt-0.5">•</span>
									<span>MRP is the Maximum Retail Price inclusive of all taxes</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-green-600 mt-0.5">•</span>
									<span>Prices are printed on product packaging as per regulations</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-green-600 mt-0.5">•</span>
									<span>Retailers cannot charge more than the printed MRP</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-green-600 mt-0.5">•</span>
									<span>For trade pricing, please refer to the Price List section</span>
								</li>
							</ul>
						</CardContent>
					</Card>

					{/* Quick Link Card */}
					<Card className="border-blue-200">
						<CardContent className="p-4">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="p-2 bg-blue-100 rounded-lg">
										<FileText className="h-5 w-5 text-blue-600" />
									</div>
									<div>
										<h4 className="font-semibold text-gray-900">
											Looking for Trade Prices?
										</h4>
										<p className="text-sm text-gray-600">
											View distributor price list
										</p>
									</div>
								</div>
								<Button
									variant="outline"
									size="sm"
									onClick={() => navigate({ to: "/price-list" })}
								>
									View
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			</main>

			<MobileFooter
				activeTab={activeTab}
				onTabChange={setActiveTab}
				onLoginClick={() => setShowLogin(true)}
			/>

			{/* Login Dialog */}
			<Dialog open={showLogin} onOpenChange={setShowLogin}>
				<DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0">
					<LoginForm
						onSuccess={handleLoginSuccess}
						onCancel={() => setShowLogin(false)}
						onSwitchToRegister={() => {
							setShowLogin(false);
							setShowRegistration(true);
						}}
					/>
				</DialogContent>
			</Dialog>

			{/* Registration Dialog */}
			<Dialog open={showRegistration} onOpenChange={setShowRegistration}>
				<DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0">
					<RegistrationForm
						onSuccess={() => {
							setShowRegistration(false);
							setShowLogin(true);
						}}
						onCancel={() => setShowRegistration(false)}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}

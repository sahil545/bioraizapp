import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ArrowLeft, Download, FileText, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";
import { isAuthenticated } from "@/services/auth";
import { getPDFLink } from "@/services/pdf";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/price-list")({
	component: PriceListPage});

function PriceListPage() {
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
			console.log("🔄 Fetching PDF link for Price List...");
			const response = await getPDFLink("primary", "Open PDF");

			if (response.status === 1 && response.url) {
				setPdfUrl(response.url);
				console.log("✅ PDF URL received:", response.url);

				// Open PDF in new window/tab
				window.open(response.url, "_blank");

				toast.success("PDF Opened", {
					description: "The price list PDF has been opened in a new window."});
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
					<h1 className="text-lg font-semibold">Price List</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto">
				{/* Hero Section */}
				<div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
					<div className="flex items-center gap-3 mb-2">
						<FileText className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">Price List</h2>
							<p className="text-sm text-blue-100">Download Product Price List</p>
						</div>
					</div>
					<p className="text-sm mt-3 text-blue-50 leading-relaxed">
						Access our complete product catalog with pricing information
					</p>
				</div>

				{/* Content */}
				<div className="p-4 pb-24 space-y-4">
					{/* Download Card */}
					<Card>
						<CardContent className="p-6">
							<div className="flex flex-col items-center text-center space-y-4">
								<div className="p-4 bg-blue-100 rounded-full">
									<FileText className="h-12 w-12 text-blue-600" />
								</div>
								<div>
									<h3 className="text-lg font-semibold text-gray-900 mb-2">
										Product Price List
									</h3>
									<p className="text-sm text-gray-600">
										Download the latest price list for all our pharmaceutical products.
										This PDF contains comprehensive pricing information.
									</p>
								</div>
								<Button
									onClick={handleDownloadPDF}
									disabled={loading}
									className="bg-blue-500 hover:bg-blue-600 text-white w-full max-w-xs"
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
											Download Price List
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
					<Card className="bg-blue-50 border-blue-200">
						<CardContent className="p-4">
							<h4 className="font-semibold text-blue-900 mb-2">
								Important Information
							</h4>
							<ul className="space-y-2 text-sm text-blue-800">
								<li className="flex items-start gap-2">
									<span className="text-blue-600 mt-0.5">•</span>
									<span>Prices are subject to change without prior notice</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-blue-600 mt-0.5">•</span>
									<span>All prices are in Indian Rupees (INR)</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-blue-600 mt-0.5">•</span>
									<span>For bulk orders, please contact our sales team</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-blue-600 mt-0.5">•</span>
									<span>This price list is for authorized distributors only</span>
								</li>
							</ul>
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

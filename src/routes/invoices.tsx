import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
	ArrowLeft,
	FileText,
	ExternalLink,
	Receipt,
	Calendar,
	IndianRupee,
	Hash,
} from "lucide-react";
import { useState, useEffect } from "react";
import { isAuthenticated } from "@/services/auth";
import {
	getMyInvoices,
	formatInvoiceStatus,
	type Invoice,
} from "@/services/invoices";
import { format } from "date-fns";
export const Route = createFileRoute("/invoices")({
	component: InvoicesPage,
});

function getStatusColor(status: string): string {
	const s = status.toLowerCase();
	if (s.includes("paid") || s.includes("completed")) return "bg-green-100 text-green-700";
	if (s.includes("pending")) return "bg-yellow-100 text-yellow-700";
	if (s.includes("submitted")) return "bg-blue-100 text-blue-700";
	if (s.includes("cancel")) return "bg-red-100 text-red-700";
	return "bg-gray-100 text-gray-700";
}

function formatAmount(amount: string): string {
	const num = parseInt(amount, 10);
	if (isNaN(num)) return amount;
	return num.toLocaleString("en-IN");
}

function formatDate(dateStr: string): string {
	try {
		return format(new Date(dateStr), "dd MMM yyyy");
	} catch {
		return dateStr;
	}
}

function openUrl(url: string) {
	window.open(url, "_blank", "noopener,noreferrer");
}

function InvoicesPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [loading, setLoading] = useState(true);
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());

	useEffect(() => {
		if (!isAuthenticated()) {
			navigate({ to: "/" });
			return;
		}
		const fetchInvoices = async () => {
			setLoading(true);
			const response = await getMyInvoices();
			setInvoices(response.invoices || []);
			setLoading(false);
		};
		fetchInvoices();
	}, []);

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
	};

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
		navigate({ to: "/" });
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
					<h1 className="text-lg font-semibold">Invoices</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto">
				{/* Hero Section */}
				<div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
					<div className="flex items-center gap-3 mb-1">
						<Receipt className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">My Invoices</h2>
							<p className="text-sm text-blue-100">
								{loading ? "Loading..." : `${invoices.length} invoice${invoices.length !== 1 ? "s" : ""}`}
							</p>
						</div>
					</div>
					<p className="text-sm mt-2 text-blue-50 leading-relaxed">
						View and download your invoice documents
					</p>
				</div>

				{/* Content */}
				<div className="p-4 pb-24 space-y-3">
					{loading ? (
						<div className="flex flex-col items-center justify-center py-16">
							<LoadingSpinner size="lg" className="mb-4" />
							<p className="text-gray-500">Loading invoices...</p>
						</div>
					) : invoices.length === 0 ? (
						<div className="text-center py-16">
							<FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
							<h3 className="text-lg font-semibold text-gray-700 mb-2">
								No Invoices Available
							</h3>
							<p className="text-gray-500 text-sm">
								Your invoices will appear here once orders are processed.
							</p>
						</div>
					) : (
						invoices.map((invoice) => (
							<Card key={invoice.po_id} className="border shadow-sm">
								<CardContent className="p-4">
									{/* Header Row */}
									<div className="flex items-start justify-between mb-3">
										<div className="flex items-center gap-2">
											<div className="p-2 bg-blue-100 rounded-lg">
												<FileText className="h-4 w-4 text-blue-600" />
											</div>
											<div>
												<p className="font-semibold text-gray-900 text-sm">
													{invoice.po_number}
												</p>
												<p className="text-xs text-gray-500">Invoice</p>
											</div>
										</div>
										<Badge className={`text-xs ${getStatusColor(invoice.status)} hover:opacity-100`}>
											{formatInvoiceStatus(invoice.status)}
										</Badge>
									</div>

									{/* Details Grid */}
									<div className="space-y-2 mb-4">
										<div className="flex items-center gap-2 text-sm">
											<IndianRupee className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
											<span className="text-gray-500">Amount:</span>
											<span className="font-semibold text-gray-900">
												₹{formatAmount(invoice.amount)}
											</span>
										</div>
										<div className="flex items-center gap-2 text-sm">
											<Calendar className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
											<span className="text-gray-500">Date:</span>
											<span className="text-gray-700">{formatDate(invoice.date)}</span>
										</div>
										<div className="flex items-center gap-2 text-sm">
											<Hash className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
											<span className="text-gray-500">PO ID:</span>
											<span className="text-gray-700">#{invoice.po_id}</span>
										</div>
									</div>

									{/* Action Button */}
									<Button
										className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2"
										onClick={() => openUrl(invoice.invoice)}
									>
										<ExternalLink className="h-4 w-4" />
										View Invoice
									</Button>
								</CardContent>
							</Card>
						))
					)}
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

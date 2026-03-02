import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import {
	ArrowLeft,
	Package, FileText,
	CreditCard,
	Calendar,
	RefreshCw} from "lucide-react";
import { useState, useEffect } from "react";
import { getPOHistory, type Order } from "@/services/orders";
import { format } from "date-fns";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/my-orders")({
	component: MyOrdersPage});

function MyOrdersPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");
	const [orders, setOrders] = useState<Order[]>([]);
	const [paymentTypes, setPaymentTypes] = useState<string[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshKey, setRefreshKey] = useState(0);

	const fetchOrders = async () => {
		console.log("🔄 My Orders Page - Starting to fetch orders...");
		setLoading(true);
		const response = await getPOHistory();
		console.log("📦 My Orders - API Response received:", response);
		console.log("📦 Response status:", response.status);
		console.log("📦 Response orders count:", response.orders?.length || 0);
		console.log("📦 Response payment_types:", response.payment_types);

		if (response.status && response.orders && response.orders.length > 0) {
			console.log("✅ Setting orders (status true, has orders):", response.orders.length);
			setOrders(response.orders);
			setPaymentTypes(response.payment_types);
		} else if (response.orders && response.orders.length > 0) {
			// Even if status is false/missing, set orders if they exist
			console.log("✅ Setting orders (no status, has orders):", response.orders.length);
			setOrders(response.orders);
			setPaymentTypes(response.payment_types || []);
		} else {
			// No orders in response
			console.log("⚠️ No orders found in response");
			setOrders([]);
			setPaymentTypes([]);
		}
		setLoading(false);
		console.log("✅ My Orders Page - Fetch complete");
	};

	// Fetch orders on mount and when refreshKey changes
	useEffect(() => {
		fetchOrders();
	}, [refreshKey]);

	// Refetch orders when the page becomes visible (user navigates back)
	useEffect(() => {
		const handleVisibilityChange = () => {
			if (!document.hidden) {
				console.log("📱 Page visible - refreshing orders...");
				setRefreshKey((prev) => prev + 1);
			}
		};

		const handleFocus = () => {
			console.log("📱 Window focused - refreshing orders...");
			setRefreshKey((prev) => prev + 1);
		};

		document.addEventListener("visibilitychange", handleVisibilityChange);
		window.addEventListener("focus", handleFocus);

		return () => {
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			window.removeEventListener("focus", handleFocus);
		};
	}, []);

	const getStatusBadge = (status: string) => {
		if (status === "payment_submitted") {
			return (
				<Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
					In Review
				</Badge>
			);
		} else if (status === "completed") {
			return (
				<Badge className="bg-green-100 text-green-700 hover:bg-green-100">
					Completed
				</Badge>
			);
		} else if (status === "ready_for_payment") {
			return (
				<Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">
					Ready for Payment
				</Badge>
			);
		} else if (status === "rejected") {
			return (
				<Badge className="bg-red-100 text-red-700 hover:bg-red-100">
					Rejected
				</Badge>
			);
		} else {
			return null;
		}
	};

	const getPaymentTypeLabel = (type: string) => {
		switch (type) {
			case "full":
				return "Full Payment";
			case "partial":
				return "Partial Payment";
			case "credit":
				return "Credit Payment";
			default:
				return type;
		}
	};

	const handleCompleteOrder = (order: Order) => {
		navigate({
			to: "/payment/$poNumber",
			params: { poNumber: order.po_number },
			search: {
				type: order.payment_type || paymentTypes[0] || "full",
				amount: order.payment_amount || "0",
				pdf_url: order.po_uploaded_file || "",
				payment_types: JSON.stringify(paymentTypes)}});
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader />

			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-3">
						<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
							<ArrowLeft className="h-5 w-5" />
						</Button>
						<h1 className="text-lg font-semibold">My Orders</h1>
					</div>
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setRefreshKey((prev) => prev + 1)}
						disabled={loading}
						className="text-purple-600 hover:text-purple-700"
					>
						<RefreshCw className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
					</Button>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto p-4 pb-24">
				{loading ? (
					<div className="flex flex-col items-center justify-center py-16">
							<LoadingSpinner size="lg" className="text-purple-600 mb-4" />
						<p className="text-gray-500">Loading orders...</p>
					</div>
				) : orders.length === 0 ? (
					<div className="text-center py-16">
						<Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
						<h3 className="text-lg font-semibold text-gray-700 mb-2">
							No Orders Yet
						</h3>
						<p className="text-gray-500">
							Your purchase orders will appear here
						</p>
					</div>
				) : (
					<div className="space-y-4">
						{orders.map((order) => (
							<Card key={order.po_id} className="overflow-hidden">
								<CardContent className="p-4">
									{/* Order Header */}
									<div className="flex items-start justify-between mb-3">
										<div>
											<div className="flex items-center gap-2 mb-1">
												<FileText className="h-4 w-4 text-gray-500" />
												<span className="font-semibold text-gray-900">
													{order.po_number}
												</span>
											</div>
											<div className="flex items-center gap-2 text-sm text-gray-500">
												<Calendar className="h-3 w-3" />
												<span>
													{format(
														new Date(order.requested_at),
														"MMM dd, yyyy HH:mm",
													)}
												</span>
											</div>
										</div>
										{getStatusBadge(order.status)}
									</div>

									{/* Payment Information */}
									{order.payment_amount && (
										<div className="bg-gray-50 rounded-lg p-3 mb-3">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-2">
													<CreditCard className="h-4 w-4 text-gray-600" />
													<span className="text-sm font-medium text-gray-700">
														Payment Amount
													</span>
												</div>
												<span className="text-lg font-bold text-purple-600">
													₹{Number(order.payment_amount).toLocaleString("en-IN")}
												</span>
											</div>
											{order.status === "payment_submitted" && order.payment_type && (
												<div className="mt-2 pt-2 border-t border-gray-200">
													<div className="flex items-center justify-between">
														<span className="text-sm text-gray-600">
															Payment Type
														</span>
														<Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">
															{getPaymentTypeLabel(order.payment_type)}
														</Badge>
													</div>
												</div>
											)}
										</div>
									)}

									{/* Order Items */}
									<div className="space-y-2 mb-3">
										<p className="text-sm font-medium text-gray-700">
											Items ({order.items.length})
										</p>
										{order.items.slice(0, 2).map((item) => (
											<div
												key={item.id}
												className="flex items-center gap-3 bg-gray-50 rounded-lg p-2"
											>
												<div className="w-12 h-12 bg-white rounded-lg flex-shrink-0 overflow-hidden">
													<img
														src={item.image}
														alt={item.title}
														className="w-full h-full object-contain"
														onError={(e) => {
															const target = e.target as HTMLImageElement;
															target.src =
																"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect fill='%23f97316' width='48' height='48'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='10' fill='white'%3EProd%3C/text%3E%3C/svg%3E";
														}}
													/>
												</div>
												<div className="flex-1 min-w-0">
													<p className="text-sm font-medium text-gray-900 truncate">
														{item.title}
													</p>
													<div className="flex items-center gap-3 text-xs text-gray-600">
														<span>Qty: {item.quantity}</span>
														<span>{item.packing}</span>
													</div>
												</div>
											</div>
										))}
										{order.items.length > 2 && (
											<p className="text-xs text-gray-500 text-center">
												+{order.items.length - 2} more items
											</p>
										)}
									</div>

									{/* Actions */}
									<div className="flex gap-2">
										{order.po_uploaded_file && (
											<Button
												variant="outline"
												size="sm"
												className="flex-1"
												onClick={() =>
													window.open(order.po_uploaded_file, "_blank")
												}
											>
												<FileText className="h-4 w-4 mr-2" />
												View PDF
											</Button>
										)}
										{order.status === "ready_for_payment" && (
											<Button
												size="sm"
												className="flex-1 bg-purple-600 hover:bg-purple-700"
												onClick={() => handleCompleteOrder(order)}
											>
												<CreditCard className="h-4 w-4 mr-2" />
												Complete Payment
											</Button>
										)}
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</main>

			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />
		</div>
	);
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle} from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { useCart } from "@/contexts/CartContext";
import { isAuthenticated, logout } from "@/services/auth";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, Lock, Save, CheckCircle, AlertCircle, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/cart")({
	component: CartPage});

function CartPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("cart");
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [showSuccessDialog, setShowSuccessDialog] = useState(false);
	const [poId, setPoId] = useState<number | null>(null);
	const { items, updateQuantity, removeFromCart, saveStatus, manualSaveCart, loadCartFromServer, submitPurchaseOrder, isSubmittingPO } = useCart();

	// Check authentication status on mount and show popup if not logged in
	useEffect(() => {
		const authenticated = isAuthenticated();
		setIsLoggedIn(authenticated);

		// If not authenticated, show login popup
		if (!authenticated) {
			setShowLogin(true);
		}
	}, []);

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
		navigate({ to: "/" });
	};

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
		// Load cart from server after successful login
		loadCartFromServer();
	};

	const handleRegisterSuccess = () => {
		setIsLoggedIn(true);
		setShowRegistration(false);
		// Load cart from server after successful registration
		loadCartFromServer();
	};

	const handleLoginCancel = () => {
		setShowLogin(false);
		// If user cancels and is not logged in, redirect to home
		if (!isLoggedIn) {
			navigate({ to: "/" });
		}
	};

	const handleRegisterCancel = () => {
		setShowRegistration(false);
		// If user cancels and is not logged in, redirect to home
		if (!isLoggedIn) {
			navigate({ to: "/" });
		}
	};

	const switchToRegistration = () => {
		setShowLogin(false);
		setShowRegistration(true);
	};

	// Format last saved time
	const getLastSavedText = () => {
		if (!saveStatus.lastSaved) return "";
		const now = new Date();
		const diff = Math.floor((now.getTime() - saveStatus.lastSaved.getTime()) / 1000);

		if (diff < 60) return "Saved just now";
		if (diff < 3600) return `Saved ${Math.floor(diff / 60)}m ago`;
		return `Saved ${Math.floor(diff / 3600)}h ago`;
	};

	const handlePurchaseOrder = async () => {
		if (!isLoggedIn) {
			toast.error("Please log in to submit a purchase order");
			setShowLogin(true);
			return;
		}

		if (items.length === 0) {
			toast.error("Your cart is empty");
			return;
		}

		try {
			const response = await submitPurchaseOrder();

			if (response.status === 1) {
				// Success
				setPoId(response.po_id || null);
				setShowSuccessDialog(true);
				toast.success("Purchase Order placed successfully");
			} else {
				// Handle specific error cases
				if (response.message.includes("Authentication") || response.message.includes("log in")) {
					toast.error(response.message);
					logout();
					setIsLoggedIn(false);
					setShowLogin(true);
				} else if (response.message === "No cart found") {
					toast.error("No cart found");
				} else {
					toast.error(response.message || "Failed to submit purchase order");
				}
			}
		} catch (error) {
			toast.error("An error occurred while submitting your order");
			console.error("Purchase order error:", error);
		}
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			{/* Mobile Header */}
			<MobileHeader onLoginClick={() => {}} onRegisterClick={() => {}} onLogoutSuccess={handleLogoutSuccess} />

			{/* Header with Back Button */}
			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<div className="flex-1">
						<h1 className="text-lg font-semibold">Shopping Cart</h1>
						{isLoggedIn && items.length > 0 && (
							<div className="flex items-center gap-2 text-xs mt-1">
								{saveStatus.isSaving && (
									<span className="flex items-center gap-1 text-blue-600">
										<LoadingSpinner size="sm" />
										Saving...
									</span>
								)}
								{!saveStatus.isSaving && saveStatus.lastSaved && (
									<span className="flex items-center gap-1 text-green-600">
										<CheckCircle className="h-3 w-3" />
										{getLastSavedText()}
									</span>
								)}
								{!saveStatus.isSaving && saveStatus.error && (
									<span className="flex items-center gap-1 text-red-600">
										<AlertCircle className="h-3 w-3" />
										{saveStatus.error}
									</span>
								)}
							</div>
						)}
					</div>
					{/*<div className="flex items-center gap-2">
						{isLoggedIn && items.length > 0 && (
							<Button
								variant="outline"
								size="sm"
								onClick={manualSaveCart}
								disabled={saveStatus.isSaving}
								className="h-8 px-3"
							>
								<Save className="h-4 w-4 mr-1" />
								Save
							</Button>
						)}
						<span className="text-sm text-gray-600">{items.length} items</span>
					</div>*/}
				</div>
			</div>

			{/* Content */}
			<main className="flex-1 overflow-y-auto pb-20">
				{!isLoggedIn ? (
					<div className="flex flex-col justify-center items-center h-full text-gray-500 px-4">
							<Lock className="h-16 w-16 mb-4 text-purple-600" />
						<p className="text-lg font-medium text-gray-900 mb-2">Login Required</p>
						<p className="text-sm text-gray-600 text-center mb-6">
							Please log in to view your shopping cart
						</p>
						<div className="flex gap-3">
							<Button onClick={() => setShowLogin(true)} className="bg-purple-600 hover:bg-purple-700">
								Login
							</Button>
							<Button onClick={() => setShowRegistration(true)} variant="outline">
								Sign Up
							</Button>
						</div>
					</div>
				) : items.length === 0 ? (
					<div className="flex flex-col justify-center items-center h-full text-gray-500">
						<ShoppingBag className="h-16 w-16 mb-4" />
						<p className="text-lg font-medium">Your cart is empty</p>
						<Button onClick={() => navigate({ to: "/products" })} className="mt-4 bg-purple-600 hover:bg-purple-700">
							Continue Shopping
						</Button>
					</div>
				) : (
					<div className="p-4 space-y-4">
						{items.map((item) => (
							<Card key={item.id} className="border shadow-sm">
								<CardContent className="p-4">
									<div className="flex gap-4">
										{/* Product Image */}
										<div className="bg-gray-100 rounded-lg h-24 w-24 flex-shrink-0 overflow-hidden">
											<img
												src={item.image}
												alt={item.title}
												className="h-full w-full object-cover"
												onError={(e) => {
													const target = e.target as HTMLImageElement;
													target.src =
														"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect fill='%23f97316' width='96' height='96'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='white'%3EProduct%3C/text%3E%3C/svg%3E";
												}}
											/>
										</div>

										{/* Product Info */}
										<div className="flex-1 min-w-0">
											<h3 className="font-semibold text-sm text-gray-900 line-clamp-2 mb-1">{item.title}</h3>
											{item.packing && <p className="text-xs text-gray-600 mb-2">{item.packing}</p>}

											{/* Quantity Controls */}
											<div className="flex items-center gap-3 mt-2">
												<div className="flex items-center border rounded-lg">
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8"
														onClick={() => updateQuantity(item.id, item.quantity - 1)}
													>
														<Minus className="h-4 w-4" />
													</Button>
													<span className="px-3 font-medium">{item.quantity}</span>
													<Button
														variant="ghost"
														size="icon"
														className="h-8 w-8"
														onClick={() => updateQuantity(item.id, item.quantity + 1)}
													>
														<Plus className="h-4 w-4" />
													</Button>
												</div>

												<Button
													variant="ghost"
													size="icon"
													className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
													onClick={() => removeFromCart(item.id)}
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						))}

						{/* Cart Summary */}
						<Card className="border shadow-sm bg-purple-50 sticky bottom-20">
							<CardContent className="p-4">
								<div className="flex justify-between items-center mb-3">
									<span className="text-sm font-semibold text-gray-600">Total Items:</span>
									<span className="text-lg font-bold text-gray-900">
										{items.reduce((total, item) => total + item.quantity, 0)}
									</span>
								</div>
								<Button
									className="w-full bg-purple-600 hover:bg-purple-700"
									onClick={handlePurchaseOrder}
									disabled={isSubmittingPO || items.length === 0 || saveStatus.isSaving}
								>
									{isSubmittingPO ? (
										<>
											<LoadingSpinner size="sm" className="mr-2" />
											Submitting...
										</>
									) : saveStatus.isSaving ? (
										<>
											<LoadingSpinner size="sm" className="mr-2" />
											Updating Cart...
										</>
									) : (
										<>
											<PackageCheck className="h-4 w-4 mr-2" />
											Purchase Order
										</>
									)}
								</Button>
							</CardContent>
						</Card>
					</div>
				)}
			</main>

			{/* Mobile Footer */}
			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />

			{/* Login Dialog */}
			<Dialog open={showLogin} onOpenChange={setShowLogin}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle>Login to Your Account</DialogTitle>
						<DialogDescription>Enter your credentials to access your cart</DialogDescription>
					</DialogHeader>
					<LoginForm
						onSuccess={handleLoginSuccess}
						onCancel={handleLoginCancel}
						onSwitchToRegister={switchToRegistration}
					/>
				</DialogContent>
			</Dialog>

			{/* Registration Dialog */}
			<Dialog open={showRegistration} onOpenChange={setShowRegistration}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle>Create an Account</DialogTitle>
						<DialogDescription>Sign up to start shopping</DialogDescription>
					</DialogHeader>
					<RegistrationForm onSuccess={handleRegisterSuccess} onCancel={handleRegisterCancel} />
				</DialogContent>
			</Dialog>

			{/* Success Dialog */}
			<Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2 text-green-600">
							<CheckCircle className="h-6 w-6" />
							Order Placed Successfully!
						</DialogTitle>
						<DialogDescription>Your purchase order has been submitted</DialogDescription>
					</DialogHeader>
					<div className="py-4">
						<div className="flex flex-col items-center justify-center space-y-4">
							<div className="bg-green-50 p-6 rounded-full">
								<PackageCheck className="h-16 w-16 text-green-600" />
							</div>
							<div className="text-center">
								<p className="text-lg font-semibold text-gray-900 mb-2">Thank you for your order!</p>
								{poId && (
									<p className="text-sm text-gray-600 mb-4">
										Your purchase order has been received and is being processed.
									</p>
								)}
								<p className="text-sm text-gray-500">Your cart has been cleared.</p>
							</div>
						</div>
					</div>
					<div className="flex gap-3">
						<Button onClick={() => navigate({ to: "/" })} variant="outline" className="flex-1">
							Continue Shopping
						</Button>
						<Button
							onClick={() => {
								setShowSuccessDialog(false);
								navigate({ to: "/products" });
							}}
							className="flex-1 bg-purple-600 hover:bg-purple-700"
						>
							Browse Products
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

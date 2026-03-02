import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getSpecialOffers, type OfferProduct } from "@/services/offers";
import { isAuthenticated } from "@/services/auth";
import { ArrowLeft, Package, Phone, Tag } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/deals-offers")({
	component: DealsOffersPage});

function DealsOffersPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");
	const [products, setProducts] = useState<OfferProduct[]>([]);
	const [loading, setLoading] = useState(true);
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());

	// Check authentication on mount
	useEffect(() => {
		const authenticated = isAuthenticated();
		setIsLoggedIn(authenticated);

		// If not authenticated, show login popup
		if (!authenticated) {
			setShowLogin(true);
		}
	}, []);

	useEffect(() => {
		// Only fetch products if user is logged in
		if (!isLoggedIn) {
			setLoading(false);
			return;
		}

		const fetchProducts = async () => {
			setLoading(true);
			const response = await getSpecialOffers();
			if (response.status === 1) {
				setProducts(response.products);
			}
			setLoading(false);
		};
		fetchProducts();
	}, [isLoggedIn]);

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
	};

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
		navigate({ to: "/" });
	};

	const handleProductClick = (productId: number) => {
		// Check if user is authenticated before navigating
		if (!isLoggedIn) {
			setShowRegistration(true);
		} else {
			navigate({ to: "/product/$productId", params: { productId: String(productId) } });
		}
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			{/* Mobile Header */}
			<MobileHeader
				onLoginClick={() => setShowLogin(true)}
				onRegisterClick={() => setShowRegistration(true)}
				onLogoutSuccess={handleLogoutSuccess}
			/>

			{/* Header with Back Button */}
			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">Deals & Offers</h1>
				</div>
			</div>

			{/* Product Grid */}
			<main className="flex-1 overflow-y-auto">
				{/* Hero Section */}
				<div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6">
					<div className="flex items-center gap-3 mb-2">
						<Tag className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">Deals & Offers</h2>
							<p className="text-sm text-red-100">
								{products.length} special offers available
							</p>
						</div>
					</div>
					<p className="text-sm mt-3 text-red-50 leading-relaxed">
						Explore exclusive deals and special offers on quality products
					</p>
				</div>

				{loading ? (
					<div className="flex justify-center items-center py-16">
						<LoadingSpinner size="lg" className="text-purple-600" />
					</div>
				) : products.length === 0 ? (
					<div className="flex flex-col justify-center items-center py-16 text-gray-500">
						<Package className="h-16 w-16 mb-4" />
						<p className="text-lg font-medium">No offers available</p>
						<p className="text-sm">Check back later for special deals</p>
					</div>
				) : (
					<div className="p-4 pb-24">
						<div className="grid grid-cols-2 gap-4">
							{products.map((product) => (
								<Card
									key={product.id}
									className="border shadow-sm cursor-pointer hover:shadow-lg transition-shadow"
									onClick={() => handleProductClick(product.id)}
								>
									<CardContent className="p-3">
										<div className="bg-gray-100 rounded-lg h-40 mb-3 flex items-center justify-center overflow-hidden">
											<img
												src={product.image}
												alt={product.title}
												className="h-full w-full object-cover"
												onError={(e) => {
													const target = e.target as HTMLImageElement;
													target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect fill='%23f97316' width='160' height='160'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='white'%3EProduct%3C/text%3E%3C/svg%3E";
												}}
											/>
										</div>
										<h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-2">
											{product.title}
										</h3>
										<Badge className="bg-red-100 text-red-700 hover:bg-red-100 text-xs">
											Special Offer
										</Badge>
									</CardContent>
								</Card>
							))}
						</div>
					</div>
				)}
			</main>

			{/* Floating Action Button */}
			<Button
				size="icon"
				className="fixed bottom-24 right-4 h-14 w-14 rounded-full bg-purple-600 shadow-lg hover:bg-purple-700 z-40"
			>
				<Phone className="h-6 w-6" />
			</Button>

			{/* Mobile Footer */}
			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />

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

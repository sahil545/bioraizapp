import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getProductDetail, type ProductDetail } from "@/services/offers";
import { isAuthenticated } from "@/services/auth";
import { useCart } from "@/contexts/CartContext";
import { ArrowLeft, Minus, Package, Phone, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/product/$productId")({
	component: ProductDetailPage});

function ProductDetailPage() {
	const navigate = useNavigate();
	const params = Route.useParams();
	const productId = params.productId;
	const [activeTab, setActiveTab] = useState("home");
	const [product, setProduct] = useState<ProductDetail | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [carouselApi, setCarouselApi] = useState<CarouselApi>();
	const [current, setCurrent] = useState(0);
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());
	const [showLoginRequiredPopup, setShowLoginRequiredPopup] = useState(false);
	const [quantity, setQuantity] = useState(1);
	const { addToCart } = useCart();

	useEffect(() => {
		if (!carouselApi) return;

		carouselApi.on("select", () => {
			setCurrent(carouselApi.selectedScrollSnap());
		});
	}, [carouselApi]);

	// Check authentication on mount
	useEffect(() => {
		const authenticated = isAuthenticated();
		setIsLoggedIn(authenticated);
	}, []);

	useEffect(() => {
		// Fetch product (always load, no auth required for viewing)
		const fetchProduct = async () => {
			setLoading(true);
			setError(null);
			try {
				const response = await getProductDetail(Number(productId));
				if (response.status === 1) {
					setProduct(response.data);
				} else {
					setError("Product not found");
				}
			} catch (err) {
				setError("Failed to load product details");
			} finally {
				setLoading(false);
			}
		};

		fetchProduct();
	}, [productId]);

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
	};

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
		navigate({ to: "/" });
	};

	const handleAddToCart = () => {
		if (!isLoggedIn) {
			setShowLoginRequiredPopup(true);
			return;
		}

		if (product) {
			addToCart(
				{
					id: Number(product.id),
					title: product.title,
					image: product.image,
					price: product.price || "N/A",
					packing: product.packing,
					in_stock: product.in_stock},
				quantity
			);

			// Show success message with quantity
			toast.success(`${quantity} item${quantity > 1 ? "s" : ""} added to cart successfully!`);

			// Redirect to cart page
			setTimeout(() => {
				navigate({ to: "/cart" });
			}, 500);
		}
	};

	const incrementQuantity = () => {
		setQuantity((prev) => prev + 1);
	};

	const decrementQuantity = () => {
		setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
	};

	const handleLoginFromPopup = () => {
		setShowLoginRequiredPopup(false);
		setShowLogin(true);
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
					<h1 className="text-lg font-semibold">Product Details</h1>
				</div>
			</div>

			{/* Content */}
			<main className="flex-1 overflow-y-auto pb-20">
				{loading ? (
					<div className="flex justify-center items-center h-full">
							<LoadingSpinner size="lg" className="text-purple-600" />
					</div>
				) : error ? (
					<div className="flex flex-col justify-center items-center h-full text-gray-500">
						<Package className="h-16 w-16 mb-4" />
						<p className="text-lg font-medium">{error}</p>
						<Button onClick={() => navigate({ to: "/" })} className="mt-4 bg-purple-600 hover:bg-purple-700">
							Go Back Home
						</Button>
					</div>
				) : product ? (
					<div className="bg-white">
						{/* Product Image Carousel */}
						<section className="bg-white">
							<Carousel setApi={setCarouselApi} opts={{ loop: true }} className="w-full">
								<CarouselContent>
									<CarouselItem>
										<div className="relative h-80 w-full overflow-hidden bg-gray-100">
											<img
												src={product.image}
												alt={product.title}
												className="h-full w-full object-contain"
												onError={(e) => {
													const target = e.target as HTMLImageElement;
													target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect fill='%23f97316' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='20' fill='white'%3EProduct Image%3C/text%3E%3C/svg%3E";
												}}
											/>
										</div>
									</CarouselItem>
								</CarouselContent>
							</Carousel>
						</section>

						{/* Product Info */}
						<div className="p-4">
							{/* Title and Stock Status */}
							<div className="mb-4">
								<h2 className="text-2xl font-bold text-gray-900 mb-2">{product.title}</h2>
								<Badge
									className={
										product.in_stock === "In Stock"
											? "bg-green-100 text-green-700 hover:bg-green-100"
											: "bg-red-100 text-red-700 hover:bg-red-100"
									}
								>
									{product.in_stock}
								</Badge>
							</div>

							{/* Packaging Information */}
							{product.packing && (
								<Card className="mb-4 border shadow-sm">
									<CardContent className="p-4">
										<h3 className="text-sm font-semibold text-gray-600 mb-2">Packaging</h3>
										<p className="text-base text-gray-900">{product.packing}</p>
									</CardContent>
								</Card>
							)}

							{/* Composition Information */}
							{product.composition && (
								<Card className="mb-4 border shadow-sm">
									<CardContent className="p-4">
										<h3 className="text-sm font-semibold text-gray-600 mb-2">Composition</h3>
										<p className="text-base text-gray-900">{product.composition}</p>
									</CardContent>
								</Card>
							)}

							{/* Description */}
							{product.description && (
								<Card className="mb-4 border shadow-sm">
									<CardContent className="p-4">
										<h3 className="text-sm font-semibold text-gray-600 mb-2">Description</h3>
										<p className="text-base text-gray-900">{product.description}</p>
									</CardContent>
								</Card>
							)}

							{/* Price */}
							{product.price && (
								<Card className="mb-4 border shadow-sm bg-purple-50">
									<CardContent className="p-4">
										<h3 className="text-sm font-semibold text-gray-600 mb-2">Price</h3>
										<p className="text-2xl font-bold text-purple-600">{product.price}</p>
									</CardContent>
								</Card>
							)}

							{/* Quantity Selector and Add to Cart - Only visible after login */}
							{isLoggedIn && (
								<div className="space-y-4">
									{/* Quantity Selector */}
									<Card className="border shadow-sm">
										<CardContent className="p-4">
											<h3 className="text-sm font-semibold text-gray-600 mb-3">Quantity</h3>
											<div className="flex items-center gap-4">
												<Button
													variant="outline"
													size="icon"
													onClick={decrementQuantity}
													disabled={quantity <= 1}
													className="h-10 w-10 rounded-full"
												>
													<Minus className="h-4 w-4" />
												</Button>
												<span className="text-2xl font-bold text-gray-900 min-w-[3rem] text-center">
													{quantity}
												</span>
												<Button
													variant="outline"
													size="icon"
													onClick={incrementQuantity}
													disabled={product.in_stock !== "In Stock"}
													className="h-10 w-10 rounded-full"
												>
													<Plus className="h-4 w-4" />
												</Button>
											</div>
										</CardContent>
									</Card>

									{/* Add to Cart Button */}
									<Button
										className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg font-semibold"
										onClick={handleAddToCart}
										disabled={product.in_stock !== "In Stock"}
									>
										<ShoppingCart className="mr-2 h-5 w-5" />
										{product.in_stock === "In Stock" ? "Add to Cart" : "Out of Stock"}
									</Button>
								</div>
							)}
						</div>
					</div>
				) : null}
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

			{/* Login Required Popup */}
			<Dialog open={showLoginRequiredPopup} onOpenChange={setShowLoginRequiredPopup}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle className="text-center text-xl">Customer Login Required</DialogTitle>
					</DialogHeader>
					<div className="py-6">
						<p className="text-center text-gray-600 mb-6">
							You need to be a customer or become a customer to place orders and access payment benefits.
						</p>
						<div className="flex gap-3">
							<Button
								className="flex-1 bg-purple-600 hover:bg-purple-700"
								onClick={handleLoginFromPopup}
							>
								Login
							</Button>
							<Button
								className="flex-1 bg-blue-500 hover:bg-blue-600"
								onClick={() => {
									setShowLoginRequiredPopup(false);
									setShowRegistration(true);
								}}
							>
								Register
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

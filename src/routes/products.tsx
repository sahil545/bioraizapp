import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ProductCard } from "@/components/ProductCard";
import { CategoryFilterSheet } from "@/components/CategoryFilterSheet";
import { type Product, type Category, getAllProducts, getCategories, searchProducts } from "@/services/products";
import { isAuthenticated } from "@/services/auth";
import { ArrowLeft, Search, Filter, X, Package } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/products")({
	component: ProductsPage});

function ProductsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("products");
	const [searchQuery, setSearchQuery] = useState("");
	const [products, setProducts] = useState<Product[]>([]);
	const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [searching, setSearching] = useState(false);
	const [offset, setOffset] = useState(0);
	const [total, setTotal] = useState(0);
	const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
	const [filterOpen, setFilterOpen] = useState(false);
	const [categories, setCategories] = useState<Category[]>([]);
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());

	// Check authentication on mount (but don't block product viewing)
	useEffect(() => {
		const authenticated = isAuthenticated();
		setIsLoggedIn(authenticated);
	}, []);

	// Load categories on mount (always load, no auth required)
	useEffect(() => {
		loadCategories();
	}, []);

	// Load initial products (always load, no auth required)
	useEffect(() => {
		loadProducts(0, []);
	}, []);

	const loadCategories = async () => {
		const response = await getCategories();
		if (response.status === 1) {
			setCategories(response.result);
		}
	};

	// Search products from backend with debouncing
	useEffect(() => {
		if (searchQuery.trim()) {
			setSearching(true);

			// Debounce search - wait 500ms after user stops typing
			const timeoutId = setTimeout(async () => {
				const response = await searchProducts(searchQuery.trim());
				if (response.status === "success") {
					setFilteredProducts(response.products);
				} else {
					setFilteredProducts([]);
				}
				setSearching(false);
			}, 500);

			return () => {
				clearTimeout(timeoutId);
			};
		} else {
			setFilteredProducts(products);
			setSearching(false);
		}
	}, [searchQuery, products]);

	const loadProducts = async (
		currentOffset: number,
		categoryIds: number[],
		append = false,
	) => {
		if (append) {
			setLoadingMore(true);
		} else {
			setLoading(true);
		}

		const request: { pro_offset: number; category_id?: number[] } = {
			pro_offset: currentOffset};

		if (categoryIds.length > 0) {
			request.category_id = categoryIds;
		}

		const response = await getAllProducts(request);

		if (response.status === 1) {
			if (append) {
				setProducts((prev) => [...prev, ...response.data]);
			} else {
				setProducts(response.data);
			}
			setTotal(response.total);
			setOffset(currentOffset);
		}

		setLoading(false);
		setLoadingMore(false);
	};

	const handleApplyFilter = (categoryIds: number[]) => {
		setSelectedCategories(categoryIds);
		setProducts([]);
		loadProducts(0, categoryIds);
	};

	const handleClearFilter = () => {
		setSelectedCategories([]);
		setProducts([]);
		loadProducts(0, []);
	};

	const handleLoadMore = () => {
		const newOffset = offset + 10;
		loadProducts(newOffset, selectedCategories, true);
	};

	const hasMore = products.length < total;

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

			{/* Filter Row - Below Header */}
			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					{/* Back Button */}
					<Button
						variant="ghost"
						size="icon"
						onClick={() => navigate({ to: "/" })}
						className="shrink-0"
					>
						<ArrowLeft className="h-5 w-5" />
					</Button>

					{/* Search Bar */}
					<div className="flex-1 relative">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
						<Input
							type="text"
							placeholder="Search products..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="pl-10 pr-10 w-full"
						/>
						{searching && (
							<LoadingSpinner size="sm" className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-600" />
						)}
					</div>

					{/* Filter Button */}
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setFilterOpen(true)}
						className="shrink-0 relative"
					>
						<Filter className="h-5 w-5" />
						{selectedCategories.length > 0 && (
							<span className="absolute -top-1 -right-1 h-5 w-5 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center">
								{selectedCategories.length}
							</span>
						)}
					</Button>
				</div>
			</div>

			{/* Active Filter Chips */}
			{selectedCategories.length > 0 && (
				<div className="bg-white px-4 pb-3 border-b">
					<div className="flex flex-wrap gap-2">
						{selectedCategories.map((categoryId) => {
							const category = categories.find((c) => c.id === categoryId);
							return (
								<div
									key={categoryId}
									className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm"
								>
									<span>{category?.name || `Category ${categoryId}`}</span>
									<button
										onClick={() => {
											const newCategories = selectedCategories.filter((id) => id !== categoryId);
											handleApplyFilter(newCategories);
										}}
										className="hover:bg-purple-100 rounded-full p-0.5"
									>
										<X className="h-3 w-3" />
									</button>
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Product Grid */}
			<main className="flex-1 overflow-y-auto">
				{loading ? (
					<div className="flex justify-center items-center h-full">
							<LoadingSpinner size="lg" className="text-purple-600" />
					</div>
				) : filteredProducts.length === 0 ? (
					<div className="flex flex-col justify-center items-center h-full text-gray-500">
						<Package className="h-16 w-16 mb-4" />
						<p className="text-lg font-medium">No products found</p>
						<p className="text-sm">Try adjusting your search or filters</p>
					</div>
				) : (
					<div className="p-4">
						<div className="grid grid-cols-2 gap-4">
							{filteredProducts.map((product) => (
								<ProductCard
									key={product.id}
									product={product}
									onClick={() => handleProductClick(product.id)}
								/>
							))}
						</div>

						{/* Load More Button */}
						{hasMore && !searchQuery && (
							<div className="flex justify-center mt-6 pb-6">
								<Button
									onClick={handleLoadMore}
									disabled={loadingMore}
									className="bg-purple-600 hover:bg-purple-700"
								>
									{loadingMore ? (
										<>
											<LoadingSpinner size="sm" className="mr-2" />
											Loading...
										</>
									) : (
										"Load More Products"
									)}
								</Button>
							</div>
						)}

						{/* Total Products Count */}
						<p className="text-center text-sm text-gray-500 pb-6">
							{searchQuery ? (
								<>Found {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}</>
							) : (
								<>Showing {filteredProducts.length} of {total} products</>
							)}
						</p>
					</div>
				)}
			</main>

			{/* Mobile Footer */}
			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />

			{/* Category Filter Sheet */}
			<CategoryFilterSheet
				open={filterOpen}
				onOpenChange={setFilterOpen}
				selectedCategories={selectedCategories}
				onApply={handleApplyFilter}
				onClear={handleClearFilter}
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

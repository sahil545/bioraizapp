import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { ArrowLeft, TrendingUp, ZoomIn } from "lucide-react";
import { useState, useEffect } from "react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
	getPromotionalImages,
	type PromotionalImage,
} from "@/services/promotional";

export const Route = createFileRoute("/promotional")({
	component: PromotionalPage,
});

function PromotionalPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");
	const [images, setImages] = useState<PromotionalImage[]>([]);
	const [loading, setLoading] = useState(true);
	const [totalImages, setTotalImages] = useState(0);
	const [displayCount, setDisplayCount] = useState(10);
	const [selectedImage, setSelectedImage] = useState<string | null>(null);

	useEffect(() => {
		const fetchImages = async () => {
			setLoading(true);
			const response = await getPromotionalImages();
			setImages(response.data);
			setTotalImages(response.total_images);
			setLoading(false);
		};
		fetchImages();
	}, []);

	const displayedImages = images.slice(0, displayCount);
	const hasMore = displayCount < images.length;

	const handleLoadMore = () => {
		setDisplayCount((prev) => Math.min(prev + 10, images.length));
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader />

			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">Promotional</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto">
				{/* Hero Section */}
				<div className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-6">
					<div className="flex items-center gap-3 mb-2">
						<TrendingUp className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">Promotional Materials</h2>
							<p className="text-sm text-indigo-100">
								{totalImages} promotional items available
							</p>
						</div>
					</div>
					<p className="text-sm mt-3 text-indigo-50 leading-relaxed">
						Explore our promotional materials and marketing content
					</p>
				</div>

				{/* Content */}
				<div className="p-4 pb-24">
					{loading ? (
						<div className="flex flex-col items-center justify-center py-16">
							<LoadingSpinner size="sm" className="mr-2" />
							<p className="text-gray-500">Loading promotional materials...</p>
						</div>
					) : images.length === 0 ? (
						<div className="text-center py-16">
							<TrendingUp className="h-16 w-16 text-gray-300 mx-auto mb-4" />
							<h3 className="text-lg font-semibold text-gray-700 mb-2">
								No Promotional Materials
							</h3>
							<p className="text-gray-500">
								Check back later for new promotional content
							</p>
						</div>
					) : (
						<>
							{/* Image Grid */}
							<div className="grid grid-cols-2 gap-3 mb-6">
								{displayedImages.map((image) => (
									<Card
										key={image.id}
										className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow group"
										onClick={() => setSelectedImage(image.image)}
									>
										<CardContent className="p-0 relative">
											<div className="relative bg-gray-100 aspect-[3/4] flex items-center justify-center">
												<img
													src={image.image}
													alt={`Promotional ${image.id}`}
													className="w-full h-full object-contain"
													loading="eager"
													onError={(e) => {
														const target = e.target as HTMLImageElement;
														target.src =
															"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='400'%3E%3Crect fill='%236366f1' width='300' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='16' fill='white'%3EImage%3C/text%3E%3C/svg%3E";
													}}
												/>
												{/* Hover Overlay */}
												<div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
													<div className="opacity-0 group-hover:opacity-100 transition-opacity">
														<div className="bg-white rounded-full p-3">
															<ZoomIn className="h-6 w-6 text-indigo-600" />
														</div>
													</div>
												</div>
											</div>
										</CardContent>
									</Card>
								))}
							</div>

							{/* Load More Button */}
							{hasMore && (
								<div className="flex justify-center mb-6">
									<Button
										onClick={handleLoadMore}
										className="bg-indigo-500 hover:bg-indigo-600 text-white px-8"
									>
										Load More ({displayCount} of {images.length})
									</Button>
								</div>
							)}

							{/* Footer Info */}
							{!hasMore && images.length > 0 && (
								<div className="text-center py-4 text-gray-500 text-sm">
									<p>Showing all {images.length} items</p>
								</div>
							)}
						</>
					)}
				</div>
			</main>

			{/* Image Preview Dialog */}
			<Dialog open={selectedImage !== null} onOpenChange={() => setSelectedImage(null)}>
				<DialogContent className="max-w-[95vw] max-h-[95vh] p-2">
					<div className="relative w-full h-full flex items-center justify-center">
						{selectedImage && (
							<img
								src={selectedImage}
								alt="Promotional Preview"
								className="max-w-full max-h-[85vh] object-contain"
								onError={(e) => {
									const target = e.target as HTMLImageElement;
									target.src =
										"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='600'%3E%3Crect fill='%236366f1' width='400' height='600'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='20' fill='white'%3EImage Preview%3C/text%3E%3C/svg%3E";
								}}
							/>
						)}
					</div>
				</DialogContent>
			</Dialog>

			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />
		</div>
	);
}

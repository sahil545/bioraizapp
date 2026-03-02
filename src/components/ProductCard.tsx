import { Card, CardContent } from "@/components/ui/card";
import { type Product } from "@/services/products";

interface ProductCardProps {
	product: Product;
	onClick?: () => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
	return (
		<Card
			className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
			onClick={onClick}
		>
			<CardContent className="p-0">
				<div className="aspect-square bg-gray-100 relative">
					<img
						src={product.image}
						alt={product.title}
						className="w-full h-full object-cover"
						loading="lazy"
					/>
				</div>
				<div className="p-3">
					<h3 className="text-sm font-medium line-clamp-2 text-gray-800">
						{product.title}
					</h3>
				</div>
			</CardContent>
		</Card>
	);
}

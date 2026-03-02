import { useNavigate } from "@tanstack/react-router";
import { Home, ShoppingCart, Package, User, Eye } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { isAuthenticated } from "@/services/auth";

interface MobileFooterProps {
	activeTab: string;
	onTabChange?: (tabId: string) => void;
	onLoginClick?: () => void;
}

export function MobileFooter({ activeTab, onTabChange, onLoginClick }: MobileFooterProps) {
	const navigate = useNavigate();
	const { getTotalItems } = useCart();

	const handleNavigate = (tabId: string) => {
		onTabChange?.(tabId);

		switch (tabId) {
			case "home":
				navigate({ to: "/" });
				break;
			case "products":
				navigate({ to: "/products" });
				break;
			case "cart":
				navigate({ to: "/cart" });
				break;
			case "profile":
				// Check if user is logged in before navigating to profile
				if (isAuthenticated()) {
					navigate({ to: "/profile" });
				} else {
					// Trigger login dialog if not authenticated
					onLoginClick?.();
				}
				break;
			case "visual":
				navigate({ to: "/visual-aid" });
				break;
		}
	};

	const navItems = [
		{ id: "profile", icon: User, label: "Profile" },
		{ id: "products", icon: Package, label: "Products" },
		{ id: "home", icon: Home, label: "Home" },
		{ id: "visual", icon: Eye, label: "Visual Aid" },
		{ id: "cart", icon: ShoppingCart, label: "Cart" },
	];

	const totalItems = getTotalItems();

	return (
		<nav className="fixed bottom-0 left-0 right-0 bg-orange-500 text-white shadow-lg z-50">
			<div className="flex justify-around items-center py-2">
				{navItems.map((item) => {
					const Icon = item.icon;
					const isActive = activeTab === item.id;
					return (
						<button
							key={item.id}
							onClick={() => handleNavigate(item.id)}
							className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors relative ${
								isActive ? "bg-orange-600" : "hover:bg-orange-600"
							}`}
						>
							<Icon className={`h-5 w-5 ${isActive ? "scale-110" : ""}`} />
							{item.id === "cart" && totalItems > 0 && (
								<span className="absolute top-1 right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
									{totalItems > 99 ? "99+" : totalItems}
								</span>
							)}
							<span className="text-xs">{item.label}</span>
						</button>
					);
				})}
			</div>
		</nav>
	);
}

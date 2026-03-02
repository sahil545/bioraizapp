import React, { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { isAuthenticated } from "@/services/auth";
import { saveCartToServer, getCartFromServer, createPurchaseOrder, type PurchaseOrderResponse } from "@/services/cart";

export interface CartItem {
	id: number;
	title: string;
	image: string;
	price: string;
	quantity: number;
	packing?: string;
	in_stock?: string;
}

export interface CartSaveStatus {
	isSaving: boolean;
	lastSaved: Date | null;
	error: string | null;
}

interface CartContextType {
	items: CartItem[];
	addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
	removeFromCart: (id: number) => void;
	updateQuantity: (id: number, quantity: number) => void;
	clearCart: () => void;
	getTotalItems: () => number;
	saveStatus: CartSaveStatus;
	manualSaveCart: () => Promise<void>;
	loadCartFromServer: () => Promise<void>;
	isLoadingCart: boolean;
	submitPurchaseOrder: () => Promise<PurchaseOrderResponse>;
	isSubmittingPO: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
	const [items, setItems] = useState<CartItem[]>(() => {
		// Start with empty cart - will load from server if authenticated
		// This prevents showing wrong user's cart from cached localStorage
		return [];
	});

	const [saveStatus, setSaveStatus] = useState<CartSaveStatus>({
		isSaving: false,
		lastSaved: null,
		error: null,
	});

	const [isLoadingCart, setIsLoadingCart] = useState(false);
	const [isSubmittingPO, setIsSubmittingPO] = useState(false);
	const hasLoadedFromServer = useRef(false);

	// Save cart to server
	const saveToServer = useCallback(async () => {
		if (!isAuthenticated() || items.length === 0) {
			return;
		}

		setSaveStatus((prev) => ({ ...prev, isSaving: true, error: null }));

		try {
			const response = await saveCartToServer(items);

			if (response.status === 1) {
				setSaveStatus({
					isSaving: false,
					lastSaved: new Date(),
					error: null,
				});
			} else {
				setSaveStatus({
					isSaving: false,
					lastSaved: null,
					error: response.message,
				});
			}
		} catch (error) {
			setSaveStatus({
				isSaving: false,
				lastSaved: null,
				error: error instanceof Error ? error.message : "Failed to save cart",
			});
		}
	}, [items]);

	// Manual save function
	const manualSaveCart = useCallback(async () => {
		await saveToServer();
	}, [saveToServer]);

	// Load cart from server and REPLACE local cart (user-specific cart)
	const loadCartFromServer = useCallback(async () => {
		if (!isAuthenticated()) {
			return;
		}

		setIsLoadingCart(true);

		try {
			const serverCart = await getCartFromServer();

			if (serverCart && serverCart.items) {
				// REPLACE strategy: Use server cart as the source of truth
				// This ensures each user sees only their own cart
				setItems(serverCart.items.length > 0 ? serverCart.items : []);
				hasLoadedFromServer.current = true;
			} else {
				// If no server cart, clear local cart
				setItems([]);
				hasLoadedFromServer.current = true;
			}
		} catch (error) {
			console.error("Failed to load cart from server:", error);
			// On error, don't modify the cart
		} finally {
			setIsLoadingCart(false);
		}
	}, []);

	// Submit Purchase Order
	const submitPurchaseOrder = useCallback(async (): Promise<PurchaseOrderResponse> => {
		if (!isAuthenticated()) {
			return {
				status: 0,
				message: "Please log in to submit a purchase order",
			};
		}

		if (items.length === 0) {
			return {
				status: 0,
				message: "Cart is empty",
			};
		}

		setIsSubmittingPO(true);

		try {
			const response = await createPurchaseOrder();

			// If successful, clear the cart
			if (response.status === 1) {
				setItems([]);
				hasLoadedFromServer.current = false;
			}

			return response;
		} catch (error) {
			return {
				status: 0,
				message: error instanceof Error ? error.message : "Failed to submit purchase order",
			};
		} finally {
			setIsSubmittingPO(false);
		}
	}, [items.length]);

	// Save cart to localStorage whenever it changes
	useEffect(() => {
		localStorage.setItem("cart", JSON.stringify(items));
	}, [items]);

	// Auto-save to server when cart changes (debounced)
	useEffect(() => {
		if (!isAuthenticated()) {
			return;
		}

		// Debounce the save operation
		const timeoutId = setTimeout(() => {
			saveToServer();
		}, 2000); // Save 2 seconds after last change

		return () => clearTimeout(timeoutId);
	}, [items, saveToServer]);

	// Load cart from server when user becomes authenticated
	useEffect(() => {
		if (isAuthenticated() && !hasLoadedFromServer.current) {
			loadCartFromServer();
		}
	}, [loadCartFromServer]);

	const addToCart = (item: Omit<CartItem, "quantity">, quantity: number = 1) => {
		setItems((prevItems) => {
			const existingItem = prevItems.find((i) => i.id === item.id);
			if (existingItem) {
				// Increase quantity by the specified amount if item already exists
				return prevItems.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i));
			}
			// Add new item with the specified quantity
			return [...prevItems, { ...item, quantity }];
		});
	};

	const removeFromCart = useCallback(async (id: number) => {
		// Remove item from local state
		setItems((prevItems) => prevItems.filter((item) => item.id !== id));

		// Immediately save to server if authenticated
		if (isAuthenticated()) {
			// Update save status to show we're saving
			setSaveStatus((prev) => ({ ...prev, isSaving: true, error: null }));

			// We need to wait a tick for state to update, then save
			setTimeout(async () => {
				try {
					// Get the updated items after removal
					const updatedItems = items.filter((item) => item.id !== id);
					const response = await saveCartToServer(updatedItems);

					if (response.status === 1) {
						setSaveStatus({
							isSaving: false,
							lastSaved: new Date(),
							error: null,
						});
					} else {
						setSaveStatus({
							isSaving: false,
							lastSaved: null,
							error: response.message,
						});
					}
				} catch (error) {
					setSaveStatus({
						isSaving: false,
						lastSaved: null,
						error: error instanceof Error ? error.message : "Failed to save cart",
					});
				}
			}, 0);
		}
	}, [items]);

	const updateQuantity = (id: number, quantity: number) => {
		if (quantity <= 0) {
			removeFromCart(id);
			return;
		}
		setItems((prevItems) => prevItems.map((item) => (item.id === id ? { ...item, quantity } : item)));
	};

	const clearCart = () => {
		setItems([]);
	};

	const getTotalItems = () => {
		return items.reduce((total, item) => total + item.quantity, 0);
	};

	return (
		<CartContext.Provider
			value={{
				items,
				addToCart,
				removeFromCart,
				updateQuantity,
				clearCart,
				getTotalItems,
				saveStatus,
				manualSaveCart,
				loadCartFromServer,
				isLoadingCart,
				submitPurchaseOrder,
				isSubmittingPO,
			}}
		>
			{children}
		</CartContext.Provider>
	);
}

export function useCart() {
	const context = useContext(CartContext);
	if (context === undefined) {
		throw new Error("useCart must be used within a CartProvider");
	}
	return context;
}

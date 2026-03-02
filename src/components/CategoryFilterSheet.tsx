import { useState, useEffect } from "react";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { type Category, getCategories } from "@/services/products";
import { LoadingSpinner } from "@/components/LoadingSpinner";

interface CategoryFilterSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	selectedCategories: number[];
	onApply: (categoryIds: number[]) => void;
	onClear: () => void;
}

export function CategoryFilterSheet({
	open,
	onOpenChange,
	selectedCategories,
	onApply,
	onClear,
}: CategoryFilterSheetProps) {
	const [categories, setCategories] = useState<Category[]>([]);
	const [loading, setLoading] = useState(true);
	const [tempSelected, setTempSelected] = useState<number[]>(selectedCategories);

	useEffect(() => {
		if (open) {
			loadCategories();
			setTempSelected(selectedCategories);
		}
	}, [open, selectedCategories]);

	const loadCategories = async () => {
		setLoading(true);
		const response = await getCategories();
		if (response.status === 1) {
			setCategories(response.result);
		}
		setLoading(false);
	};

	const handleToggle = (categoryId: number) => {
		setTempSelected((prev) =>
			prev.includes(categoryId)
				? prev.filter((id) => id !== categoryId)
				: [...prev, categoryId],
		);
	};

	const handleApply = () => {
		onApply(tempSelected);
		onOpenChange(false);
	};

	const handleClear = () => {
		setTempSelected([]);
		onClear();
		onOpenChange(false);
	};

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent side="bottom" className="h-[85vh] flex flex-col p-0">
				{/* Header Section */}
				<SheetHeader className="px-6 pt-6 pb-4 border-b bg-white sticky top-0 z-10">
					<div className="flex items-center justify-between">
						<div>
							<SheetTitle className="text-xl font-bold text-gray-900">
								Filter by Category
							</SheetTitle>
							{tempSelected.length > 0 && (
								<p className="text-sm text-gray-500 mt-1">
									{tempSelected.length} {tempSelected.length === 1 ? 'category' : 'categories'} selected
								</p>
							)}
						</div>
					</div>
				</SheetHeader>

				{/* Categories List */}
				<div className="flex-1 overflow-y-auto px-6 py-4">
					{loading ? (
						<div className="flex flex-col justify-center items-center py-16">
							<LoadingSpinner size="lg" className="mb-3" />
							<p className="text-sm text-gray-500">Loading categories...</p>
						</div>
					) : categories.length === 0 ? (
						<div className="flex flex-col justify-center items-center py-16 text-gray-500">
							<div className="bg-gray-100 rounded-full p-4 mb-3">
								<svg
									className="h-8 w-8 text-gray-400"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
									/>
								</svg>
							</div>
							<p className="text-base font-medium text-gray-700">No categories found</p>
							<p className="text-sm text-gray-500 mt-1">Please try again later</p>
						</div>
					) : (
						<div className="space-y-2">
							{categories.map((category, index) => (
								<div
									key={category.id}
									className={`flex items-center p-4 rounded-lg border transition-all hover:bg-gray-50 ${
										tempSelected.includes(category.id)
											? 'bg-orange-50 border-orange-200'
											: 'bg-white border-gray-200'
									} ${index !== 0 ? 'mt-2' : ''}`}
								>
									<Checkbox
										id={`category-${category.id}`}
										checked={tempSelected.includes(category.id)}
										onCheckedChange={() => handleToggle(category.id)}
										className="mr-3"
									/>
									<Label
										htmlFor={`category-${category.id}`}
										className="flex-1 cursor-pointer flex items-center justify-between"
									>
										<span className="font-medium text-gray-900 text-base leading-relaxed">
											{category.name}
										</span>
										<span className="text-sm font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full ml-3">
											{category.product_count}
										</span>
									</Label>
								</div>
							))}
						</div>
					)}

					{/* Bottom padding for scroll */}
					<div className="h-4" />
				</div>

				{/* Footer Section */}
				<SheetFooter className="px-6 py-4 border-t bg-white sticky bottom-0 z-10">
					<div className="flex flex-row gap-3 w-full">
						<Button
							variant="outline"
							className="flex-1 h-12 text-base font-medium border-gray-300 hover:bg-gray-50"
							onClick={handleClear}
							disabled={loading}
						>
							Clear All
						</Button>
						<Button
							className="flex-1 h-12 text-base font-medium bg-orange-500 hover:bg-orange-600 shadow-sm"
							onClick={handleApply}
							disabled={loading}
						>
							Apply {tempSelected.length > 0 && `(${tempSelected.length})`}
						</Button>
					</div>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}

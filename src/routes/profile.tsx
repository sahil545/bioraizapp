import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import {
	ArrowLeft,
	User,
	Mail,
	Phone,
	MapPin,
	FileText,
	Edit, Camera,
	X} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { getProfile, updateProfile, type ProfileData } from "@/services/profile";
import { getAccessToken, getUserProfile, logout, updateUserProfileData } from "@/services/auth";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export const Route = createFileRoute("/profile")({
	component: ProfilePage});

function ProfilePage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("profile");
	const [loading, setLoading] = useState(true);
	const [profileData, setProfileData] = useState<ProfileData | null>(null);
	const [showEditDialog, setShowEditDialog] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [refreshKey, setRefreshKey] = useState(0); // Add refresh key to force refetch

	// Edit form state
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [state, setState] = useState("");
	const [district, setDistrict] = useState("");
	const [drugLicense, setDrugLicense] = useState("");
	const [address, setAddress] = useState("");
	const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
	const [photoPreview, setPhotoPreview] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Function to fetch profile data
	const fetchProfile = async () => {
		setLoading(true);
		const accessToken = getAccessToken();

		if (!accessToken) {
			toast.error("Please login to view profile");
			navigate({ to: "/" });
			return;
		}

		console.log("🔄 Fetching fresh profile data from server...");
		const response = await getProfile(accessToken);

		if (response.status === 1 && response.user) {
			console.log("✅ Profile data fetched:", response.user);
			setProfileData(response.user);

			// Update localStorage with fresh data from server
			updateUserProfileData({
				name: `${response.user.first_name} ${response.user.last_name}`,
				email: response.user.email,
				phoneNumber: response.user.phone_number,
				state: response.user.state,
				district: response.user.district,
				drug_license: response.user.drug_license});
		} else {
			toast.error(response.message || "Failed to load profile");
		}

		setLoading(false);
	};

	// Fetch profile on mount and when refreshKey changes
	useEffect(() => {
		fetchProfile();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [refreshKey]);

	// Listen for storage changes (e.g., logout/login from other components)
	useEffect(() => {
		const handleStorageChange = () => {
			const accessToken = getAccessToken();
			if (!accessToken) {
				// User logged out, redirect to home
				navigate({ to: "/" });
			} else {
				// User logged in or profile updated elsewhere, refresh
				console.log("📡 Storage event detected, refreshing profile...");
				setRefreshKey(prev => prev + 1);
			}
		};

		window.addEventListener('storage', handleStorageChange);
		return () => window.removeEventListener('storage', handleStorageChange);
	}, [navigate]);

	const getInitials = () => {
		if (!profileData) return "U";
		const firstName = profileData.first_name || "";
		const lastName = profileData.last_name || "";
		return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U";
	};

	const handleEditProfile = () => {
		if (!profileData) return;

		// Populate form with current profile data
		setFirstName(profileData.first_name || "");
		setLastName(profileData.last_name || "");
		setState(profileData.state || "");
		setDistrict(profileData.district || "");
		setDrugLicense(profileData.drug_license || "");
		setAddress(profileData.address || "");
		setProfilePhoto(null);
		setPhotoPreview(null);
		setShowEditDialog(true);
	};

	const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			// Validate file type
			if (!file.type.startsWith("image/")) {
				toast.error("Please select an image file");
				return;
			}

			// Validate file size (max 5MB)
			if (file.size > 5 * 1024 * 1024) {
				toast.error("Image size should be less than 5MB");
				return;
			}

			setProfilePhoto(file);

			// Create preview URL
			const reader = new FileReader();
			reader.onloadend = () => {
				setPhotoPreview(reader.result as string);
			};
			reader.readAsDataURL(file);
		}
	};

	const handleRemovePhoto = () => {
		setProfilePhoto(null);
		setPhotoPreview(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleSubmitEdit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!firstName.trim()) {
			toast.error("First name is required");
			return;
		}
		if (!lastName.trim()) {
			toast.error("Last name is required");
			return;
		}
		if (!state.trim()) {
			toast.error("State is required");
			return;
		}
		if (!district.trim()) {
			toast.error("District is required");
			return;
		}
		if (!drugLicense.trim()) {
			toast.error("Drug license is required");
			return;
		}
		if (!address.trim()) {
			toast.error("Address is required");
			return;
		}

		setIsSubmitting(true);
		const accessToken = getAccessToken();

		if (!accessToken) {
			toast.error("Please login again");
			setIsSubmitting(false);
			return;
		}

		console.log("📤 Submitting profile update to server...");
		const response = await updateProfile(accessToken, {
			first_name: firstName,
			last_name: lastName,
			state: state,
			district: district,
			drug_license: drugLicense,
			address: address,
			profile_photo: profilePhoto});

		console.log("📥 Update profile response:", response);
		setIsSubmitting(false);

		if (response.status === 1) {
			toast.success(response.message || "Profile updated successfully!");

			// Close the dialog first
			setShowEditDialog(false);

			// Use the updated user data from the response directly
			// This avoids server cache issues where fetching immediately returns old data
			if (response.user) {
				console.log("✅ Using updated data from response:", response.user);

				// Merge the response data with existing phone_number and email
				// because the update API might not return these fields
				const updatedProfileData = {
					...response.user,
					// Preserve phone_number and email from current profileData if not in response
					phone_number: response.user.phone_number || profileData?.phone_number || "",
					email: response.user.email || profileData?.email || "",
				};

				console.log("✅ Merged profile data:", updatedProfileData);

				// Update the profile data state immediately with merged data
				setProfileData(updatedProfileData);

				// Update localStorage with fresh data
				updateUserProfileData({
					name: `${updatedProfileData.first_name} ${updatedProfileData.last_name}`,
					email: updatedProfileData.email,
					phoneNumber: updatedProfileData.phone_number,
					state: updatedProfileData.state,
					district: updatedProfileData.district,
					drug_license: updatedProfileData.drug_license,
				});

				// Notify MobileHeader to refresh its profile data
				// Using a custom event to avoid triggering the storage listener in this component
				window.dispatchEvent(new CustomEvent('profileUpdated', {
					detail: updatedProfileData
				}));

				console.log("✅ Profile UI updated successfully with response data!");
			} else {
				// Fallback: fetch from server if response doesn't include user data
				console.warn("⚠️ Response missing user data, fetching from server...");
				setRefreshKey(prev => prev + 1);
			}
		} else {
			toast.error(response.message || "Failed to update profile");
			console.error("❌ Profile update failed:", response);
		}
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader />

			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">Profile</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto pb-24">
				{loading ? (
					<div className="flex flex-col items-center justify-center py-16">
						<LoadingSpinner size="lg" className="text-purple-600 mb-4" />
						<p className="text-gray-500">Loading profile...</p>
					</div>
				) : !profileData ? (
					<div className="text-center py-16 px-4">
						<User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
						<h3 className="text-lg font-semibold text-gray-700 mb-2">
							Profile Not Found
						</h3>
						<p className="text-gray-500 mb-4">
							Unable to load your profile information
						</p>
						<Button
							onClick={() => navigate({ to: "/" })}
							className="bg-purple-600 hover:bg-purple-700"
						>
							Go to Home
						</Button>
					</div>
				) : (
					<>
						{/* Profile Header */}
					<div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
						<div className="flex items-center gap-4 mb-4">
							<Avatar className="h-20 w-20 border-4 border-white">
								<AvatarImage src={profileData.profile_photo} />
								<AvatarFallback className="bg-purple-800 text-white text-2xl">
										{getInitials()}
									</AvatarFallback>
								</Avatar>
								<div className="flex-1">
									<h2 className="text-xl font-bold">
										{profileData.first_name} {profileData.last_name}
									</h2>
									<p className="text-sm text-purple-100">
										ID: {profileData.user_id}
									</p>
								</div>
							</div>
							<Button
								onClick={handleEditProfile}
								variant="secondary"
								size="sm"
								className="w-full"
							>
								<Edit className="h-4 w-4 mr-2" />
								Edit Profile
							</Button>
						</div>

						{/* Profile Information */}
						<div className="p-4 space-y-4">
							{/* Contact Information */}
							<Card>
								<CardContent className="p-4">
									<h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
										<User className="h-5 w-5 text-purple-600" />
										Contact Information
									</h3>
									<div className="space-y-3">
										<div className="flex items-start gap-3">
											<div className="p-2 bg-blue-100 rounded-lg">
												<Phone className="h-4 w-4 text-blue-600" />
											</div>
											<div className="flex-1">
												<p className="text-xs text-gray-500">Phone Number</p>
												<p className="text-sm font-medium text-gray-900">
													{profileData.phone_number || "Not provided"}
												</p>
											</div>
										</div>

										<div className="flex items-start gap-3">
											<div className="p-2 bg-green-100 rounded-lg">
												<Mail className="h-4 w-4 text-green-600" />
											</div>
											<div className="flex-1">
												<p className="text-xs text-gray-500">Email</p>
												<p className="text-sm font-medium text-gray-900 break-all">
													{profileData.email || "Not provided"}
												</p>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Location Information */}
							<Card>
								<CardContent className="p-4">
									<h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
										<MapPin className="h-5 w-5 text-purple-600" />
										Location Details
									</h3>
									<div className="space-y-3">
										<div className="flex items-start gap-3">
											<div className="p-2 bg-purple-100 rounded-lg">
												<MapPin className="h-4 w-4 text-purple-600" />
											</div>
											<div className="flex-1">
												<p className="text-xs text-gray-500">State</p>
												<p className="text-sm font-medium text-gray-900">
													{profileData.state || "Not provided"}
												</p>
											</div>
										</div>

										<div className="flex items-start gap-3">
											<div className="p-2 bg-indigo-100 rounded-lg">
												<MapPin className="h-4 w-4 text-indigo-600" />
											</div>
											<div className="flex-1">
												<p className="text-xs text-gray-500">District</p>
												<p className="text-sm font-medium text-gray-900">
													{profileData.district || "Not provided"}
												</p>
											</div>
										</div>

										{profileData.address && (
											<div className="flex items-start gap-3">
												<div className="p-2 bg-pink-100 rounded-lg">
													<MapPin className="h-4 w-4 text-pink-600" />
												</div>
												<div className="flex-1">
													<p className="text-xs text-gray-500">Address</p>
													<p className="text-sm font-medium text-gray-900">
														{profileData.address}
													</p>
												</div>
											</div>
										)}
									</div>
								</CardContent>
							</Card>

							{/* Professional Information */}
							<Card>
								<CardContent className="p-4">
									<h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
										<FileText className="h-5 w-5 text-purple-600" />
										Professional Details
									</h3>
									<div className="space-y-3">
										<div className="flex items-start gap-3">
											<div className="p-2 bg-yellow-100 rounded-lg">
												<FileText className="h-4 w-4 text-yellow-600" />
											</div>
											<div className="flex-1">
												<p className="text-xs text-gray-500">Drug License</p>
												<p className="text-sm font-medium text-gray-900">
													{profileData.drug_license || "Not provided"}
												</p>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
					</>
				)}
			</main>

			<MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />

			{/* Edit Profile Dialog */}
			<Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
				<DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Edit Profile</DialogTitle>
					</DialogHeader>

					<form onSubmit={handleSubmitEdit} className="space-y-4 mt-4">
						{/* Profile Photo Upload */}
						<div className="flex flex-col items-center gap-3 pb-4 border-b">
							<div className="relative">
								<Avatar className="h-24 w-24 border-4 border-purple-200">
									{photoPreview ? (
										<AvatarImage src={photoPreview} />
									) : profileData?.profile_photo ? (
										<AvatarImage src={profileData.profile_photo} />
									) : (
										<AvatarFallback className="bg-purple-600 text-white text-2xl">
											{getInitials()}
										</AvatarFallback>
									)}
								</Avatar>
								{photoPreview && (
									<button
										type="button"
										onClick={handleRemovePhoto}
										className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
									>
										<X className="h-4 w-4" />
									</button>
								)}
							</div>
							<div className="flex flex-col items-center gap-2">
								<input
									ref={fileInputRef}
									type="file"
									accept="image/*"
									onChange={handlePhotoSelect}
									className="hidden"
									id="profile-photo-input"
								/>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => fileInputRef.current?.click()}
									disabled={isSubmitting}
								>
									<Camera className="h-4 w-4 mr-2" />
									{photoPreview ? "Change Photo" : "Upload Photo"}
								</Button>
								<p className="text-xs text-gray-500">
									Max size: 5MB (JPG, PNG, GIF)
								</p>
							</div>
						</div>

						{/* First Name */}
						<div className="space-y-2">
							<Label htmlFor="first-name">
								First Name <span className="text-red-500">*</span>
							</Label>
							<Input
								id="first-name"
								type="text"
								value={firstName}
								onChange={(e) => setFirstName(e.target.value)}
								placeholder="Enter first name"
								disabled={isSubmitting}
								required
							/>
						</div>

						{/* Last Name */}
						<div className="space-y-2">
							<Label htmlFor="last-name">
								Last Name <span className="text-red-500">*</span>
							</Label>
							<Input
								id="last-name"
								type="text"
								value={lastName}
								onChange={(e) => setLastName(e.target.value)}
								placeholder="Enter last name"
								disabled={isSubmitting}
								required
							/>
						</div>

						{/* State */}
						<div className="space-y-2">
							<Label htmlFor="state">
								State <span className="text-red-500">*</span>
							</Label>
							<Input
								id="state"
								type="text"
								value={state}
								onChange={(e) => setState(e.target.value)}
								placeholder="Enter state"
								disabled={isSubmitting}
								required
							/>
						</div>

						{/* District */}
						<div className="space-y-2">
							<Label htmlFor="district">
								District <span className="text-red-500">*</span>
							</Label>
							<Input
								id="district"
								type="text"
								value={district}
								onChange={(e) => setDistrict(e.target.value)}
								placeholder="Enter district"
								disabled={isSubmitting}
								required
							/>
						</div>

						{/* Drug License */}
						<div className="space-y-2">
							<Label htmlFor="drug-license">
								Drug License <span className="text-red-500">*</span>
							</Label>
							<Input
								id="drug-license"
								type="text"
								value={drugLicense}
								onChange={(e) => setDrugLicense(e.target.value)}
								placeholder="Enter drug license"
								disabled={isSubmitting}
								required
							/>
						</div>

						{/* Address */}
						<div className="space-y-2">
							<Label htmlFor="address">
								Address <span className="text-red-500">*</span>
							</Label>
							<Textarea
								id="address"
								value={address}
								onChange={(e) => setAddress(e.target.value)}
								placeholder="Enter your address"
								disabled={isSubmitting}
								rows={3}
								required
							/>
						</div>

						{/* Action Buttons */}
						<div className="flex gap-3 pt-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => setShowEditDialog(false)}
								disabled={isSubmitting}
								className="flex-1"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								disabled={isSubmitting}
								className="flex-1 bg-purple-600 hover:bg-purple-700"
							>
								{isSubmitting ? (
									<>
										<LoadingSpinner size="sm" className="mr-2" />
										Saving...
									</>
								) : (
									"Save Changes"
								)}
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	);
}

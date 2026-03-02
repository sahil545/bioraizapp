import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
	registerUser,
	saveAccessToken,
	type RegistrationData,
} from "@/services/auth";

interface RegistrationFormProps {
	onSuccess: () => void;
	onCancel: () => void;
}

const indianStates = [
	"Andhra Pradesh",
	"Arunachal Pradesh",
	"Assam",
	"Bihar",
	"Chhattisgarh",
	"Goa",
	"Gujarat",
	"Haryana",
	"Himachal Pradesh",
	"Jharkhand",
	"Karnataka",
	"Kerala",
	"Madhya Pradesh",
	"Maharashtra",
	"Manipur",
	"Meghalaya",
	"Mizoram",
	"Nagaland",
	"Odisha",
	"Punjab",
	"Rajasthan",
	"Sikkim",
	"Tamil Nadu",
	"Telangana",
	"Tripura",
	"Uttar Pradesh",
	"Uttarakhand",
	"West Bengal",
];

export function RegistrationForm({
	onSuccess,
	onCancel,
}: RegistrationFormProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [showSuccess, setShowSuccess] = useState(false);
	const [successMessage, setSuccessMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string>>({});

	const [formData, setFormData] = useState<RegistrationData>({
		phoneNumber: "",
		password: "",
		name: "",
		email: "",
		state: "",
		district: "",
		working_area: "",
		drug_license: "no",
		device: "android",
	});

	const handleInputChange = (field: keyof RegistrationData, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear error for this field when user starts typing
		if (errors[field]) {
			setErrors((prev) => {
				const newErrors = { ...prev };
				delete newErrors[field];
				return newErrors;
			});
		}
	};

	const validateForm = (): boolean => {
		const newErrors: Record<string, string> = {};

		if (!formData.phoneNumber.trim()) {
			newErrors.phoneNumber = "Phone number is required";
		} else if (!/^\d{10}$/.test(formData.phoneNumber)) {
			newErrors.phoneNumber = "Phone number must be 10 digits";
		}

		if (!formData.password.trim()) {
			newErrors.password = "Password is required";
		} else if (formData.password.length < 6) {
			newErrors.password = "Password must be at least 6 characters";
		}

		if (!formData.name.trim()) {
			newErrors.name = "Name is required";
		}

		if (!formData.state) {
			newErrors.state = "State is required";
		}

		if (!formData.district.trim()) {
			newErrors.district = "District is required";
		}

		if (!formData.working_area.trim()) {
			newErrors.working_area = "Working area is required";
		}

		if (!formData.email.trim()) {
			newErrors.email = "Email is required";
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
			newErrors.email = "Invalid email format";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validateForm()) {
			return;
		}

		setIsLoading(true);

		try {
			const response = await registerUser(formData);

			if (response.status === 1) {
				// Success
				if (response.access_token) {
					saveAccessToken(response.access_token);
				}
				setSuccessMessage(response.message);
				setShowSuccess(true);

				// Auto-close success message and redirect after 3 seconds
				setTimeout(() => {
					onSuccess();
				}, 3000);
			} else {
				// Error from backend
				setErrors({ submit: response.message });
			}
		} catch (error) {
			setErrors({
				submit:
					error instanceof Error ? error.message : "Registration failed",
			});
		} finally {
			setIsLoading(false);
		}
	};

	if (showSuccess) {
		return (
			<Card className="w-full max-w-md mx-auto">
				<CardContent className="pt-6">
					<div className="flex flex-col items-center gap-4 text-center py-8">
						<CheckCircle2 className="h-16 w-16 text-green-500" />
						<h2 className="text-2xl font-bold text-gray-800">Success!</h2>
						<p className="text-gray-600">{successMessage}</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="w-full max-w-md mx-auto">
			<CardHeader className="bg-orange-500 text-white rounded-t-lg">
				<CardTitle className="text-center text-xl">User Registration</CardTitle>
			</CardHeader>
			<CardContent className="pt-6">
				<form onSubmit={handleSubmit} className="space-y-4">
					{/* Phone Number */}
					<div className="space-y-2">
						<Label htmlFor="phoneNumber">
							Phone Number <span className="text-red-500">*</span>
						</Label>
						<Input
							id="phoneNumber"
							type="tel"
							placeholder="9876543210"
							value={formData.phoneNumber}
							onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
							maxLength={10}
							className={errors.phoneNumber ? "border-red-500" : ""}
						/>
						{errors.phoneNumber && (
							<p className="text-sm text-red-500">{errors.phoneNumber}</p>
						)}
					</div>

					{/* Name */}
					<div className="space-y-2">
						<Label htmlFor="name">
							Full Name <span className="text-red-500">*</span>
						</Label>
						<Input
							id="name"
							type="text"
							placeholder="John Doe"
							value={formData.name}
							onChange={(e) => handleInputChange("name", e.target.value)}
							className={errors.name ? "border-red-500" : ""}
						/>
						{errors.name && (
							<p className="text-sm text-red-500">{errors.name}</p>
						)}
					</div>

					{/* Password */}
					<div className="space-y-2">
						<Label htmlFor="password">
							Password <span className="text-red-500">*</span>
						</Label>
						<Input
							id="password"
							type="password"
							placeholder="Enter password"
							value={formData.password}
							onChange={(e) => handleInputChange("password", e.target.value)}
							className={errors.password ? "border-red-500" : ""}
						/>
						{errors.password && (
							<p className="text-sm text-red-500">{errors.password}</p>
						)}
					</div>

					{/* Email */}
					<div className="space-y-2">
						<Label htmlFor="email">
							Email <span className="text-red-500">*</span>
						</Label>
						<Input
							id="email"
							type="email"
							placeholder="john@example.com"
							value={formData.email}
							onChange={(e) => handleInputChange("email", e.target.value)}
							className={errors.email ? "border-red-500" : ""}
						/>
						{errors.email && (
							<p className="text-sm text-red-500">{errors.email}</p>
						)}
					</div>

					{/* State */}
					<div className="space-y-2">
						<Label htmlFor="state">
							State <span className="text-red-500">*</span>
						</Label>
						<Select
							value={formData.state}
							onValueChange={(value) => handleInputChange("state", value)}
						>
							<SelectTrigger
								className={errors.state ? "border-red-500" : ""}
								id="state"
							>
								<SelectValue placeholder="Select state" />
							</SelectTrigger>
							<SelectContent>
								{indianStates.map((state) => (
									<SelectItem key={state} value={state}>
										{state}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{errors.state && (
							<p className="text-sm text-red-500">{errors.state}</p>
						)}
					</div>

					{/* District */}
					<div className="space-y-2">
						<Label htmlFor="district">
							District <span className="text-red-500">*</span>
						</Label>
						<Input
							id="district"
							type="text"
							placeholder="Enter district"
							value={formData.district}
							onChange={(e) => handleInputChange("district", e.target.value)}
							className={errors.district ? "border-red-500" : ""}
						/>
						{errors.district && (
							<p className="text-sm text-red-500">{errors.district}</p>
						)}
					</div>

					{/* Working Area */}
					<div className="space-y-2">
						<Label htmlFor="working_area">
							Working Area <span className="text-red-500">*</span>
						</Label>
						<Input
							id="working_area"
							type="text"
							placeholder="Enter working area"
							value={formData.working_area}
							onChange={(e) => handleInputChange("working_area", e.target.value)}
							className={errors.working_area ? "border-red-500" : ""}
						/>
						{errors.working_area && (
							<p className="text-sm text-red-500">{errors.working_area}</p>
						)}
					</div>

					{/* Drug License */}
					<div className="space-y-2">
						<Label>
							Do you have a Drug License? <span className="text-red-500">*</span>
						</Label>
						<RadioGroup
							value={formData.drug_license}
							onValueChange={(value) => handleInputChange("drug_license", value)}
							className="flex gap-6"
						>
							<div className="flex items-center space-x-2">
								<RadioGroupItem value="yes" id="drug_license_yes" />
								<Label htmlFor="drug_license_yes" className="cursor-pointer font-normal">
									Yes
								</Label>
							</div>
							<div className="flex items-center space-x-2">
								<RadioGroupItem value="no" id="drug_license_no" />
								<Label htmlFor="drug_license_no" className="cursor-pointer font-normal">
									No
								</Label>
							</div>
						</RadioGroup>
						{errors.drug_license && (
							<p className="text-sm text-red-500">{errors.drug_license}</p>
						)}
					</div>

					{/* Submit Error */}
					{errors.submit && (
						<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
							{errors.submit}
						</div>
					)}

					{/* Action Buttons */}
					<div className="flex gap-3 pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={onCancel}
							className="flex-1"
							disabled={isLoading}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							className="flex-1 bg-orange-500 hover:bg-orange-600"
							disabled={isLoading}
						>
							{isLoading ? (
								<>
									<LoadingSpinner size="sm" className="mr-2" />
									Registering...
								</>
							) : (
								"Register"
							)}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}

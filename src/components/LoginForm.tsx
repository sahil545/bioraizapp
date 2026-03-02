import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, CheckCircle } from "lucide-react";
import { loginWithDeviceRegistration, saveAccessToken, saveUserProfile, type LoginData } from "@/services/auth";
import { LoadingSpinner } from "@/components/LoadingSpinner";

interface LoginFormProps {
	onSuccess: () => void;
	onCancel: () => void;
	onSwitchToRegister?: () => void;
}

export function LoginForm({ onSuccess, onCancel, onSwitchToRegister }: LoginFormProps) {
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [successMessage, setSuccessMessage] = useState("");
	const [formData, setFormData] = useState<LoginData>({
		phoneNumber: "",
		password: "",
		device: "android",
		device_token: "",
	});
	const [errors, setErrors] = useState<Record<string, string>>({});

	const handleInputChange = (field: keyof LoginData, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear error when user starts typing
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

		// Phone Number validation
		if (!formData.phoneNumber.trim()) {
			newErrors.phoneNumber = "Phone number is required";
		} else if (!/^\d{10}$/.test(formData.phoneNumber.trim())) {
			newErrors.phoneNumber = "Phone number must be 10 digits";
		}

		// Password validation
		if (!formData.password) {
			newErrors.password = "Password is required";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validateForm()) {
			return;
		}

		setLoading(true);

		try {
			const response = await loginWithDeviceRegistration(formData);

			if (response.status === 1 && response.user) {
				// Success - Save token and user profile
				saveAccessToken(response.user.access_token);
				saveUserProfile(response.user);

				setSuccessMessage(`Welcome back, ${response.user.name}!`);

				// Redirect after short delay to show success message
				setTimeout(() => {
					onSuccess();
				}, 1500);
			} else {
				// Error from backend
				setErrors({ submit: response.message || "Invalid credentials" });
			}
		} catch (error) {
			setErrors({
				submit: error instanceof Error ? error.message : "An unexpected error occurred. Please try again."
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<Card className="w-full border-0 shadow-none">
			<CardHeader className="space-y-1 pb-4">
				<CardTitle className="text-2xl font-bold text-center">Welcome Back</CardTitle>
				<CardDescription className="text-center">
					Login to access your account
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					{/* Phone Number */}
					<div className="space-y-2">
						<Label htmlFor="phoneNumber">
							Phone Number <span className="text-red-500">*</span>
						</Label>
						<Input
							id="phoneNumber"
							type="tel"
							placeholder="Enter 10-digit phone number"
							value={formData.phoneNumber}
							onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
							maxLength={10}
							className={errors.phoneNumber ? "border-red-500" : ""}
							disabled={loading}
						/>
						{errors.phoneNumber && (
							<p className="text-sm text-red-500">{errors.phoneNumber}</p>
						)}
					</div>

					{/* Password */}
					<div className="space-y-2">
						<Label htmlFor="password">
							Password <span className="text-red-500">*</span>
						</Label>
						<div className="relative">
							<Input
								id="password"
								type={showPassword ? "text" : "password"}
								placeholder="Enter your password"
								value={formData.password}
								onChange={(e) => handleInputChange("password", e.target.value)}
								className={errors.password ? "border-red-500 pr-10" : "pr-10"}
								disabled={loading}
							/>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
								onClick={() => setShowPassword(!showPassword)}
								disabled={loading}
							>
								{showPassword ? (
									<EyeOff className="h-4 w-4 text-gray-500" />
								) : (
									<Eye className="h-4 w-4 text-gray-500" />
								)}
							</Button>
						</div>
						{errors.password && (
							<p className="text-sm text-red-500">{errors.password}</p>
						)}
					</div>

					{/* Success Message */}
					{successMessage && (
						<div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-center gap-2">
							<CheckCircle className="h-5 w-5" />
							{successMessage}
						</div>
					)}

					{/* Submit Error */}
					{errors.submit && (
						<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
							{errors.submit}
						</div>
					)}

					{/* Buttons */}
					<div className="space-y-3 pt-2">
						<Button
							type="submit"
							className="w-full bg-orange-500 hover:bg-orange-600"
							disabled={loading}
						>
							{loading ? (
								<>
									<LoadingSpinner size="sm" className="mr-2" />
									Logging in...
								</>
							) : (
								"Login"
							)}
						</Button>

						<div className="flex gap-2">
							<Button
								type="button"
								variant="outline"
								className="flex-1"
								onClick={onCancel}
								disabled={loading}
							>
								Cancel
							</Button>
							{onSwitchToRegister && (
								<Button
									type="button"
									variant="outline"
									className="flex-1"
									onClick={onSwitchToRegister}
									disabled={loading}
								>
									Register
								</Button>
							)}
						</div>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}

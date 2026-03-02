import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { toast } from "sonner";
import { ArrowLeft, Mail, Phone, MapPin, Send, Building2, Clock } from "lucide-react";
import { submitContactForm } from "@/services/contact";
import { isAuthenticated } from "@/services/auth";
import { LoadingSpinner } from "@/components/LoadingSpinner";
export const Route = createFileRoute("/contact")({
	component: ContactPage,
});

function ContactPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");

	// Form state
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [message, setMessage] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [showLogin, setShowLogin] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const [isLoggedIn, setIsLoggedIn] = useState(isAuthenticated());

	const handleLoginSuccess = () => {
		setIsLoggedIn(true);
		setShowLogin(false);
	};

	const handleLogoutSuccess = () => {
		setIsLoggedIn(false);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!name.trim()) {
			toast.error("Please enter your name");
			return;
		}

		if (!phone.trim() || phone.length < 10) {
			toast.error("Please enter a valid phone number");
			return;
		}

		if (!email.trim() || !email.includes("@")) {
			toast.error("Please enter a valid email address");
			return;
		}

		if (!message.trim()) {
			toast.error("Please enter your message");
			return;
		}

		setIsSubmitting(true);

		try {
			const response = await submitContactForm({
				name,
				phone,
				email,
				message,
			});

			if (response.status === 1) {
				toast.success("Message sent successfully!", {
					description: response.message,
				});
				// Clear form
				setName("");
				setPhone("");
				setEmail("");
				setMessage("");
			} else {
				toast.error("Failed to send message", {
					description: response.message,
				});
			}
		} catch (error) {
			console.error("Contact form error:", error);
			toast.error("Failed to send message", {
				description: "Please try again later",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader
				onLoginClick={() => setShowLogin(true)}
				onRegisterClick={() => setShowRegistration(true)}
				onLogoutSuccess={handleLogoutSuccess}
			/>

			<div className="bg-purple-600 text-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button
						variant="ghost"
						size="icon"
						className="text-white hover:bg-purple-700"
						onClick={() => navigate({ to: "/" })}
					>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">Contact Us</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto pb-20">
				{/* Header Section */}
				<div className="bg-gradient-to-br from-purple-600 to-purple-700 text-white px-6 py-8">
					<h2 className="text-2xl font-bold mb-2">Get In Touch</h2>
					<p className="text-purple-100 text-sm">
						We'd love to hear from you. Send us a message and we'll respond as soon as possible.
					</p>
				</div>

				<div className="p-4 space-y-4">
					{/* Contact Information Cards */}
					<div className="grid grid-cols-1 gap-3">
						<Card>
							<CardContent className="p-4">
								<div className="flex items-start gap-3">
									<div className="bg-purple-100 p-3 rounded-full">
										<Phone className="h-5 w-5 text-purple-600" />
									</div>
									<div className="flex-1">
										<h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
										<p className="text-sm text-gray-600">+91 XXX XXX XXXX</p>
										<p className="text-xs text-gray-500 mt-1">Mon-Sat, 9:00 AM - 6:00 PM</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="p-4">
								<div className="flex items-start gap-3">
									<div className="bg-blue-100 p-3 rounded-full">
										<Mail className="h-5 w-5 text-blue-600" />
									</div>
									<div className="flex-1">
										<h3 className="font-semibold text-gray-900 mb-1">Email</h3>
										<p className="text-sm text-gray-600">info@orangebiotech.in</p>
										<p className="text-xs text-gray-500 mt-1">We'll respond within 24 hours</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="p-4">
								<div className="flex items-start gap-3">
									<div className="bg-green-100 p-3 rounded-full">
										<MapPin className="h-5 w-5 text-green-600" />
									</div>
									<div className="flex-1">
										<h3 className="font-semibold text-gray-900 mb-1">Address</h3>
										<p className="text-sm text-gray-600">
											Orange Biotech<br />
											India
										</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="p-4">
								<div className="flex items-start gap-3">
									<div className="bg-purple-100 p-3 rounded-full">
										<Clock className="h-5 w-5 text-purple-600" />
									</div>
									<div className="flex-1">
										<h3 className="font-semibold text-gray-900 mb-1">Business Hours</h3>
										<p className="text-sm text-gray-600">Monday - Saturday</p>
										<p className="text-sm text-gray-600">9:00 AM - 6:00 PM</p>
										<p className="text-xs text-gray-500 mt-1">Closed on Sundays</p>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Contact Form */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Send className="h-5 w-5 text-purple-600" />
								Send Us a Message
							</CardTitle>
							<CardDescription>
								Fill out the form below and we'll get back to you shortly
							</CardDescription>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit} className="space-y-4">
								{/* Name */}
								<div>
									<Label htmlFor="name">Full Name *</Label>
									<Input
										id="name"
										type="text"
										placeholder="Enter your full name"
										value={name}
										onChange={(e) => setName(e.target.value)}
										disabled={isSubmitting}
										className="mt-1"
										required
									/>
								</div>

								{/* Phone */}
								<div>
									<Label htmlFor="phone">Phone Number *</Label>
									<Input
										id="phone"
										type="tel"
										placeholder="Enter your 10-digit phone number"
										value={phone}
										onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
										disabled={isSubmitting}
										className="mt-1"
										required
									/>
								</div>

								{/* Email */}
								<div>
									<Label htmlFor="email">Email Address *</Label>
									<Input
										id="email"
										type="email"
										placeholder="your.email@example.com"
										value={email}
										onChange={(e) => setEmail(e.target.value)}
										disabled={isSubmitting}
										className="mt-1"
										required
									/>
								</div>

								{/* Message */}
								<div>
									<Label htmlFor="message">Your Message *</Label>
									<Textarea
										id="message"
										placeholder="Tell us how we can help you..."
										value={message}
										onChange={(e) => setMessage(e.target.value)}
										disabled={isSubmitting}
										className="mt-1 min-h-[120px]"
										required
									/>
									<p className="text-xs text-gray-500 mt-1">
										{message.length}/500 characters
									</p>
								</div>

								{/* Submit Button */}
								<Button
									type="submit"
									className="w-full bg-purple-600 hover:bg-purple-700"
									size="lg"
									disabled={isSubmitting}
								>
									{isSubmitting ? (
										<>
											<LoadingSpinner size="sm" className="mr-2" />
											Sending Message...
										</>
									) : (
										<>
											<Send className="h-4 w-4 mr-2" />
											Send Message
										</>
									)}
								</Button>
							</form>
						</CardContent>
					</Card>

					{/* Additional Info */}
					<Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
						<CardContent className="p-4">
							<div className="flex items-start gap-3">
									<Building2 className="h-5 w-5 text-purple-600 mt-1" />
								<div>
									<h3 className="font-semibold text-gray-900 mb-1">About Orange Biotech</h3>
									<p className="text-sm text-gray-700">
										We are committed to providing quality pharmaceutical products and exceptional customer service.
										Our team is dedicated to addressing your healthcare needs promptly and professionally.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</main>

			<MobileFooter
				activeTab={activeTab}
				onTabChange={setActiveTab}
				onLoginClick={() => setShowLogin(true)}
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

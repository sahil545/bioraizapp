import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import { LoginForm } from "@/components/LoginForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import {
	ArrowLeft,
	Building2,
	Target,
	Users,
	Award,
	Shield,
	TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { isAuthenticated } from "@/services/auth";

export const Route = createFileRoute("/about")({
	component: AboutPage,
});

function AboutPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("home");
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

	return (
		<div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader
				onLoginClick={() => setShowLogin(true)}
				onRegisterClick={() => setShowRegistration(true)}
				onLogoutSuccess={handleLogoutSuccess}
			/>

			<div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">About Us</h1>
				</div>
			</div>

			<main className="flex-1 overflow-y-auto">
				{/* Hero Section */}
				<div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
					<div className="flex items-center gap-3 mb-2">
						<Building2 className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">Orange Biotech Private Limited</h2>
							<p className="text-sm text-purple-100">Established 2010</p>
						</div>
					</div>
					<p className="text-sm mt-3 text-purple-50 leading-relaxed">
						A trusted name in pharmaceutical medicines, serving the nation with
						quality healthcare solutions.
					</p>
				</div>

				{/* Company Overview */}
				<div className="p-4 space-y-4">
					<Card>
						<CardContent className="p-4">
							<div className="flex items-start gap-3">
								<div className="p-2 bg-purple-100 rounded-lg">
									<Building2 className="h-5 w-5 text-purple-600" />
								</div>
								<div className="flex-1">
									<h3 className="font-semibold text-gray-900 mb-2">About Us</h3>
									<p className="text-sm text-gray-600 leading-relaxed">
										Started in the year 2010, Orange Biotech Private Limited holds
										expertise in offering certified Pharma Medicines. We are
										recognized as a reliable Pharmaceutical Medicines Exporter and
										Supplier in Ambala (Haryana). These pharmaceutical medicines are
										distributed in the market of India — Bihar, Chhattisgarh, Goa,
										Gujarat, Haryana, Jammu and Kashmir, Jharkhand, Kerala, Madhya
										Pradesh, Maharashtra, Orissa, Punjab, Rajasthan, Tamil Nadu,
										Telangana, Uttar Pradesh, Uttarakhand, West Bengal, Baddi,
										Chandigarh, Hyderabad, Pondicherry, Delhi, Bangalore, Ahmedabad,
										Kolkata and Jaipur.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Vision */}
					<Card>
						<CardContent className="p-4">
							<div className="flex items-start gap-3">
								<div className="p-2 bg-blue-100 rounded-lg">
									<Target className="h-5 w-5 text-blue-600" />
								</div>
								<div className="flex-1">
									<h3 className="font-semibold text-gray-900 mb-2">Our Vision</h3>
									<p className="text-sm text-gray-600 leading-relaxed mb-3">
										To serve as a leader in the Pharma industry nationally by
										contributing safe and effective pharmaceutical therapies to
										improve the quality of life.
									</p>
									<p className="text-sm text-gray-600 leading-relaxed">
										Orange Family strives to ensure that the products of Orange
										Biotech Pvt. Ltd. exceed the expectations of our customers in
										terms of quality, delivery and value.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Core Values */}
					<Card>
						<CardContent className="p-4">
							<div className="flex items-start gap-3 mb-3">
								<div className="p-2 bg-green-100 rounded-lg">
									<Award className="h-5 w-5 text-green-600" />
								</div>
								<h3 className="font-semibold text-gray-900">Our Core Values</h3>
							</div>
							<div className="space-y-3 ml-11">
								<div className="text-sm">
									<p className="text-gray-600 leading-relaxed">
										Orange operates from the premise that our people are our
										greatest asset.
									</p>
								</div>
								<div className="text-sm">
									<p className="text-gray-600 leading-relaxed">
										Orange will operate as a collaborative partnership of
										employees, customers and suppliers while providing superior
										earning for reinvestment in and growth of Orange and provide a
										safe, secure, enriching and rewarding career for the Orange
										Parivar.
									</p>
								</div>
								<div className="text-sm">
									<p className="text-gray-600 leading-relaxed">
										Orange cultivates a prosperous business that offers increasing
										value for our shareholders.
									</p>
								</div>
								<div className="text-sm">
									<p className="text-gray-600 leading-relaxed">
										Orange strives to anticipate and meet the evolving needs of our
										customers externally and internally by developing innovative
										services, strategies and utilizing state-of-the-art technology
										and maintaining a high level of cooperation and teamwork among
										all Orange family.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Our Principles */}
					<Card>
						<CardContent className="p-4">
							<div className="flex items-start gap-3 mb-3">
								<div className="p-2 bg-purple-100 rounded-lg">
									<Shield className="h-5 w-5 text-purple-600" />
								</div>
								<h3 className="font-semibold text-gray-900">Our Principles</h3>
							</div>
							<div className="space-y-2 ml-11">
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Quality, innovation, science and services are the foundation of
										our customer satisfaction.
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Customers are the focus of everything we do; being the first to
										understand and respond to the needs of our customers is the
										basis of our success.
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Continual improvement in all areas of our operation and our
										products will ensure the continued attainment of our goals.
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Trust and respect are the key attributes of teamwork. Teamwork
										encourages involvement and empowerment.
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Partnership should characterize our relationship with all
										internal and external business contacts. All partnerships should
										be mutually beneficial.
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Integrity must never be compromised.
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
									<p className="text-sm text-gray-600 leading-relaxed">
										Orange Family must conduct themselves in a manner that commands
										respect. All Orange Family with commitment, involvement,
										enthusiasm and discipline will translate the vision into mission
										and plans into reality.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Mission Statement */}
					<Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
						<CardContent className="p-4 text-center">
							<div className="space-y-1">
							<p className="text-base font-bold text-purple-900">
								ORANGE BIOTECH Healthy Future
							</p>
							<p className="text-base font-bold text-purple-900">
									ORANGE FAMILY Wealthy Future
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Code of Conduct */}
					<Card>
						<CardContent className="p-4">
							<div className="flex items-start gap-3 mb-3">
								<div className="p-2 bg-red-100 rounded-lg">
									<Users className="h-5 w-5 text-red-600" />
								</div>
								<h3 className="font-semibold text-gray-900">
									Code Of Business Conduct
								</h3>
							</div>
							<div className="space-y-3 ml-11">
								<p className="text-sm text-gray-600 leading-relaxed">
									Trust, mutual respect and ethical behavior are essential to Orange
									relationships with our Business Associates, our Customers and our
									Employees. In these relationships, we conduct our business with
									the highest ethical standards always assuring that our behaviors
									are consistent with both the letter and the spirit of company
									policies, laws and regulations and with the exercise of good
									business judgment.
								</p>
								<p className="text-sm text-gray-600 leading-relaxed">
									Orange Code of Business Conduct and Ethics sets forth the
									company's expectations for our Business Associates, Employees, our
									Board of Directors and our Suppliers. It was written with the
									intent to express clearly the principles by which we will conduct
									our business — complying with laws, avoiding conflicts of
									interest, meeting our business goals the right way, treating our
									diverse employees fairly and with respect, and maintaining a safe
									and healthy work environment.
								</p>
								<p className="text-sm text-gray-600 leading-relaxed">
									The Code is one of many tools we use to meet the expectations of
									the millions of customers who use our products every day.
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Company Information */}
					<Card>
						<CardContent className="p-4">
							<div className="flex items-start gap-3 mb-3">
								<div className="p-2 bg-indigo-100 rounded-lg">
									<TrendingUp className="h-5 w-5 text-indigo-600" />
								</div>
								<h3 className="font-semibold text-gray-900">Company Details</h3>
							</div>
							<div className="space-y-2 ml-11">
								<div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
									<span className="text-gray-500 font-medium">Director:</span>
									<span className="text-gray-900">Mr. Inderjeet Singh</span>
								</div>
								<div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
									<span className="text-gray-500 font-medium">Established:</span>
									<span className="text-gray-900">2010</span>
								</div>
								<div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
									<span className="text-gray-500 font-medium">
										Nature of Business:
									</span>
									<span className="text-gray-900">Exporter & Supplier</span>
								</div>
								<div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
									<span className="text-gray-500 font-medium">Team Size:</span>
									<span className="text-gray-900">15 Employees</span>
								</div>
								<div className="grid grid-cols-[120px_1fr] gap-2 text-sm">
									<span className="text-gray-500 font-medium">
										Market Coverage:
									</span>
									<span className="text-gray-900">
										All States and U.T.s of India
									</span>
								</div>
							</div>
						</CardContent>
					</Card>

					<div className="h-4" />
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

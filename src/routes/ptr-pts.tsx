import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Button } from "@/components/ui/button";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileFooter } from "@/components/MobileFooter";
import {
	ArrowLeft,
	Calculator,

} from "lucide-react";
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/ptr-pts')({
  component: PtrPtsCalculator,
})

function PtrPtsCalculator() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("home");
  const [mrp, setMrp] = useState<number>(100)
  const [gstPercentage, setGstPercentage] = useState<number>(12)
  const [retailerMargin, setRetailerMargin] = useState<number>(20)
  const [stockistMargin, setStockistMargin] = useState<number>(10)

  const [ptr, setPtr] = useState<number>(0)
  const [pts, setPts] = useState<number>(0)

  useEffect(() => {
    const netAfterRetailer = mrp - (mrp * retailerMargin) / 100
    const ptrValue = netAfterRetailer / (1 + gstPercentage / 100)
    const ptsValue = ptrValue - (ptrValue * stockistMargin) / 100

    setPtr(ptrValue)
    setPts(ptsValue)
  }, [mrp, gstPercentage, retailerMargin, stockistMargin])

  return (
    <div className="flex flex-col h-screen bg-gray-50">
			<MobileHeader />

            <div className="bg-white px-4 py-3 border-b sticky top-[60px] z-10">
				<div className="flex items-center gap-3">
					<Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })}>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<h1 className="text-lg font-semibold">PTR & PTS Calculator</h1>
				</div>
			</div>
<main className="flex-1 overflow-y-auto">
    {/* Hero Section */}
				<div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6">
					<div className="flex items-center gap-3 mb-2">
						<Calculator className="h-8 w-8" />
						<div>
							<h2 className="text-xl font-bold">PTR & PTS Calculator</h2>
						
						</div>
					</div>
						<p className="text-sm mt-3 text-purple-50 leading-relaxed">
						Easily evaluate your profit margins using PTR and PTS calculations.
					</p>
				</div>
    <div className="p-4 pb-40">
     

      <div className="bg-purple-600  p-4 space-y-3 ptr-pts-container">
        <Input label="MRP" value={mrp} onChange={setMrp} />
        <Input label="GST %" value={gstPercentage} onChange={setGstPercentage} />
        <Input
          label="Retailer Margin %"
          value={retailerMargin}
          onChange={setRetailerMargin}
        />
        <Input
          label="Stockist Margin %"
          value={stockistMargin}
          onChange={setStockistMargin}
        />

        <ReadOnly label="PTR" value={`₹ ${ptr.toFixed(2)}`} />
        <ReadOnly label="PTS" value={`₹ ${pts.toFixed(2)}`} />
      </div>

    </div>
    </main>
    <MobileFooter activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (val: number) => void
}) {
  return (
    <div>
      <label className="block text-white text-sm font-semibold mb-1">
        {label}
      </label>
      <input
        type="number"
        className="w-full rounded-md px-3 py-2 font-bold text-black"
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </div>
  )
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-white text-sm font-semibold mb-1">
        {label}
      </label>
      <input
        className="w-full rounded-md px-3 py-2 font-bold bg-gray-200 text-black"
        value={value}
        disabled
      />
    </div>
  )
}

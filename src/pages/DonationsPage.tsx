import { useState, useEffect } from "react";
import { MapPin, Filter, Search, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export function DonationsPage() {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const response = await fetch('/api/donations');
        if (response.ok) {
          const data = await response.json();
          // Filter to show only active donations
          setDonations(data.filter((d: any) => d.status === "AVAILABLE" || d.status === "PENDING"));
        }
      } catch (e) {
        console.error("Error fetching donations:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchDonations();
  }, []);
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Available Food</h1>
          <p className="text-muted-foreground">Find fresh surplus food nearby.</p>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search donations..." className="pl-8 bg-background border-border shadow-sm rounded-full" />
          </div>
          <Button variant="outline" size="icon" className="rounded-full shrink-0">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
        <Badge variant="default" className="text-sm px-4 py-1.5 rounded-full whitespace-nowrap cursor-pointer">All</Badge>
        <Badge variant="outline" className="text-sm px-4 py-1.5 rounded-full whitespace-nowrap cursor-pointer bg-background">Vegetarian</Badge>
        <Badge variant="outline" className="text-sm px-4 py-1.5 rounded-full whitespace-nowrap cursor-pointer bg-background">Vegan</Badge>
        <Badge variant="outline" className="text-sm px-4 py-1.5 rounded-full whitespace-nowrap cursor-pointer bg-background">Hot Meals</Badge>
        <Badge variant="outline" className="text-sm px-4 py-1.5 rounded-full whitespace-nowrap cursor-pointer bg-background">Produce</Badge>
      </div>

      {/* Main Layout Grid */}
      <div className="grid lg:grid-cols-5 gap-6 flex-1 min-h-0">
        
        {/* Listings Sidebar */}
        <div className="lg:col-span-2 overflow-y-auto pr-2 space-y-4 pb-12 flex flex-col">
          {loading ? (
             <div className="flex justify-center p-8 text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin"/></div>
          ) : donations.length === 0 ? (
             <div className="flex flex-col items-center p-8 text-muted-foreground border rounded-lg border-dashed">
               <p>No donations available right now.</p>
             </div>
          ) : donations.map((listing, i) => (
            <motion.div key={listing.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <div className="bg-background p-4 rounded-xl border border-border flex items-center space-x-4 shadow-sm group hover:border-primary/50 cursor-pointer transition-colors">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl">{listing.icon || "📦"}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-foreground truncate">{listing.title}</h3>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded uppercase shrink-0">{listing.type || "FOOD"}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{listing.location} • {listing.dist || "2.0 mi"} away</p>
                  <div className="mt-2 flex items-center space-x-2 truncate">
                    <span className="w-2 h-2 bg-primary rounded-full shrink-0"></span>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter truncate">{listing.pickupTime || "Anytime"} • {listing.quantity}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Interactive Stats Card */}
          <div className="mt-8 bg-[#064e3b] text-white p-6 rounded-2xl relative overflow-hidden shrink-0">
            <div className="relative z-10">
              <p className="text-[#34d399] text-[10px] font-bold uppercase tracking-widest mb-1">Goal Achievement</p>
              <h4 className="text-lg font-bold mb-4">Winter Relief Drive</h4>
              <div className="flex items-center justify-between text-xs mb-2 font-medium uppercase tracking-tighter">
                <span>8,400 / 10,000 Meals</span>
                <span>84%</span>
              </div>
              <div className="w-full h-1.5 bg-[#065f46] rounded-full overflow-hidden">
                <div className="h-full bg-[#34d399] w-[84%]"></div>
              </div>
            </div>
            {/* Decorative Element */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-[#065f46] rounded-full opacity-50"></div>
          </div>
        </div>

        {/* Map Area */}
        <div className="hidden lg:block lg:col-span-3 bg-muted/30 rounded-2xl border relative overflow-hidden">
           {/* Placeholder for Map. Can use react-leaflet here */}
           <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 text-muted-foreground">
              <MapPin className="w-12 h-12 opacity-20" />
              <p className="font-medium">Map view requires OpenStreetMap integration</p>
           </div>
        </div>

      </div>
    </div>
  );
}

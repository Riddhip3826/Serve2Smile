import { Link } from "react-router";
import { PlusCircle, Package, ArrowUpRight, Clock, CheckCircle2, LogOut, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "../context/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export function DashboardPage() {
  const { userProfile, currentUser, logout } = useAuth();
  
  const [donations, setDonations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal state
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    quantity: "10 lbs",
    type: "Food",
    location: "",
    pickupTime: "Anytime"
  });

  const fetchDonations = async () => {
    try {
      const response = await fetch('/api/donations');
      const data = await response.json();
      if (response.ok) {
        // filter by my donations if donor
        if (userProfile?.role === "DONOR") {
          setDonations(data.filter((d: any) => d.donorId === currentUser?.uid));
        } else {
          setDonations(data);
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to load donations");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchDonations();
    }
  }, [currentUser, userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      return toast.error("Please fill all required fields");
    }
    
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, donorId: currentUser?.uid })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      toast.success("Donation created successfully!");
      setIsOpen(false);
      setFormData({
        title: "", description: "", quantity: "10 lbs", type: "Food", location: "", pickupTime: "Anytime"
      });
      fetchDonations();
    } catch (e: any) {
      toast.error(e.message || "Failed to create donation");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRelativeTime = (timestamp: number) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const diff = (timestamp - Date.now()) / (1000 * 60 * 60 * 24);
    if (Math.abs(diff) < 1) {
      const hours = (timestamp - Date.now()) / (1000 * 60 * 60);
      return Math.round(hours) === 0 ? "just now" : rtf.format(Math.round(hours), 'hour');
    }
    return rtf.format(Math.round(diff), 'day');
  };
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-border pb-6">
        <div>
          <Badge className="mb-2 bg-primary/10 text-primary hover:bg-primary/20 border-none">{userProfile?.role || "DONOR"}</Badge>
          <h1 className="text-4xl font-serif font-bold tracking-tight">Welcome, {userProfile?.name || currentUser?.username}</h1>
          <p className="text-muted-foreground mt-1">Manage your food donations and impact.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-10 px-6 rounded-full border-border font-semibold text-muted-foreground" onClick={() => logout()}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
          {(userProfile?.role !== "NGO" && userProfile?.role !== "ADMIN") && (
            <>
              <Button className="shrink-0 gap-2 items-center h-10 px-6 rounded-full shadow-lg shadow-primary/20 font-semibold" onClick={() => setIsOpen(true)}>
                <PlusCircle className="w-4 h-4" />
                New Donation
              </Button>
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                  <DialogTitle>Create New Donation</DialogTitle>
                  <DialogDescription>
                    Provide details about the food you are donating.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" placeholder="e.g. Fresh Produce Box" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" placeholder="Short description of the items" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label htmlFor="quantity">Quantity / Weight</Label>
                       <Input id="quantity" placeholder="e.g. 20 lbs" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} required />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="type">Food Category</Label>
                       <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                         <SelectTrigger>
                           <SelectValue placeholder="Select type" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="Produce">Produce</SelectItem>
                           <SelectItem value="Bakery">Bakery</SelectItem>
                           <SelectItem value="Prepared">Prepared Meals</SelectItem>
                           <SelectItem value="Unopened">Unopened Goods</SelectItem>
                           <SelectItem value="Other">Other</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Address / Location</Label>
                    <Input id="location" placeholder="Where can this be picked up?" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pickupTime">Availability Window</Label>
                    <Input id="pickupTime" placeholder="e.g. Today before 5 PM" value={formData.pickupTime} onChange={e => setFormData({...formData, pickupTime: e.target.value})} required />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                      Post Donation
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card className="border-border shadow-sm bg-background">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Total Donations</CardTitle>
              <Package className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif font-bold text-foreground">{donations.length || 0}</div>
              <p className="text-xs text-primary font-bold flex items-center mt-2 uppercase tracking-tight">
                <ArrowUpRight className="w-3 h-3 mr-1 font-bold" /> Updated just now
              </p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          <Card className="border-border shadow-sm bg-background">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Meals Provided</CardTitle>
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif font-bold text-foreground">{donations.length * 10}</div>
              <p className="text-xs text-muted-foreground flex items-center mt-2 uppercase tracking-tight font-bold">
                Estimated impact
              </p>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card className="border-border shadow-sm bg-primary/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs uppercase tracking-widest font-bold text-primary">Active Pledges</CardTitle>
              <Clock className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-serif font-bold text-primary">{donations.filter(d => d.status === 'AVAILABLE').length}</div>
              <p className="text-xs text-primary/80 flex items-center mt-2 uppercase tracking-tight font-bold">
                Awaiting pickup
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <h2 className="text-xl font-bold mb-4 tracking-tighter text-foreground">Recent Activity</h2>
      <Card className="border-border shadow-sm bg-background">
        <div className="divide-y divide-border">
          {isLoading ? (
            <div className="p-12 flex justify-center items-center text-muted-foreground">
               <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : donations.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
               <Package className="w-12 h-12 mb-4 opacity-20" />
               <p className="font-medium text-foreground">No donations yet</p>
               <p className="text-sm">Click 'New Donation' to get started.</p>
            </div>
          ) : (
            donations.map((donation, i) => (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ delay: 0.1 * i }}
                key={donation.id} 
                className="flex items-center justify-between p-6 hover:bg-muted/30 transition-colors"
                >
                <div className="flex flex-col gap-1">
                  <p className="font-bold text-foreground">{donation.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium uppercase tracking-tighter">
                    <span>{donation.quantity}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-border" />
                    <span>{donation.createdAt ? getRelativeTime(donation.createdAt) : "Just now"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className="text-[10px] uppercase tracking-wider font-bold" variant={donation.status === "DELIVERED" ? "secondary" : donation.status === "AVAILABLE" ? "default" : "outline"}>
                    {donation.status || "AVAILABLE"}
                  </Badge>
                  <Link to={`/donations`}>
                    <Button variant="ghost" size="sm" className="font-semibold text-primary hover:bg-primary/5 hover:text-primary">View in pool</Button>
                  </Link>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

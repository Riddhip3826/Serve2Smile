import { motion } from "framer-motion";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HeartHandshake, MapPin, Package, ShieldCheck } from "lucide-react";

export function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 overflow-hidden border-b border-border">
        {/* Removed radial gradient for a cleaner editorial look */}
        <div className="container mx-auto px-4 grid lg:grid-cols-12 gap-0 items-stretch">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 py-12 lg:pr-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-border"
          >
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] mb-6">Connecting Excess to Need</p>
              <h1 className="text-6xl md:text-7xl font-serif leading-[0.9] text-foreground mb-8">
                Turn Extra Food Into <span className="italic text-primary">Smiles</span>.
              </h1>
              <p className="text-lg text-muted-foreground max-w-md leading-relaxed mb-8">
                Serve2Smile connects donors, NGOs, and volunteers to reduce food waste and feed communities. A seamless platform for restaurants, grocery stores, and individuals to donate surplus meals.
              </p>
              
              <div className="flex flex-wrap items-center gap-4">
                <Link to="/login">
                  <Button size="lg" className="rounded-full shadow-lg shadow-primary/20 h-12 px-8 font-semibold">
                    Donate Food
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="rounded-full h-12 px-8 font-semibold border-border text-foreground hover:bg-primary/5 hover:text-primary transition-colors">
                    Join As NGO
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-16">
              <div className="p-6 bg-primary/10 rounded-2xl">
                <p className="text-3xl font-bold text-primary">1.2M+</p>
                <p className="text-[10px] text-primary uppercase font-bold tracking-wider mt-1">Meals Saved</p>
              </div>
              <div className="p-6 bg-muted rounded-2xl">
                <p className="text-3xl font-bold text-foreground">500+</p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mt-1">Active NGOs</p>
              </div>
              <div className="p-6 bg-muted rounded-2xl hidden md:block">
                <p className="text-3xl font-bold text-foreground">12.5t</p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mt-1">CO2 Reduced</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 bg-muted/30 p-8 lg:p-12 overflow-hidden flex flex-col justify-center items-center relative"
          >
            {/* Keeping the image but presenting it cleanly */}
            <div className="relative w-full aspect-[4/5] max-w-md mx-auto group">
              <div className="absolute -inset-4 bg-primary/10 rounded-[2.5rem] transform rotate-3 transition-transform duration-500 group-hover:rotate-6"></div>
              <div className="absolute -inset-4 bg-secondary/10 rounded-[2.5rem] transform -rotate-3 transition-transform duration-500 group-hover:-rotate-6 delay-75"></div>
              <img 
                src="/src/assets/images/serve_hands_community_1780656702441.png" 
                alt="Serve2Smile Community" 
                className="relative rounded-[2rem] shadow-2xl object-cover w-full h-full transform transition-transform duration-500 hover:scale-[1.02]"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-white relative" id="how-it-works">
        <div className="absolute top-0 right-0 w-full h-[500px] bg-gradient-to-b from-muted/50 to-transparent pointer-events-none"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-serif font-bold tracking-tight mb-4 text-slate-800">How Serve<span className="text-primary italic">2</span>Smile Works</h2>
            <p className="text-muted-foreground text-lg">A simple, transparent process to ensure food goes where it's needed most, quickly and safely.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div whileHover={{ y: -5 }} transition={{ type: "spring" }}>
              <Card className="border-border shadow-lg shadow-black/5 bg-background h-full">
                <CardContent className="pt-8 pb-8 px-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto text-primary">
                    <Package className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">1. List Surplus Food</h3>
                  <p className="text-muted-foreground text-sm">Restaurants or individuals list high-quality surplus food with details and pickup times.</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} transition={{ type: "spring" }}>
              <Card className="border-none shadow-lg shadow-black/5 bg-background h-full relative overflow-hidden">
                <CardContent className="pt-8 pb-8 px-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center mx-auto text-secondary-foreground">
                    <MapPin className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold">2. NGOs Accept & Match</h3>
                  <p className="text-muted-foreground text-sm">Verified NGOs browse local listings and claim the food that matches their community needs.</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} transition={{ type: "spring" }}>
              <Card className="border-none shadow-lg shadow-black/5 bg-background h-full">
                <CardContent className="pt-8 pb-8 px-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto text-primary">
                    <HeartHandshake className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold">3. Pickup & Deliver</h3>
                  <p className="text-muted-foreground text-sm">Volunteers collect the food and deliver it securely to the shelters or distribution points.</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/30" id="ngo-showcase">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-serif font-bold tracking-tight mb-4 text-slate-800">Our Trusted NGOs</h2>
            <p className="text-muted-foreground text-lg">Partnering with verified organizations to guarantee your food reaches communities in need.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <motion.div key={i} whileHover={{ y: -5 }} transition={{ type: "spring" }}>
                 <Card className="border-border shadow-sm overflow-hidden group">
                   <div className="h-48 bg-muted relative overflow-hidden">
                     <div className="absolute inset-0 bg-primary/20 mix-blend-multiply group-hover:bg-primary/0 transition-colors duration-500"></div>
                     <img src={`https://images.unsplash.com/photo-1593113630400-ea4288922497?auto=format&fit=crop&q=80&w=600&h=400&sig=${i}`} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" alt="NGO Community" />
                   </div>
                   <CardContent className="p-6 relative">
                     <div className="absolute -top-8 right-6 w-16 h-16 bg-white rounded-full shadow-md border border-slate-100 flex items-center justify-center text-2xl">
                       {['🤝', '🌟', '🍲'][i-1]}
                     </div>
                     <h3 className="text-xl font-bold mb-2">Community Haven {i}</h3>
                     <p className="text-sm text-slate-500 mb-4">Downtown Area • 4.9/5 Rating</p>
                     <div className="flex gap-2">
                       <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-bold uppercase tracking-wider">Verified</span>
                       <span className="px-2 py-1 bg-secondary/10 text-secondary-foreground rounded text-xs font-bold uppercase tracking-wider">Top Partner</span>
                     </div>
                   </CardContent>
                 </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white relative overflow-hidden" id="testimonials">
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-[80px] -z-10 transform -translate-y-1/2"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl font-serif font-bold tracking-tight mb-4 text-slate-800">Smiles Shared</h2>
            <p className="text-muted-foreground text-lg">Hear from those who are making a real difference.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
             <motion.div whileHover={{ scale: 1.02 }} className="bg-muted/50 p-8 rounded-2xl border border-border relative">
               <div className="text-4xl absolute top-4 left-6 text-primary/20 font-serif">"</div>
               <p className="text-lg italic text-slate-700 mb-6 relative z-10">Serve2Smile completely changed how we handle surplus. We went from throwing out 20lbs of fresh food a day to feeding our community within hours.</p>
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-slate-200 rounded-full overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=100&h=100" className="w-full h-full object-cover" alt="Avatar" />
                 </div>
                 <div>
                   <h4 className="font-bold">Sarah Jenkins</h4>
                   <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Local Bakery Owner</p>
                 </div>
               </div>
             </motion.div>

             <motion.div whileHover={{ scale: 1.02 }} className="bg-muted/50 p-8 rounded-2xl border border-border relative">
               <div className="text-4xl absolute top-4 left-6 text-primary/20 font-serif">"</div>
               <p className="text-lg italic text-slate-700 mb-6 relative z-10">As a volunteer, the app makes it incredibly simple to find nearby donations and drop them off. It's the most rewarding hour of my day.</p>
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-slate-200 rounded-full overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100&h=100" className="w-full h-full object-cover" alt="Avatar" />
                 </div>
                 <div>
                   <h4 className="font-bold">David Chen</h4>
                   <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Community Volunteer</p>
                 </div>
               </div>
             </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

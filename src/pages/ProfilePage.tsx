import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Camera, Edit3, LogOut, Check, X } from "lucide-react";
import { toast } from "sonner";

export function ProfilePage() {
  const { currentUser, userProfile, logout, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  
  // Use state or context profile
  const [name, setName] = useState(userProfile?.name || currentUser?.username || "");
  const [avatarUrl, setAvatarUrl] = useState(userProfile?.avatarUrl || currentUser?.avatarUrl || "");
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Successfully logged out");
    } catch (e: any) {
      toast.error("Error logging out", { description: e.message });
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST", // Actually this uses merge: true in Express
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          uid: currentUser?.uid, 
          email: currentUser?.email,
          name,
          avatarUrl,
          role: userProfile?.role || "DONOR"
        })
      });
      if (!response.ok) throw new Error("Failed to save profile");
      
      await refreshProfile();
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="border-border shadow-md overflow-hidden">
          {/* Header Banner */}
          <div className="h-32 bg-gradient-to-r from-primary/10 to-blue-500/10"></div>
          
          <CardContent className="pt-0 relative px-6 sm:px-10 pb-10">
            {/* Avatar Profile */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-16 mb-8 gap-6">
               <div className="relative group">
                 <div 
                    onClick={() => {
                      if (isEditing) {
                        const newUrl = window.prompt("Enter new avatar image URL:", avatarUrl || userProfile?.avatarUrl || "");
                        if (newUrl !== null) {
                          setAvatarUrl(newUrl);
                        }
                      }
                    }}
                    className={`w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-slate-100 flex items-center justify-center relative ${isEditing ? "cursor-pointer hover:opacity-80 transition-opacity" : ""}`}
                 >
                    <img 
                      src={avatarUrl || userProfile?.avatarUrl || currentUser?.avatarUrl || `https://api.dicebear.com/7.x/identicon/svg?seed=${currentUser?.username}`} 
                      alt="Profile Avatar"
                      className="w-full h-full object-cover"
                    />
                    {isEditing && (
                      <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center text-white">
                        <Camera className="w-8 h-8" />
                      </div>
                    )}
                 </div>
                 {isEditing && (
                    <button 
                      type="button"
                      onClick={() => {
                        const newUrl = window.prompt("Enter new avatar image URL:", avatarUrl || userProfile?.avatarUrl || "");
                        if (newUrl !== null) {
                          setAvatarUrl(newUrl);
                        }
                      }}
                      className="absolute bottom-1 right-1 bg-primary text-white p-2 rounded-full shadow-lg hover:scale-105 transition-transform z-10"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                 )}
               </div>
               
               <div className="text-center sm:text-left mb-2 flex-grow">
                 <h1 className="text-3xl font-serif font-bold text-slate-800">{userProfile?.name || currentUser?.username}</h1>
                 <p className="text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                   {userProfile?.role === "NGO" ? "NGO Organization" : "Food Donor"}
                 </p>
               </div>
               
               <div className="mb-2 w-full sm:w-auto flex justify-center sm:justify-end gap-3">
                 {isEditing ? (
                   <>
                     <Button variant="outline" size="sm" onClick={() => {setIsEditing(false); setName(userProfile?.name || currentUser?.username || "")}}>
                       <X className="w-4 h-4 mr-2" /> Cancel
                     </Button>
                     <Button size="sm" onClick={handleSave} disabled={loading}>
                       <Check className="w-4 h-4 mr-2" /> Save
                     </Button>
                   </>
                 ) : (
                   <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                     <Edit3 className="w-4 h-4 mr-2" /> Edit Profile
                   </Button>
                 )}
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Account Details</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                       <Label className="text-xs text-muted-foreground">Username</Label>
                       <Input disabled value={currentUser?.username || ""} className="bg-slate-50/50" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-xs text-muted-foreground">Email</Label>
                       <Input disabled value={currentUser?.email || ""} className="bg-slate-50/50" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-xs text-muted-foreground">Display Name</Label>
                       <Input 
                         disabled={!isEditing} 
                         value={name} 
                         onChange={(e) => setName(e.target.value)} 
                         className={!isEditing ? "bg-slate-50/50" : "bg-white"}
                       />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Actions</h3>
                  <div className="space-y-3">
                    <Button variant="destructive" className="w-full sm:w-auto" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </div>
            </div>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

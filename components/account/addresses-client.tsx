"use client";

import * as React from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import pincodesData from "@/data/pincodes.json";
import { useAuthStore } from "@/lib/stores/auth-store";
import { SectionHeading } from "@/components/common/section-heading";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const PINCODES = pincodesData as Record<string, { city: string; state: string }>;

export function AccountAddressesClient() {
  const { addresses, addAddress, deleteAddress, setDefaultAddress } = useAuthStore();
  const [open, setOpen] = React.useState(false);

  const [label, setLabel] = React.useState("Home");
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [pincode, setPincode] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [line1, setLine1] = React.useState("");

  React.useEffect(() => {
    if (/^\d{6}$/.test(pincode)) {
      const hit = PINCODES[pincode];
      if (hit) {
        setCity(hit.city);
        setState(hit.state);
      }
    }
  }, [pincode]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !line1.trim() || !city.trim() || !pincode.trim()) {
      toast.error("Please fill in all required address fields.");
      return;
    }
    addAddress({
      label: label.trim() || "Home",
      fullName: fullName.trim(),
      phone: phone.trim(),
      country: "IN",
      line1: line1.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      isDefault: addresses.length === 0,
    });
    toast.success("Address saved");
    setFullName("");
    setPhone("");
    setPincode("");
    setCity("");
    setState("");
    setLine1("");
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Delivery"
        title="Saved Addresses"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="primary" size="sm">
                <Plus className="h-4 w-4" />
                Add Address
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Address</DialogTitle>
                <DialogDescription>
                  Enter a 6-digit Indian pincode to auto-fill city and state.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Label (Home / Office)"
                  />
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                  />
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone"
                  />
                  <Input
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    maxLength={6}
                    placeholder="6-digit Pincode"
                  />
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                  />
                  <Input
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                  />
                </div>
                <Input
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="House / Street Address"
                />
                <DialogFooter>
                  <Button type="submit" variant="primary">
                    Save Address
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title="No saved addresses"
          description="Save your home or office address for faster checkout."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-card border border-brand-border bg-brand-surface p-5 shadow-soft"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-lg font-semibold text-brand-text">
                    {addr.label}
                  </span>
                  {addr.isDefault && <Badge variant="gold">Default</Badge>}
                </div>
                <p className="text-sm font-medium text-brand-text">{addr.fullName}</p>
                <p className="text-xs text-brand-muted">
                  {addr.line1}, {addr.city}, {addr.state} {addr.pincode}
                </p>
                {addr.phone && <p className="text-xs text-brand-muted">{addr.phone}</p>}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-brand-border pt-3">
                {!addr.isDefault ? (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr.id)}
                    className="text-xs font-medium text-brand-green hover:underline"
                  >
                    Set as default
                  </button>
                ) : (
                  <span className="text-xs text-brand-muted">Primary delivery address</span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    deleteAddress(addr.id);
                    toast("Address deleted");
                  }}
                  aria-label="Delete address"
                  className="text-brand-muted hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

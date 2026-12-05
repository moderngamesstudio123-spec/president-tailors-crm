import { Suspense } from "react";
import FamilyProfile from "@/components/FamilyProfile";

export default function CustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500">
          Loading profile...
        </div>
      }
    >
      <FamilyProfile />
    </Suspense>
  );
}

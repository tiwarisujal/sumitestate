"use client";
import dynamic from "next/dynamic";
const Website = dynamic(() => import("../components/ApprovedWebsite"), {
  ssr: false,
});
export default function Home() {
  return (
    <div id="root">
      <Website />
    </div>
  );
}

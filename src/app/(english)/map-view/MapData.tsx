"use client";
import GoogleMapComponent from "./GoogleMap";
import { Fetch } from "@/utils/fetch";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import LeadForm from "@/en_components/inquiry/popups/SalePageCta";

interface Property {
  id: number;
  slug: string;
  name: string;
  latitude: string;
  longitude: string;
  price: number;
  category: string;
  property_type: string;
  status: string;
  images: Array<{
    alt: string | null;
    url: string;
  }>;
}

export default function MapView() {
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [allLoaded, setAllLoaded] = useState<boolean>(false);

  // Check if CTA popup should be shown
  const ctaSource = searchParams?.get('cta');
  const showCTAPopup = ctaSource !== null && ctaSource !== undefined;

  const fetchProperties = async (page: number) => {
    setLoading(true);
    try {
      const response = await Fetch<{ data: Property[] }>(
        `properties?per_page=200&page=${page}&map_view`,
        { showProgress: false },
      );
      if (response?.data.length > 0) {
        setProperties((prev) => [...prev, ...response?.data]);
      } else {
        setAllLoaded(true);
      }
    } catch (error) {
      console.error("Error fetching properties:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProperties(1);
  }, []);

  useEffect(() => {
    if (page > 1) {
      fetchProperties(page);
    }
  }, [page]);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (!allLoaded && !loading) {
      intervalId = setInterval(() => {
        if (!loading && !allLoaded) {
          setPage((prev) => prev + 1);
        }
      }, 500);

      return () => clearInterval(intervalId);
    }

    return () => clearInterval(intervalId);
  }, [loading, allLoaded]);

  console.log("the slugs are : ", properties[0]);

  return (
    <div>
      {/* CTA Popup using LeadForm */}
      {showCTAPopup && (
        <LeadForm 
          autoOpen={true}
          form_title="Get Expert Property Consultation - Map View"
          source={`map-view-cta-${ctaSource}`}
        />
      )}

      <GoogleMapComponent properties={properties} />
      {loading && <p>Loading more properties...</p>}
      {allLoaded && <p>All properties loaded.</p>}
    </div>
  );
}
"use client";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "500px",
  borderRadius: "16px",
};

const fallbackStyle = {
  ...containerStyle,
  border: 0,
  display: "block",
};

interface GoogleMapComponentProps {
  lat: number;
  lng: number;
}

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({
  lat,
  lng,
}) => {
  const center = {
    lat: parseFloat(lat.toString()),
    lng: parseFloat(lng.toString()),
  };
  const fallbackMapUrl = `https://www.google.com/maps?q=${center.lat},${center.lng}&z=15&output=embed`;

  return (
    <LoadScript
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}
      loadingElement={
        <iframe
          src={fallbackMapUrl}
          title="Map showing the property's location"
          style={fallbackStyle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      }
    >
      <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={15}>
        <Marker position={center} />
      </GoogleMap>
    </LoadScript>
  );
};

export default GoogleMapComponent;
